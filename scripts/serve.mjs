import http from 'node:http';
import {mkdirSync} from 'node:fs';
import {localBucket} from './local-bucket.mjs';
import worker from '../dist/server/index.js';
import {localDatabase} from './local-db.mjs';
mkdirSync('.local',{recursive:true});const DB=localDatabase('.local/notebook.sqlite');
const port=Number(process.env.PORT||4173),editorEmail='local-editor@example.test';
http.createServer(async(req,res)=>{
 try {
  const chunks=[];for await(const chunk of req)chunks.push(chunk);
  const headers=new Headers();for(const [k,v]of Object.entries(req.headers))if(v)headers.set(k,Array.isArray(v)?v.join(','):v);
  // Preview-only identity. This is not part of the hosted Worker.
  for(const key of ['oai-authenticated-user-id','oai-authenticated-user-email'])headers.delete(key);
  const isEditor=req.headers.cookie?.includes('local_editor=1');if(isEditor){headers.set('oai-authenticated-user-id','local-editor');headers.set('oai-authenticated-user-email',editorEmail);}
  const url=new URL(req.url,`http://${req.headers.host}`);
  if(url.pathname==='/signin-with-chatgpt'){res.writeHead(302,{'Set-Cookie':'local_editor=1; Path=/; HttpOnly; SameSite=Lax','Location':url.searchParams.get('return_to')?.startsWith('/#')?url.searchParams.get('return_to'):'/#/notebook'});return res.end();}
  if(url.pathname==='/signout-with-chatgpt'){res.writeHead(302,{'Set-Cookie':'local_editor=; Path=/; Max-Age=0; HttpOnly','Location':'/'});return res.end();}
  const body=Buffer.concat(chunks);const request=new Request(url,{method:req.method,headers,...(body.length?{body,duplex:'half'}:{})});
  const response=await worker.fetch(request,{DB,BUCKET:localBucket('.local/practice'),EDITOR_EMAIL:editorEmail});res.writeHead(response.status,Object.fromEntries(response.headers));res.end(Buffer.from(await response.arrayBuffer()));
 }catch(e){console.error(e);res.writeHead(500);res.end('Preview request failed');}
}).listen(port,'127.0.0.1',()=>console.log(`Local: http://localhost:${port}\nLocal sign-in simulates the editor. Hosted authentication is handled by Sites.`));
