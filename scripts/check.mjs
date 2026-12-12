import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const rows=JSON.parse(await readFile('dist/library.json','utf8'));
assert(rows.length>0,'Archive is empty');
const seen=new Set();
for(const e of rows){
 assert(/^[a-z0-9-]+$/.test(e.slug),`Unsafe slug: ${e.slug}`);
 assert(!seen.has(e.slug),`Duplicate slug: ${e.slug}`);seen.add(e.slug);
 for(const key of ['film','title','description','year','type','style','image','imageAlt','sourceUrl','imageSource','updated','version','body'])assert(e[key],`${e.slug}: missing ${key}`);
 for(const key of ['disciplines','movements','performers','coordinators'])assert(Array.isArray(e[key])&&e[key].length,`${e.slug}: invalid ${key}`);
 assert(typeof e.illustrative==='boolean',`${e.slug}: evidence status is required`);if(!e.illustrative){assert(e.viewingReference,'A reviewed study needs a viewing reference');assert(Array.isArray(e.sources)&&e.sources.length,'A reviewed study needs named sources');assert(Array.isArray(e.credits),'A reviewed study needs a credits ledger');for(const c of e.credits)if(c.name)assert(/^https:\/\//.test(c.source),'Named credits require a source');}
 assert(e.timeline.length>=(e.illustrative?3:1),`${e.slug}: incomplete timeline`);
 let previous=-1;
 for(const beat of e.timeline){assert(/^\d{2}:\d{2}$/.test(beat.time),'Invalid timestamp');const [m,s]=beat.time.split(':').map(Number);assert(s<60,'Invalid seconds');assert(m*60+s>previous,'Timeline must be ordered');previous=m*60+s;assert(beat.text&&beat.title&&beat.category,'Missing timeline detail');}
 for(const key of ['sourceUrl','imageSource','imageUrl'])assert(/^https:\/\//.test(e[key]),`Invalid ${key}`);
 for(const section of ['Overview','Performance analysis','Filmmaking analysis','Personal learning notes'])assert(e.body.includes(`## ${section}`),`Missing section: ${section}`);
 await access(`dist/assets/${e.image}`);await access(`dist/${e.markdown}`);
 const image=await readFile(`dist/assets/${e.image}`);assert(image.length>5000,'Missing or truncated image');assert((image[0]===0xff&&image[1]===0xd8)||(image[0]===0x89&&image[1]===0x50),'Unexpected image file');
}
for(const file of ['index.html','app.js','styles.css','config.json','source/CONTRIBUTING.md','source/CONTENT_POLICY.md','source/LICENSE'])await access(`dist/${file}`);
console.log(`Checked ${rows.length} studies: metadata, ordered timelines, evidence status, Markdown downloads, sources and bundled image signatures.`);
