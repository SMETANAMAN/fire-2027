import { readFile, writeFile, rename, rm } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const root=new URL('../',import.meta.url);
const manifest=JSON.parse(await readFile(new URL('media/intro.manifest.json',root),'utf8'));
const output=new URL('site/intro.mp4',root);
const tmp=new URL('site/intro.mp4.restore-tmp',root);
const hash=b=>createHash('sha256').update(b).digest('hex');
const valid=b=>b.length===manifest.bytes&&hash(b)===manifest.sha256;
let current;
try{current=await readFile(output);}catch(e){if(e.code!=='ENOENT')throw e;}
if(current&&valid(current)){console.log('Intro MP4: verified');}
else{
  const parts=[];
  for(const part of manifest.parts){
    if(!/^intro\.mp4\.part\d{2}$/.test(part.file))throw Error('Invalid media manifest name');
    const bytes=await readFile(new URL('media/'+part.file,root));
    if(bytes.length!==part.bytes||hash(bytes)!==part.sha256)throw Error('Damaged media part: '+part.file);
    parts.push(bytes);
  }
  const joined=Buffer.concat(parts);
  if(!valid(joined))throw Error('Damaged restored intro');
  try{await writeFile(tmp,joined);await rename(tmp,output);}finally{await rm(tmp,{force:true});}
  console.log('Intro MP4: restored and verified ('+manifest.bytes+' bytes)');
}
