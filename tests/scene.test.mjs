import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { inflateSync } from 'node:zlib';
import { contain,scenePoint,headlineLayout,frameScene,clampCamera,cameraPoint,safePoint,targetFits,focusTarget,projectedBounds,registerBleed,fadeDepth,makePicker,sampleAlpha,validateManifest } from '../site/showcase/scene-core.mjs';
const dir=new URL('../site/showcase/',import.meta.url), m=validateManifest(JSON.parse(await readFile(new URL('scene.json',dir),'utf8')));
// Minimal independent PNG RGBA 8-bit decoder for the generated mask fixtures.
function pngAlpha(p){
  assert.equal(p.readUInt32BE(0),0x89504e47);let i=8,w,h,parts=[];
  while(i<p.length){const n=p.readUInt32BE(i),t=p.toString('ascii',i+4,i+8),b=p.subarray(i+8,i+8+n);i+=n+12;
    if(t==='IHDR'){w=b.readUInt32BE(0);h=b.readUInt32BE(4);assert.equal(b[8],8);assert.equal(b[9],6);assert.equal(b[12],0)}else if(t==='IDAT')parts.push(b);else if(t==='IEND')break;
  }
  const raw=inflateSync(Buffer.concat(parts)),stride=w*4,alpha=new Uint8Array(w*h),prev=new Uint8Array(stride),line=new Uint8Array(stride);
  function paeth(a,b,c){const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c;}
  let offset=0;
  for(let y=0;y<h;y++){const f=raw[offset++];assert.ok(f<=4);
    for(let x=0;x<stride;x++){const a=x>=4?line[x-4]:0,b=prev[x],c=x>=4?prev[x-4]:0,p=f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c);line[x]=(raw[offset++]+p)&255;if(x%4===3)alpha[y*w+((x-3)/4)]=line[x];}
    prev.set(line);
  }
  return{width:w,height:h,alpha};
}
const planes=new Map();
for(const t of m.targets)planes.set(t.mask,pngAlpha(await readFile(new URL(t.mask,dir))));
test('canonical geometry and actual PNG alpha: 19 control points',()=>{
  const pick=makePicker(m,planes),pts=[[742,419,'hero'],[350,306,'art'],[310,540,'method'],[1095,285,'tools'],[1163,502,'film'],[1493,388,null],[1513,631,'receipt'],[1315,835,'compass'],[801,766,null],[1245,799,null],[1210,796,null],[1383,873,null],[15,30,null],[1550,70,null],[380,595,null],[1060,576,null],[-1,0,null],[1672,20,null],[0,941,null]];
  for(const[x,y,k]of pts)assert.equal(pick({x,y})?.id??null,k,x+','+y);
});
test('scaling preserves master coordinates and rejects letterbox',()=>{
  for(const [w,h] of [[1920,1080],[390,844],[800,600],[1440,900]]){
    const r=contain(w,h,1672,941),point=scenePoint(r.left+r.width*742/1672,r.top+r.height*419/941,r,1672,941);
    assert.equal(makePicker(m,planes)(point).id,'hero');assert.equal(scenePoint(r.left-1,r.top,r,1672,941),null);
  }
});
test('cropped alpha with blocker and transparency',()=>{
  assert.equal(sampleAlpha({width:2,height:1,alpha:new Uint8Array([0,255])},13,20,[10,20,4,2]),255);
  const t={id:'test',z:10,bounds:[0,0,10,10],mask:'solid',maskBounds:[0,0,10,10],action:'x'};
  const p=new Map([['solid',{width:1,height:1,alpha:new Uint8Array([255])}],['rail',{width:1,height:1,alpha:new Uint8Array([255])}]]);
  const manifest={coordinateSpace:{width:1672,height:941},alphaThreshold:128,targets:[t],occluders:[{id:'rail',z:20,bounds:[0,0,3,3],mask:'rail',maskBounds:[0,0,3,3]}]};
  const pick=makePicker(manifest,p);assert.equal(pick({x:1,y:1}),null);assert.equal(pick({x:5,y:5}).id,'test');
});
test('all declared visual layers and mask source files exist',async()=>{
  for(const s of [...m.layers.filter(l=>l.src).map(l=>l.src),...m.targets.map(t=>t.mask)])assert.ok((await readFile(new URL(s,dir))).length>100,s);
});

test('primitive layout: no draft raster; exact active bounds, outlines and z',async()=>{
 const g=JSON.parse(await readFile(new URL('../docs/scene_geometry.analysis.json',import.meta.url),'utf8'));
 assert.ok(m.layers.every(l=>Array.isArray(l.primitive)));
 assert.ok(!m.layers.some(l=>l.id.includes('scroll')));
 for(const t of m.targets){const o=g.objects.find(o=>o.id===t.id),l=m.layers.find(l=>l.id==='layer-'+t.id);assert.deepEqual(t.bounds,o.visibleBounds);assert.deepEqual(l.bounds,o.geometryBounds);assert.deepEqual(l.primitive[0].points,o.outline);assert.equal(l.z,t.z);}
 const front=m.layers.find(l=>l.id==='layer-rack-front');assert.equal(front.z,35);
 assert.deepEqual(front.primitive.slice(0,g.occlusion.railStrokes.length).map(p=>[p.points,p.width]),g.occlusion.railStrokes);
});

