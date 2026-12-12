import { readFile, readdir, writeFile, mkdir, copyFile, cp } from 'node:fs/promises';
const entries=[];
for (const file of (await readdir('content/sequences')).filter(f=>f.endsWith('.md')).sort()) {
  const raw=await readFile(`content/sequences/${file}`,'utf8');
  const match=raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if(!match) throw new Error(`Invalid frontmatter: ${file}`);
  const entry=JSON.parse(match[1]);
  if(!entry.slug || !entry.title || !entry.film || !entry.illustrative) throw new Error(`Missing required metadata: ${file}`);
  entries.push({...entry, body:match[2], markdown:`content/${file}`});
}
if(new Set(entries.map(e=>e.slug)).size!==entries.length) throw new Error('Duplicate sequence slug');
await mkdir('dist/content',{recursive:true});
await mkdir('dist/source',{recursive:true});
await writeFile('dist/library.json',JSON.stringify(entries.sort((a,b)=>a.order-b.order),null,2));
for(const file of await readdir('content/sequences')) if(file.endsWith('.md')) await copyFile(`content/sequences/${file}`,`dist/content/${file}`);
for(const file of ['README.md','CONTRIBUTING.md','LICENSE','CONTENT_POLICY.md']) await copyFile(file,`dist/source/${file}`);
console.log(`Built ${entries.length} illustrative Markdown studies. No dependencies required.`);
