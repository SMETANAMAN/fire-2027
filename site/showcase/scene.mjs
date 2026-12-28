import { frameScene, clampCamera, cameraPoint, makePicker, validateManifest, targetFits, focusTarget, safePoint, registerBleed, pickWithRegisterBleed } from './scene-core.mjs?v=fire007';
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
const interactiveLayers=new Set(manifest.targets.map(t=>'layer-'+t.id));
let pick=()=>null,hover=null,frame=0,debug=false;
const compass=manifest.targets.find(t=>t.id==='compass');
const coarse=matchMedia('(hover: none)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
let glow=0,activated=false,lastTime=0;
let camera=null,viewW=0,viewH=0,hasPanned=false;
function deviceInsets(){const p=getComputedStyle($('safe-probe'));return {left:parseFloat(p.paddingLeft)||0,right:parseFloat(p.paddingRight)||0,top:parseFloat(p.paddingTop)||0,bottom:parseFloat(p.paddingBottom)||0};}
function positionCamera(){
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!camera||w!==viewW||h!==viewH){viewW=w;viewH=h;camera=frameScene(w,h,W,H,manifest.targets,deviceInsets());}
 $('pan-hint').hidden=hasPanned||camera.desktop||(camera.xr[0]===camera.xr[1]&&camera.yr[0]===camera.yr[1]);
 const g=$('safe-guide'),s=camera.safe;g.hidden=!debug;
 for(const [k,v] of Object.entries({left:s.left,top:s.top,right:viewW-s.right,bottom:viewH-s.bottom}))document.documentElement.style.setProperty('--safe-'+k,v+'px');
 Object.assign(g.style,{left:s.left+'px',top:s.top+'px',width:s.width+'px',height:s.height+'px'});
}
function pan(dx,dy){if(!camera||camera.desktop)return;camera=clampCamera({...camera,x:camera.x+dx,y:camera.y+dy});hasPanned=true;schedule();}
function locateTarget(t){if(!camera)return;camera=focusTarget(t,camera);schedule();}
// Bleed only environmental planes; never stretch objects or alpha masks.
function drawEnvironment(l){
 const left=Math.min(0,camera.x),right=Math.max(W,camera.x+camera.width),top=Math.min(0,camera.y),bottom=Math.max(H,camera.y+camera.height);
 if(l.id==='layer-base'){ctx.fillStyle=l.primitive[0].fill;ctx.fillRect(left,top,right-left,bottom-top);return true;}
 if(!['layer-interior','layer-window','layer-table'].includes(l.id))return false;
 for(const p of l.primitive){const points=p.points.map(([x,y])=>[x<=0?left:x>=W-1?right:x,y<=0?top:y>=H-1?bottom:y]);drawPrimitive({...p,points});}return true;
}

