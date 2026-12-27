import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
const root=new URL('../',import.meta.url);
const assets=['front.jpg','in.jpg','desk.jpg','intro.mp4','font.ttf','bold.ttf','serif.ttf','logo.svg','share.jpg','OFL.txt','Serif-OFL.txt'];
test('v0.6 root: direct recipient link, editor, prologue, local assets',async()=>{
  const text=await readFile(new URL('site/index.html',root),'utf8');
  assert.match(text,/location\.hash/);assert.match(text,/id=edit/);assert.match(text,/intro\.mp4/);assert.match(text,/t\.me\/share\/url/);
  for(const file of assets)assert.ok((await stat(new URL('site/'+file,root))).size>0,file);
  for(const m of text.matchAll(/<script\b[^>]*>(.*?)<\/script>/gs)){
    if(m[0].startsWith('<script type='))continue;
    const check=spawnSync(process.execPath,['--check','--input-type=module'],{input:m[1],encoding:'utf8'});
    assert.equal(check.status,0,check.stderr);
  }
});
test('root assets match approved checkpoint across foundation/showcase development',async()=>{
  const lock=JSON.parse(await readFile(new URL('docs/v0.6.0-sha256.json',root),'utf8'));
  for(const [file,hash] of Object.entries(lock)){
    const bytes=await readFile(new URL('site/'+file,root));
    assert.equal(createHash('sha256').update(bytes).digest('hex'),hash,file+' changed vs checkpoint: explicit review and lock update required');
  }
});
