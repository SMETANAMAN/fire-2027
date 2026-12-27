import { contain, scenePoint, makePicker, validateManifest } from './scene-core.mjs';
const $=id=>document.getElementById(id);
const canvas=$('scene'), stage=$('stage'), status=$('status'), ctx=canvas.getContext('2d');
const manifest=validateManifest(await fetch(new URL('./scene.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Scene manifest unavailable');return r.json()}));
const {width:W,height:H}=manifest.coordinateSpace;
const images=new Map(),planes=new Map();
function loadImage(path){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Cannot load '+path));i.src=new URL(path,import.meta.url).href;});}
async function prepare(){
  const paths=[...new Set([...manifest.layers.filter(l=>l.src).map(l=>l.src),...manifest.targets.map(t=>t.mask),...(manifest.occluders||[]).map(t=>t.mask)])];
  await Promise.all(paths.map(async path=>images.set(path,await loadImage(path))));
  // Pixel extraction exactly once on initial asset load. No getImageData in pointer handlers.
  const scratch=document.createElement('canvas'),s=scratch.getContext('2d',{willReadFrequently:true});
  for(const path of new Set([...manifest.targets,...(manifest.occluders||[])].map(t=>t.mask))){
    const img=images.get(path);scratch.width=img.naturalWidth;scratch.height=img.naturalHeight;s.drawImage(img,0,0);
    const rgba=s.getImageData(0,0,scratch.width,scratch.height).data,alpha=new Uint8Array(rgba.length/4);
    for(let i=0;i<alpha.length;i++)alpha[i]=rgba[i*4+3];
    planes.set(path,{width:scratch.width,height:scratch.height,alpha});
  }
  scratch.width=scratch.height=1;
}
const ordered=[...manifest.layers].sort((a,b)=>a.z-b.z);
let pick=()=>null,hover=null,frame=0,debug=false;
function drawPrimitive(p){
  ctx.save();ctx.lineJoin='round';ctx.lineCap='round';ctx.lineWidth=p.width||1;ctx.beginPath();
  if(p.kind==='rect')ctx.rect(...p.rect);
  else{p.points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));if(p.kind==='polygon')ctx.closePath();}
  if(p.fill){ctx.fillStyle=p.fill;ctx.fill();}
  if(p.stroke){ctx.strokeStyle=p.stroke;ctx.stroke();}ctx.restore();
}
function label(text,x,y,size,color){
  ctx.save();ctx.font='600 '+size+'px system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(text,x,y);ctx.restore();
}
function guides(){
  ctx.save();ctx.strokeStyle='#e9dfcb28';ctx.lineWidth=1;
  for(let x=0;x<W;x+=100){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}
  for(let y=0;y<H;y+=100){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  for(const t of manifest.targets){const [x,y,w,h]=t.bounds;ctx.strokeStyle='#f5e8d4';ctx.setLineDash([5,4]);ctx.strokeRect(x,y,w,h);ctx.setLineDash([]);const a=t.anchor;ctx.fillStyle='#211e1c';ctx.fillRect(a[0]-93,a[1]-31,186,41);label(t.label,a[0],a[1]-20,14,'#fff4e4');label(x+', '+y+' · '+w+'×'+h,a[0],a[1]-3,13,'#d7c8b1');}
  ctx.restore();
}
function render(){
  const r=contain(stage.clientWidth,stage.clientHeight,W,H);
  canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);
  for(const l of ordered){if(l.src)ctx.drawImage(images.get(l.src),...l.bounds);else for(const p of l.primitive)drawPrimitive(p);}
  if(!debug)for(const t of manifest.overlayLabels||[])label(t.text,...t.anchor,t.size,t.color);
  if(debug)guides();
  if(hover)showTip(hover);
}
function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;render()});}
function showTip(item){
  const tip=$('tooltip');if(!item){tip.hidden=true;canvas.style.cursor='default';return;}
  const r=canvas.getBoundingClientRect(),sr=stage.getBoundingClientRect();
  const [x,y]=item.anchor||[W/2,H/2];
  tip.textContent=item.label;tip.style.left=(r.left-sr.left+x/W*r.width)+'px';tip.style.top=(r.top-sr.top+y/H*r.height)+'px';tip.hidden=false;canvas.style.cursor='pointer';
}
function hit(e){return pick(scenePoint(e.clientX,e.clientY,canvas.getBoundingClientRect(),W,H));}
function open(target){
  if(!target)return;
  if(target.action==='card'){location.href='../index.html';return;}
  $('detail-title').textContent=target.label;$('detail').showModal();
}
canvas.addEventListener('pointermove',e=>{hover=hit(e);showTip(hover);const p=scenePoint(e.clientX,e.clientY,canvas.getBoundingClientRect(),W,H);status.textContent=(p?'X '+Math.floor(p.x)+' · Y '+Math.floor(p.y)+' · ':'')+(hover?hover.label+' · α '+hover.alpha:'Фон / перекрытие');});
canvas.addEventListener('pointerleave',()=>{hover=null;showTip(null);status.textContent='Альфа-каналы загружены';});
let down=null;
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,e.pointerId]});
canvas.addEventListener('pointerup',e=>{if(down&&down[2]===e.pointerId&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<8)open(hit(e));down=null;});
canvas.addEventListener('pointercancel',()=>down=null);
$('dismiss').onclick=()=>$('detail').close();
$('debug').onclick=()=>{debug=!debug;$('debug').setAttribute('aria-pressed',String(debug));$('debug').textContent=debug?'Скрыть сетку':'Показать сетку';schedule()};
try{
  await prepare();pick=makePicker(manifest,planes);
  const actions=new Set();
  for(const t of manifest.targets){if(actions.has(t.action))continue;actions.add(t.action);const b=document.createElement('button');b.textContent=t.label;b.onfocus=()=>{hover=t;showTip(t)};b.onblur=()=>{hover=null;showTip(null)};b.onclick=()=>open(t);$('keys').append(b);}
  new ResizeObserver(schedule).observe(stage);render();status.textContent='1672 × 941 · примитивы · черновые альфа-маски';
}catch(e){status.textContent=e.message;console.error(e);}