function drawCompass(l){
  const [x,y]=compass.anchor;
  // Glow decorates the surface only; it never changes the independent alpha hit mask.
  ctx.save();ctx.translate(x,y);ctx.scale(1,.65);
  const halo=ctx.createRadialGradient(0,0,12,0,0,98);
  halo.addColorStop(0,'rgba(244,183,92,'+(0.14+glow*.17)+')');
  halo.addColorStop(1,'rgba(244,183,92,0)');
  ctx.fillStyle=halo;ctx.fillRect(-98,-98,196,196);ctx.restore();
  for(const p of l.primitive.slice(0,-1))drawPrimitive(p);
  ctx.save();ctx.shadowColor='#ffcb7e';ctx.shadowBlur=(7+glow*16)*canvas.width/camera.width;
  drawPrimitive({...l.primitive.at(-1),fill:glow>.65?'#ffe1a4':'#e2b66b'});ctx.restore();
}
function setHover(item){const changed=hover?.id!==item?.id;hover=item;showTip(hover);if(changed)schedule();}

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
  positionCamera();
  const dpr=Math.min(window.devicePixelRatio||1,2);
  const pw=Math.max(1,Math.round(viewW*dpr)),ph=Math.max(1,Math.round(viewH*dpr));if(canvas.width!==pw)canvas.width=pw;if(canvas.height!==ph)canvas.height=ph;
  const sx=canvas.width/camera.width,sy=canvas.height/camera.height;
  ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
  ctx.setTransform(sx,0,0,sy,-camera.x*sx,-camera.y*sy);
  for(const l of ordered){
    // On compact screens a panned object must never enter the permanent headline.
    const clip=!camera.desktop&&interactiveLayers.has(l.id);
    if(clip){ctx.save();ctx.beginPath();ctx.rect(camera.x,camera.y+camera.safe.top/camera.scale,camera.width,camera.height-camera.safe.top/camera.scale);ctx.clip();}
    if(l.src)ctx.drawImage(images.get(l.src),...l.bounds);else if(l.id==='layer-register'){for(const p of l.primitive)drawPrimitive({...p,points:registerBleed(p.points,camera,W)});}else if(l.id==='layer-compass')drawCompass(l);else if(drawEnvironment(l)){}else for(const p of l.primitive)drawPrimitive(p);
    if(clip)ctx.restore();
  }
  if(!debug)for(const t of manifest.overlayLabels||[])label(t.text,...t.anchor,t.size,t.color);
  if(debug)guides();
  showTip(hover);
}
function schedule(){if(!frame)frame=requestAnimationFrame(now=>{
  frame=0;const desired=activated?1.6:hover?.id==='compass'?1:0;
  const dt=lastTime?Math.min(now-lastTime,40):16;lastTime=now;
  glow=reduced.matches?desired:glow+(desired-glow)*(1-Math.exp(-dt/70));
  if(Math.abs(desired-glow)<.01)glow=desired;
  render();if(glow!==desired)schedule();else lastTime=0;
});}
function showTip(item){
  const tip=$('tooltip');if(!camera)return;
  if(!item&&coarse.matches&&!debug&&targetFits(compass,camera))item=compass;if(!item){tip.hidden=true;canvas.style.cursor='default';return;}
 const [x,y]=item.anchor||[W/2,H/2],px=(x-camera.x)/camera.width*viewW,py=(y-camera.y)/camera.height*viewH,s=camera.safe;
 if(!safePoint(px,py,s)){tip.hidden=true;canvas.style.cursor='default';return;}
 tip.textContent=item.label;tip.hidden=false;tip.style.maxWidth=s.width+'px';
 const half=tip.offsetWidth/2;tip.style.left=Math.max(s.left+half,Math.min(s.right-half,px))+'px';tip.style.top=Math.max(s.top+tip.offsetHeight,Math.min(s.bottom,py-9))+'px';canvas.style.cursor='pointer';
}
function point(e){return camera?cameraPoint(e.clientX,e.clientY,canvas.getBoundingClientRect(),camera,W,H,true):null;}
function hit(e){if(!camera)return null;const r=canvas.getBoundingClientRect();if(!safePoint(e.clientX-r.left,e.clientY-r.top,camera.safe))return null;return pickWithRegisterBleed(pick,point(e),W);}
function open(target){
  if(!target)return;
  const t=manifest.targets.find(t=>t.id===target.id);
  if(t&&!targetFits(t,camera)){locateTarget(t);setHover(target);return;}
  if(target.action==='card'){if(target.id==='compass'&&!reduced.matches){if(activated)return;activated=true;schedule();setTimeout(()=>location.href='../index.html',180);}else location.href='../index.html';return;}
  $('detail-title').textContent=target.label;$('detail').showModal();
}
let down=null;
canvas.addEventListener('pointermove',e=>{
  if(down&&down.id===e.pointerId){
    const dx=e.clientX-down.lastX,dy=e.clientY-down.lastY;
    if(!camera.desktop&&(down.drag||Math.hypot(e.clientX-down.x,e.clientY-down.y)>=8)){
      down.drag=true;pan(-dx/camera.scale,-dy/camera.scale);setHover(null);canvas.style.cursor='grabbing';
    }
    down.lastX=e.clientX;down.lastY=e.clientY;if(down.drag)return;
  }
  setHover(hit(e));const p=point(e);status.textContent=(p?'X '+Math.floor(p.x)+' · Y '+Math.floor(p.y)+' · ':'')+(hover?hover.label+' · α '+hover.alpha:'Фон / перекрытие');
});
canvas.addEventListener('pointerleave',()=>{if(!down){setHover(null);status.textContent='Альфа-каналы загружены';}});
canvas.addEventListener('pointerdown',e=>{if(!camera||!e.isPrimary||e.button!==0)return;down={x:e.clientX,y:e.clientY,lastX:e.clientX,lastY:e.clientY,id:e.pointerId,drag:false};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointerup',e=>{if(down?.id===e.pointerId){if(!down.drag&&Math.hypot(e.clientX-down.x,e.clientY-down.y)<8)open(hit(e));down=null;setHover(hit(e));}});
canvas.addEventListener('pointercancel',()=>{down=null;setHover(null);});
$('dismiss').onclick=()=>$('detail').close();
function toggleDebug(){debug=!debug;document.body.classList.toggle('debug',debug);$('debug').setAttribute('aria-pressed',String(debug));$('debug').setAttribute('aria-label',debug?'Скрыть сетку':'Показать сетку');$('debug').textContent=debug?'Скрыть сетку':'Сетка';schedule();}
$('debug').onclick=toggleDebug;
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||$('detail').open||e.target instanceof HTMLButtonElement)return;if(e.key.toLowerCase()==='g'){toggleDebug();return;}const d={ArrowLeft:[-100,0],ArrowRight:[100,0],ArrowUp:[0,-100],ArrowDown:[0,100]}[e.key];if(d){e.preventDefault();pan(...d);setHover(null);}});
addEventListener('pageshow',e=>{if(e.persisted){activated=false;setHover(null);schedule();}});
try{
  await prepare();pick=makePicker(manifest,planes);
  const actions=new Set();
  for(const t of manifest.targets){if(actions.has(t.action)&&t.id!=='compass')continue;actions.add(t.action);const b=document.createElement('button');b.textContent=t.label;b.onfocus=()=>{locateTarget(t);setHover(t)};b.onblur=()=>setHover(null);b.onclick=()=>open(t);$('keys').append(b);}
  new ResizeObserver(schedule).observe(stage);render();status.textContent='1672 × 941 · примитивы · черновые альфа-маски';status.classList.remove('loading');
}catch(e){status.textContent=e.message;console.error(e);}
