import { readFile, readdir, writeFile, mkdir, copyFile, cp, rm } from 'node:fs/promises';
import path from 'node:path';
const entries=[];
for (const file of (await readdir('content/sequences')).filter(f=>f.endsWith('.md')).sort()) {
 const raw=await readFile(`content/sequences/${file}`,'utf8'),match=raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
 if(!match)throw new Error(`Invalid frontmatter: ${file}`);
 const e=JSON.parse(match[1]);if(!e.slug||!e.title||!e.film||typeof e.illustrative!=='boolean')throw new Error(`Missing metadata: ${file}`);
 entries.push({...e,body:match[2],markdown:`content/${file}`});
}
if(new Set(entries.map(e=>e.slug)).size!==entries.length)throw new Error('Duplicate sequence slug');
const clips=JSON.parse(await readFile('content/clips/catalogue.json','utf8'));
if(new Set(clips.map(c=>c.id)).size!==clips.length)throw new Error('Duplicate clip');
for(const c of clips)if(!/^[a-z0-9-]+$/.test(c.id)||!/^[\w-]{11}$/.test(c.videoId)||!c.sourceUrl.startsWith('https://www.youtube.com/watch?v='))throw new Error(`Invalid clip ${c.id}`);
for(const f of ['model.js','tags.js'])await copyFile('worker/'+f,'web/'+f);
await copyFile('content/references.json','web/references.json');
await rm('dist',{recursive:true,force:true});await cp('web','dist',{recursive:true});
await mkdir('dist/content',{recursive:true});await mkdir('dist/source',{recursive:true});await mkdir('dist/server',{recursive:true});await mkdir('dist/.openai',{recursive:true});
await writeFile('dist/library.json',JSON.stringify(entries.sort((a,b)=>a.order-b.order),null,2));
for(const file of await readdir('content/sequences'))if(file.endsWith('.md'))await copyFile(`content/sequences/${file}`,`dist/content/${file}`);
for(const file of ['README.md','CONTRIBUTING.md','LICENSE','CONTENT_POLICY.md'])await copyFile(file,`dist/source/${file}`);
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.md':'text/markdown; charset=utf-8'};
const assets={};async function walk(dir){for(const entry of await readdir(dir,{withFileTypes:true})){if(['server','.openai'].includes(entry.name))continue;const file=path.join(dir,entry.name);if(entry.isDirectory())await walk(file);else assets[path.relative('dist',file)]={type:types[path.extname(file)]||'text/plain; charset=utf-8',data:(await readFile(file)).toString('base64')};}}await walk('dist');
await writeFile('dist/server/bundle.js',`export const ASSETS=${JSON.stringify(assets)};\nexport const SEEDS=${JSON.stringify(entries)};\nexport const CLIPS=${JSON.stringify(clips)};\n`);
for(const f of ['index.js','model.js','tags.js','take3.js'])await copyFile('worker/'+f,'dist/server/'+f);
await copyFile('.openai/hosting.json','dist/.openai/hosting.json');await cp('drizzle','dist/.openai/drizzle',{recursive:true});
console.log(`Built Worker, ${clips.length} sourced clips and ${entries.length} illustrative Markdown studies.`);
