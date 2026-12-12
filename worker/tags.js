// Curatorial search labels describe study topics; they do not verify production methods.
const groups={
 'Discipline':['Screen combat','Martial arts','Chinese martial arts','Sword fighting','Parkour','Wirework','Vehicle stunts','Stunt performance'],
 'Movement & technique':['Hand-to-hand','Footwork','Reactions','Falls','Chases','Grappling'],
 'Weapons & props':['Lightsabers','Swords','Firearms'],
 'Scene & setting':['Duel','Confined spaces','Ensemble action'],
 'Filmmaking':['Performance','Choreography','Camera movement','Wide framing','Editing','Sound design','Practical effects']
};
export const slug=value=>String(value).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,100);
export const TAGS=Object.entries(groups).flatMap(([category,labels])=>labels.map(label=>({id:slug(label),label,category,...(label==='Chinese martial arts'?{parent:'martial-arts'}:{})})));
const aliases={'chinese-martial-art':'chinese-martial-arts','martial-art':'martial-arts','hand-to-hand-combat':'hand-to-hand','swordplay':'sword-fighting'};
export function tag(value,category='Other topics'){const id=aliases[slug(value)]||slug(value);return TAGS.find(t=>t.id===id)||{id,label:String(value).trim().slice(0,100),category};}
export function normalizeTags(values){return [...new Map((Array.isArray(values)?values:[]).filter(v=>typeof v==='string'&&slug(v)).slice(0,40).map(v=>{const t=tag(v);return [t.id,t.label];})).values()];}
export function topicTags(record){return normalizeTags([...(record.tags||[]),...(record.disciplines||[]),...(record.movements||[]),...(record.style&& !/not yet/i.test(record.style)?[record.style]:[])]).map(v=>tag(v));}
export function recordTags(record){const topics=topicTags(record),meta=[];const add=(prefix,label,category)=>{if(label)meta.push({id:prefix+'-'+slug(label),label:String(label),category});};add('title',record.film,'Film & TV');add('year',record.year,'Release year');add('format',record.type,'Format');add('collection',record.collection||(/^Star Wars/.test(record.film||'')?'Star Wars':/^Game of Thrones|^A Knight/.test(record.film||'')?'Westeros':null),'Collection');add('era',record.era,'Trilogy');for(const p of [...(record.performers||[]),...(record.coordinators||[])])if(!/not yet|unverified/i.test(p))add('person',p,'People');if(record.priority)meta.push({id:'queue-up-next',label:'Up next',category:'Queue'});return [...new Map([...topics,...meta].map(t=>[t.id,t])).values()];}
export function matchesTag(record,id){return recordTags(record).some(t=>t.id===id||(/^(title|year|format|collection|era|person)-/.test(id)&&id.replace(/^[^-]+-/, '')===t.id)||TAGS.find(v=>v.id===t.id)?.parent===id);}
export function matchesTags(record,ids,mode='all'){return !ids.length||(mode==='any'?ids.some(id=>matchesTag(record,id)):ids.every(id=>matchesTag(record,id)));}
export function tagIndex(records){return [...new Map([...TAGS,...records.flatMap(recordTags)].map(t=>[t.id,t])).values()];}
export function searchRecord(record,query){const hay=[record.title,record.film,record.description,...recordTags(record).map(t=>t.label)].join(' ').toLowerCase();return query.trim().toLowerCase().split(/\s+/).every(w=>hay.includes(w));}
