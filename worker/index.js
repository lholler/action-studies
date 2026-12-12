import {handleTake3} from './take3.js';
import { ASSETS, SEEDS, CLIPS } from './bundle.js';
import { HttpError, blankDocument, validateDocument, publishErrors, makeEntry, toMarkdown } from './model.js';

const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store','Vary':'Cookie','X-Content-Type-Options':'nosniff'}});
const clipFor=id=>{const c=CLIPS.find(c=>c.id===id);if(!c)throw new HttpError(404,'This clip is not in the watch queue.');return c;};
function identity(request,env){const id=request.headers.get('oai-authenticated-user-id');const email=request.headers.get('oai-authenticated-user-email');return {authenticated:!!(id&&email),canEdit:!!(id&&email&&env.EDITOR_EMAIL&&email.trim().toLowerCase()===env.EDITOR_EMAIL.trim().toLowerCase()),id};}
function authorize(request,env){const user=identity(request,env);if(!user.authenticated)throw new HttpError(401,'Sign in to open the review workspace.');if(!user.canEdit)throw new HttpError(403,'This is Lilian’s private review workspace.');return user;}
function csrf(request){if(request.headers.get('origin')!==new URL(request.url).origin||request.headers.get('X-Action-Studies')!=='editor'||!request.headers.get('content-type')?.startsWith('application/json'))throw new HttpError(403,'This write request is not allowed.');}
async function payload(request){const text=await request.text();if(text.length>180000)throw new HttpError(413,'This draft is too large.');try{return JSON.parse(text);}catch{throw new HttpError(400,'Invalid JSON.');}}
const publicEntry=row=>({...JSON.parse(row.payload),version:String(row.version),updated:row.published_at.slice(0,10),publishedAt:row.published_at,markdown:`/api/markdown/${row.slug}`});
export async function handleApi(request,env){
 const url=new URL(request.url),path=url.pathname,method=request.method;
 if(path==='/api/session'&&method==='GET'){const user=identity(request,env);return json({authenticated:user.authenticated,canEdit:user.canEdit,displayName:user.canEdit?'Lilian':null});}
 if(path==='/api/clips'&&method==='GET')return json(CLIPS);
 if(!env.DB)throw new HttpError(503,'The notebook database is unavailable. Please try again shortly.');
 if(path==='/api/library'&&method==='GET'){const rows=await env.DB.prepare('SELECT * FROM publications ORDER BY published_at DESC').all();return json([...rows.results.map(publicEntry),...SEEDS]);}
 let match;
 if((match=path.match(/^\/api\/history\/([a-z0-9-]+)$/))&&method==='GET'){const rows=await env.DB.prepare('SELECT version,published_at,payload FROM publication_revisions WHERE slug=? ORDER BY version DESC').bind(match[1]).all();return json(rows.results.map(r=>({version:r.version,publishedAt:r.published_at,entry:{...JSON.parse(r.payload),version:String(r.version),updated:r.published_at.slice(0,10)}})));}
 if((match=path.match(/^\/api\/markdown\/([a-z0-9-]+)$/))&&method==='GET'){const row=await env.DB.prepare('SELECT * FROM publications WHERE slug=?').bind(match[1]).first();if(!row)throw new HttpError(404,'This study has not been published.');return new Response(toMarkdown(publicEntry(row)),{headers:{'Content-Type':'text/markdown; charset=utf-8','Content-Disposition':`attachment; filename="${match[1]}.md"`,'Cache-Control':'no-store'}});}
 const user=authorize(request,env);
 if(path.startsWith('/api/take3'))return handleTake3(request,env,user);
 if(path==='/api/drafts'&&method==='GET'){const rows=await env.DB.prepare('SELECT d.clip_id,d.document,d.revision,d.updated_at,p.draft_revision AS published_revision,p.slug FROM drafts d LEFT JOIN publications p ON p.clip_id=d.clip_id AND p.author_id=d.owner_id WHERE d.owner_id=? ORDER BY d.updated_at DESC').bind(user.id).all();return json(rows.results.map(r=>({clipId:r.clip_id,title:JSON.parse(r.document).title,revision:r.revision,updatedAt:r.updated_at,publishedRevision:r.published_revision,slug:r.slug})));}
 if((match=path.match(/^\/api\/drafts\/([a-z0-9-]+)$/))){const clip=clipFor(match[1]);
   if(method==='GET'){const row=await env.DB.prepare('SELECT document,revision,updated_at FROM drafts WHERE owner_id=? AND clip_id=?').bind(user.id,clip.id).first();const pub=await env.DB.prepare('SELECT draft_revision,version FROM publications WHERE author_id=? AND clip_id=?').bind(user.id,clip.id).first();return json({document:row?{tags:clip.tags||[],...JSON.parse(row.document)}:blankDocument(clip),revision:row?.revision||0,updatedAt:row?.updated_at||null,publishedRevision:pub?.draft_revision||null,publishedVersion:pub?.version||null});}
   if(method==='PUT'){csrf(request);const data=await payload(request);if(!Number.isInteger(data.revision)||data.revision<0)throw new HttpError(400,'A valid draft revision is required.');const doc=validateDocument(data.document),now=new Date().toISOString();
     // Conditional upsert makes concurrent tabs safe; stale edits cannot overwrite newer notes.
     const row=await env.DB.prepare('INSERT INTO drafts (owner_id,clip_id,document,revision,updated_at) SELECT ?,?,?,?,? WHERE ?=0 OR EXISTS (SELECT 1 FROM drafts WHERE owner_id=? AND clip_id=?) ON CONFLICT(owner_id,clip_id) DO UPDATE SET document=excluded.document, revision=excluded.revision, updated_at=excluded.updated_at WHERE drafts.revision=excluded.revision-1 RETURNING revision,updated_at').bind(user.id,clip.id,JSON.stringify(doc),data.revision+1,now,data.revision,user.id,clip.id).first();
     if(!row)throw new HttpError(409,'This draft changed in another tab. Download your notes before reloading the latest version.');return json({revision:row.revision,updatedAt:row.updated_at});}
 }
 if((match=path.match(/^\/api\/publish\/([a-z0-9-]+)$/))&&method==='POST'){csrf(request);const clip=clipFor(match[1]),data=await payload(request);if(!Number.isInteger(data.revision)||data.revision<1)throw new HttpError(400,'Save your draft before publishing.');
   const draft=await env.DB.prepare('SELECT document,revision FROM drafts WHERE owner_id=? AND clip_id=?').bind(user.id,clip.id).first();if(!draft)throw new HttpError(404,'Save your draft before publishing.');if(draft.revision!==data.revision)throw new HttpError(409,'A newer draft exists. Reload before publishing.');
   const doc=validateDocument(JSON.parse(draft.document)),errors=publishErrors(doc);if(errors.length)return json({error:'This study needs a few more details before publishing.',details:errors},422);
   const entry=makeEntry(clip,doc),now=new Date().toISOString();
   await env.DB.batch([
     env.DB.prepare('INSERT INTO publications (slug,clip_id,author_id,payload,version,draft_revision,published_at) SELECT ?,?,?,?,1,?,? WHERE EXISTS (SELECT 1 FROM drafts WHERE owner_id=? AND clip_id=? AND revision=?) ON CONFLICT(slug) DO UPDATE SET payload=excluded.payload,version=publications.version+1,draft_revision=excluded.draft_revision,published_at=excluded.published_at WHERE publications.author_id=excluded.author_id AND excluded.draft_revision>publications.draft_revision').bind(clip.id,clip.id,user.id,JSON.stringify(entry),data.revision,now,user.id,clip.id,data.revision),
     env.DB.prepare('INSERT INTO publication_revisions (slug,version,payload,published_at) SELECT slug,version,payload,published_at FROM publications WHERE slug=? AND author_id=? AND draft_revision=? ON CONFLICT(slug,version) DO NOTHING').bind(clip.id,user.id,data.revision)
   ]);
   const row=await env.DB.prepare('SELECT * FROM publications WHERE slug=? AND author_id=?').bind(clip.id,user.id).first();if(!row||row.draft_revision!==data.revision)throw new HttpError(409,'The saved draft changed while publishing. Reload and review it.');return json({entry:publicEntry(row),version:row.version});
 }
 throw new HttpError(404,'This notebook endpoint does not exist.');
}
export default {async fetch(request,env){try{
 const url=new URL(request.url);if(url.pathname.startsWith('/api/'))return await handleApi(request,env);
 if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
 const key=url.pathname==='/'?'index.html':decodeURIComponent(url.pathname.slice(1));const asset=ASSETS[key];if(!asset)return new Response('Not found',{status:404});
 const bytes=Uint8Array.from(atob(asset.data),c=>c.charCodeAt(0));return new Response(request.method==='HEAD'?null:bytes,{headers:{'Content-Type':asset.type,'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(), microphone=(), geolocation=()'}});
 }catch(error){if(!(error instanceof HttpError))console.error('Notebook request failed:',error?.message);return json({error:error instanceof HttpError?error.message:'The notebook could not complete that request. Please try again.'},error instanceof HttpError?error.status:500);}}};
