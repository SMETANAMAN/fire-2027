import { contain, scenePoint, makePicker, validateManifest } from './scene-core.mjs';
const $=id=>document.getElementById(id);
const canvas=$('scene'), stage=$('stage'), status=$('status'), ctx=canvas.getContext('2d');
const manifest=validateManifest(await fetch(new URL('./scene.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Scene manifest unavailable');return r.json()}));
const {width:W,height:H}=manifest.coordinateSpace;
const images=new Map(),planes=new Map();
function loadImage(path){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('Cannot load '+path));i.src=new URL(path,import.meta.url).href;});}
async function prepare(){
  const paths=[...new Set([...manifest.layers.map(l=>l.src),...manifest.targets.map(t=>t.mask),...(manifest.occluders||[]).map(t=>t.mask)])];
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
let pick=()=>null,hover=null,frame=0;
function render(){
  const r=contain(stage.clientWidth,stage.clientHeight,W,H);
  canvas.style.width=r.width+'px';canvas.style.height=r.height+'px';
  const dpr=Math.min(window.devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(r.width*dpr));canvas.height=Math.max(1,Math.round(r.height*dpr));
  ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.clearRect(0,0,W,H);
  for(const l of ordered)ctx.drawImage(images.get(l.src),...l.bounds);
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
  if(target.action==='card'){location.href='../';return;}
  $('detail-title').textContent=target.label;$('detail').showModal();
}
canvas.addEventListener('pointermove',e=>{hover=hit(e);showTip(hover);status.textContent=hover?hover.label+' · α '+hover.alpha:'Фон / перекрытие';});
canvas.addEventListener('pointerleave',()=>{hover=null;showTip(null);status.textContent='Альфа-каналы загружены';});
let down=null;
canvas.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY,e.pointerId]});
canvas.addEventListener('pointerup',e=>{if(down&&down[2]===e.pointerId&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<8)open(hit(e));down=null;});
canvas.addEventListener('pointercancel',()=>down=null);
$('dismiss').onclick=()=>$('detail').close();
try{
  await prepare();pick=makePicker(manifest,planes);
  const actions=new Set();
  for(const t of manifest.targets){if(actions.has(t.action))continue;actions.add(t.action);const b=document.createElement('button');b.textContent=t.label;b.onfocus=()=>{hover=t;showTip(t)};b.onblur=()=>{hover=null;showTip(null)};b.onclick=()=>open(t);$('keys').append(b);}
  new ResizeObserver(schedule).observe(stage);render();status.textContent='Альфа-каналы загружены · черновые маски';
}catch(e){status.textContent=e.message;console.error(e);}
