import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const read=path=>readFileSync(new URL('../site/'+path,import.meta.url),'utf8');
const {project,hit,layout}=runInNewContext(read('paper/plane.js'),{module:{}});
const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,x+' vs '+y);
test('FIRE-020 master controls and shared spine',()=>{
 for(const [u,v,x,y] of [[-1,0,307,194],[0,0,958,187],[1,0,1538,151],[-1,1,270,993],[0,1,972,977],[1,1,1665,940]]){
  const [a,b]=project(u,v);close(a,x);close(b,y)
 }
 for(let i=0;i<=36;i++){
  const [x,y]=project(-1e-9,i/36),[a,b]=project(1e-9,i/36);
  close(a,x);close(b,y)
 }
});
test('Master remains uncropped within the paper area and above controls',()=>{
 for(const [w,h] of [[1920,1080],[1672,941],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[375,812],[360,800],[844,390]]){
  const {top,left,scale}=layout(w,h);
  for(let j=0;j<=36;j++)for(let i=-56;i<=56;i++){
   const [x,y]=project(i/56,j/36);
   assert.ok(x*scale+left>=0&&x*scale+left<=w&&y*scale+top>0&&y*scale+top<=h-75)
  }
 }
});
test('Inverse mapping recovers UV on curved triangles and prefers the nearest leaf',()=>{
 const m=[];
 for(const z of [0,.5])for(const [u,v] of [[0,0],[1,0],[0,1]])m.push(...project(u,v,z),z,u,v,0,0);
 const at=d=>.5*m[21+d]+.2*m[28+d]+.3*m[35+d];
 const ix=[3,4,5,0,1,2,0,0,0],q=hit(m,ix,at(0),at(1));
 close(q.u,.2);close(q.v,.3);close(q.z,.5);
 assert.equal(hit(m,ix,5,10),null)
});
for(const path of ['showcase/write.html','index.html']){
 test(path+' accepts old v1 links, round trips Cyrillic, rejects malformed links',()=>{
  const src=read(path),env={TextEncoder,TextDecoder,atob,btoa,msg:{},nick:{},web:true,
   $:()=>({}),validate(){},finish(){env.done=true},valid:true,document:{baseURI:'https://example.org/fire/'},location:{href:'https://example.org/fire/#previous'}};
  const code=src.slice(src.indexOf('const encode='),src.indexOf("$('#create').onclick"));
  const old='v1.'+Buffer.from(JSON.stringify(['Моя мечта\n2027','@author'])).toString('base64url');
  runInNewContext(src.match(/const nickOK=.*?;/)[0]+code,env);
  env.receive(old);assert.equal(env.done,true);assert.equal(env.msg.value,'Моя мечта\n2027');
  assert.equal(env.link(),'https://example.org/fire/#'+old);
  for(const bad of ['v2.x','v1.%%','v1.'+Buffer.from('["ok","<script>"]').toString('base64url')])assert.throws(()=>env.receive(bad))
 })
}
test('Mobile native hit boxes use valid CSS matrices on the right page',()=>{
 const fieldSource=read('paper/engine.js').split('function positionFields(){')[1];
 for(const [w,h] of [[393,655],[360,800],[430,932],[390,452],[844,390]]){
  for(const focus of [true,false]){
   const view=layout(w,h,focus),node=()=>({style:{},classList:{toggle(){}}});
   const msg=node(),nick=node();
   runInNewContext('function positionFields(){'+fieldSource+'\npositionFields()',
     {Plane:{project},view,msg,nick,size:70,lines:[''],nickOK:()=>true});
   for(const {style} of [msg,nick]){
    const matrix=style.transform.match(/matrix\((.*)\)/)[1].split(',').map(Number);
    assert.equal(matrix.length,6);
    assert.ok(matrix.every(Number.isFinite));
    const dx=(Math.abs(matrix[0])*parseFloat(style.width)+Math.abs(matrix[2])*parseFloat(style.height))/2;
    const x=parseFloat(style.left);
    assert.ok(x-dx>view.left+975*view.scale&&x+dx<w);
    assert.ok(parseFloat(style.fontSize)>=16)
   }
  }
 }
});
test('The showcase link stays outside the editor and result, including in zoom',()=>{
 const page=read('index.html');
 const link=page.indexOf('<a id=project href="showcase/">');
 assert.ok(link>=0&&link<page.indexOf('<div id=desk '));
 assert.doesNotMatch(page,/\$\('#project'\)\.hidden/);
 assert.match(page,/<dialog>.*<a href="showcase\/">О проекте<\/a>.*<\/dialog>/);
});
test('The shadow follows either lifted corner and holds at the spine',()=>{
 const source=read('paper/engine.js'),cols=56,rows=36;
 const outline=runInNewContext(source.slice(source.indexOf('function shadowOutline'),source.indexOf('function makePaper'))+'\nshadowOutline',{cols,rows});
 const points=new Float32Array((cols+1)*(rows+1)*7),fixed=new Float32Array(points.length);
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const n=7*(j*(cols+1)+i);
  project(-i/cols,j/rows,0,points,n);
  project(i/cols,j/rows,0,fixed,n)
 }
 const rest=outline(points,fixed,true);
 for(const j of [0,rows]){
  const n=7*(j*(cols+1)+cols),raised=points.slice();
  raised[n]+=25;raised[n+6]=1;
  const shape=outline(raised,fixed,true);
  assert.ok(!shape.includes(points[n].toFixed(1)+'px '+points[n+1].toFixed(1)+'px'));
  assert.ok(shape.includes((points[n]+33).toFixed(1)+'px '+(points[n+1]+10).toFixed(1)+'px'));
  assert.ok(shape.startsWith('polygon(958.0px 187.0px,')&&shape.endsWith('972.0px 977.0px)'));
  assert.notEqual(outline(raised,fixed,false),outline(points,fixed,false));
  assert.equal(outline(points,fixed,true),rest)
 }
});
test('Showcase and standalone card use one sound controller per top window',()=>{
 const gallery=read('showcase/index.html'),card=read('index.html'),frame=read('showcase/write.html');
 for(const html of [gallery,card,frame])assert.equal(html.match(/audio\/stage\.js/g)?.length,1);
 assert.ok(frame.includes('data-editor'));
 const calls=[];
 const env={window:{},parent:{fireSound:{bind:doc=>calls.push(doc)}},URL,
  document:{currentScript:{src:'https://example.org/audio/stage.js',hasAttribute:()=>true},querySelector:()=>null}};
 runInNewContext(read('audio/stage.js'),env);
 assert.equal(env.window.fireSound,env.parent.fireSound);
 assert.deepEqual(calls,[env.document])
});
test('Explicitly muted visit does not construct audio or fetch tracks',()=>{
 const button={setAttribute(){}};
 const doc={currentScript:{src:'https://example.org/audio/stage.js'},querySelector:()=>null,
  createElement:()=>button,body:{append(){}},addEventListener(){}};
 const win={};
 runInNewContext(read('audio/stage.js'),{URL,performance,window:win,parent:win,location:{hash:''},document:doc,
  localStorage:{getItem:()=>'no'},MutationObserver:class {observe(){}}});
 assert.equal(button.title,'Включить звук');
 win.fireSound.open('hero');win.fireSound.page(.4,false);win.fireSound.page(1,true);
 win.fireSound.back();win.fireSound.open('film');win.fireSound.back()
});
test('The native film mute stays local and resets on each visit',()=>{
 const button={setAttribute(){}},movie={},win={};
 const doc={currentScript:{src:'https://example.org/audio/stage.js'},
  querySelector:q=>q==='#intro-cover'?{}:null,createElement:()=>button,body:{append(){}},addEventListener(){}};
 runInNewContext(read('audio/stage.js'),{URL,window:win,parent:win,document:doc,
  localStorage:{getItem:()=>'no'},MutationObserver:class {observe(){}}});
 const sound=win.fireSound;
 sound.bindVideo(movie);sound.arrived();
 for(let visit=0;visit<2;visit++){
  sound.open('film');assert.equal(movie.muted,true);assert.equal(button.hidden,true);
  movie.muted=false;sound.playing();button.onclick({stopPropagation(){}});
  assert.equal(movie.muted,false);assert.equal(button.title,'Включить звук');
  sound.back();assert.equal(button.hidden,false)
 }
});
test('The tab icon reuses the eight-pointed star from the shop entrance',()=>{
 const svg=read('star.svg');
 const shape=svg.match(/ d="([^"]+)"/)[1];
 assert.ok(read('showcase/index.html').includes(shape));
 for(const path of ['index.html','showcase/index.html','showcase/write.html']){
  const page=read(path),url=new URL(path,'https://example.org/fire-2027/');
  const base=new URL(page.match(/<base href="([^"]+)"/)?.[1]||'',url);
  for(const ext of ['png','svg']){
   const icon=Array.from(page.matchAll(/<link rel="icon"[^>]*href="([^"]+)"/g)).find(m=>m[1].endsWith('.'+ext));
   assert.equal(new URL(icon[1],base).pathname,'/fire-2027/star.'+ext)
  }
 }
});
