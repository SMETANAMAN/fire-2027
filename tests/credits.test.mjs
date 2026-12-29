import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {notes} from '../site/showcase/folio.mjs';

const read=path=>readFileSync(new URL('../site/'+path,import.meta.url),'utf8');
test('Canonical title, author contacts and licenses',()=>{
 for(const path of ['index.html','showcase/write.html','showcase/index.html']){
  const page=read(path);
  assert.match(page,/<title>Год Огня 2027<\/title>/);
  assert.doesNotMatch(page,/Год Огня(?! 2027)/);
 }
 assert.match(notes.receipt,/<dd>Год Огня 2027<\/dd>/);
 assert.doesNotMatch(notes.receipt,/Параметр|Сведения|Жанр|<dt>Роль<\/dt>/);
 const shop=read('showcase/index.html');
 const signature='© Артём Егоров, 2026. Студия ШДД. Все права защищены';
 assert.ok(shop.includes(signature)&&notes.receipt.endsWith('<p>'+signature+'</p>'));
 assert.match(shop,/<a id="author" href="https:\/\/t\.me\/design_shdd"[^>]*aria-label="Telegram студии @design_shdd"/);
 assert.match(notes.receipt,/<dt>Автор<\/dt><dd>[^]*?@design_shdd<\/a><\/span><span>Артём Егоров — <a [^>]+>@art_ego<\/a><\/span><\/dd>/);
 assert.match(notes.method,/CDAP — авторская методология студии ШДД/);
 for(const path of ['OFL.txt','Serif-OFL.txt','showcase/icons-license.txt'])assert.ok(read(path).length>500);
});
test('Both card entry points use the shared light pass and the same paper engine',()=>{
 for(const path of ['index.html','showcase/write.html']){
  const page=read(path);
  for(const file of ['light.mjs','light.css','engine.js'])assert.equal(page.split('paper/'+file).length,2);
 }
 assert.match(read('paper/light.mjs'),/makeCanvasAtmosphere/);
});
