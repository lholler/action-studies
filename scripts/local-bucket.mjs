import {mkdir,readFile,writeFile} from 'node:fs/promises';
import path from 'node:path';
// Local preview only. Hosted uploads use the private R2 binding.
export function localBucket(root){const file=key=>path.join(root,key.replace(/[^a-z0-9/-]/gi,''));return {async put(key,bytes){await mkdir(path.dirname(file(key)),{recursive:true});await writeFile(file(key),bytes);},async get(key,{range}={}){try{const bytes=await readFile(file(key));return {body:range?bytes.subarray(range.offset,range.offset+range.length):bytes,size:bytes.length};}catch(e){if(e.code==='ENOENT')return null;throw e;}}};}