test('compass replaces plaque and has isolated alpha without cord or halo',()=>{
 const c=m.targets.find(t=>t.id==='compass');assert.deepEqual(c.bounds,[1245,799,139,76]);assert.deepEqual(c.maskBounds,c.bounds);assert.equal(c.action,'card');assert.ok(!m.targets.some(t=>t.id==='cta'));assert.ok(!m.layers.some(l=>l.id==='layer-cta'));assert.equal(m.overlayLabels.length,0);
 const pick=makePicker(m,planes);assert.equal(pick({x:1315,y:835}).id,'compass');assert.equal(pick({x:801,y:766}),null);assert.equal(pick({x:1210,y:796}),null);assert.equal(pick({x:1245,y:799}),null);
});


test('safe camera: full target silhouettes inside desktop safe zone',()=>{
 for(const [w,h] of [[1920,1080],[1440,900],[1348,926],[2560,1080],[1024,768],[1280,800],[900,600]]){
  const c=frameScene(w,h,1672,941,m.targets);assert.ok(c.desktop);assert.ok(c.safe.left>=28&&c.safe.top>=24);assert.ok(Math.abs(c.width/c.height-w/h)<.001);
  for(const t of m.targets)assert.ok(targetFits(t,c),t.id+' '+w+'x'+h+' '+JSON.stringify(projectedBounds(t,c)));
  assert.ok(Math.abs(c.xr[0]-c.xr[1])<.001);assert.ok(Math.abs(c.yr[0]-c.yr[1])<.001);
 }
});
test('safe camera: mobile targets can be fully focused with alpha alignment',()=>{
 const pick=makePicker(m,planes);
 for(const [w,h,device] of [[390,844,{top:47,bottom:34}],[320,568,{}],[844,390,{left:44,right:44,bottom:21}],[768,1024,{}]]){
  const c=frameScene(w,h,1672,941,m.targets,device);assert.ok(!c.desktop);
  assert.ok(c.safe.left>=(device.left||0)+16&&c.safe.top>=(device.top||0)+16);
  for(const t of m.targets){
   const a=focusTarget(t,c),[x,y]=t.anchor,px=(x-a.x)*a.scale,py=(y-a.y)*a.scale;
   assert.ok(targetFits(t,a),t.id+' '+w+'x'+h);assert.ok(safePoint(px,py,a.safe),t.id);
   const p=cameraPoint(px,py,{left:0,top:0,width:w,height:h},a);assert.ok(p&&Math.abs(p.x-x)<.001&&Math.abs(p.y-y)<.001,t.id);
   assert.equal(pick(p)?.id,pick({x,y})?.id,t.id);
  }assert.equal(safePoint(0,h/2,c.safe),false);
 }
});

test('decorative register bleeds to the viewport; translated receipt retains alpha',()=>{
 const p=m.layers.find(l=>l.id==='layer-register').primitive[0].points,pick=makePicker(m,planes);
 assert.ok(!m.targets.some(t=>t.id==='register'));
 for(const [w,h] of [[1920,1080],[1363,936],[2560,1080],[3440,1440],[390,844]]){
  const c=frameScene(w,h,1672,941,m.targets),points=registerBleed(p,c);
  assert.ok(points[0][0]>c.x+c.width);
  assert.ok(points.at(-1)[0]>c.x+c.width);
  assert.deepEqual(points.slice(1,-1),p);
 }
 assert.equal(pick({x:1600,y:350}),null);
 assert.equal(pick({x:1513,y:631})?.id,'receipt');
 assert.equal(pick({x:1315,y:835})?.id,'compass');
});
test('fade depth reserves bottom clearance and is symmetric in CSS',async()=>{
 const html=await readFile(new URL('index.html',dir),'utf8');
 assert.match(html,/#bottom-shadow\{bottom:0;transform:scaleY\(-1\)\}/);
 for(const [w,h] of [[1920,1080],[390,844],[844,390]]){
  const c=frameScene(w,h,1672,941,m.targets);assert.ok(h-c.safe.bottom>=fadeDepth(w,h)*.4-.001);
 }
});
test('headline safe band and bottom click clearance: desktop and compact',()=>{
 for(const [w,h,device] of [[1920,1080,{}],[1363,936,{}],[1024,768,{}],[900,600,{}],[3440,1440,{}],[390,844,{top:47,bottom:34}],[320,568,{}],[844,390,{left:44,right:44}],[768,1024,{}]]){
  const header=headlineLayout(w,h,device),c=frameScene(w,h,1672,941,m.targets,device);
  assert.ok(c.safe.top>=header.top+header.height+12);
  assert.ok(h-c.safe.bottom>=(c.desktop?36:24)+(device.bottom||0));
  for(const t of m.targets){
   const bounds=projectedBounds(t,c.desktop?c:focusTarget(t,c));
   assert.ok(bounds.top>=header.end-.01,t.id+' '+w+'x'+h+' '+JSON.stringify(bounds));
   assert.ok(bounds.bottom<=c.safe.bottom+.01,t.id+' bottom');
  }
 }
});
