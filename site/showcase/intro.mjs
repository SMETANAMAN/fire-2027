import {headlineLayout,fadeDepth} from './scene-core.mjs?v=fire008';
const $=id=>document.getElementById(id),title=$('headline'),cover=$('intro-cover'),seal=$('intro-seal'),hint=$('intro-hint'),stage=$('stage'),wash=$('acrylic'),wc=wash.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
let layout,glyphs=[],signature='',frame=0,start=0,finished=false,skipping=false,started=false,last={move:0,black:1,seal:0,letters:0};
let rise=0,zoom=1,field=null,colour=null,lastReveal=-1;
function computeField(W,H,rng){
 const random=()=>{rng=Math.imul(rng,1664525)+1013904223>>>0;return rng/4294967296};
 const smooth=x=>x*x*(3-2*x);
 const field=new Float32Array(W*H);
 const knots=Float32Array.from({length:65536},()=>random()-.5);
 function noise(x,y){
  const i=Math.floor(x),j=Math.floor(y),a=smooth(x-i),b=smooth(y-j),k=(i+256*j)&65535;
  return (1-b)*((1-a)*knots[k]+a*knots[(k+1)&65535])+b*((1-a)*knots[(k+256)&65535]+a*knots[(k+257)&65535])
 }
 for(let i=0;i<W*H;i++){
  let x=(i%W)/W,y=Math.floor(i/W)/H;
  let n=0;for(let k=4;k<=128;k*=2)n+=noise(x*k,y*k)*.69/Math.pow(k,.75);
  const flow=Math.min(.09+Math.hypot(x+.04,(y-.32)*.86),.18+Math.hypot(x-1.02,(y-.68)*.91),.29+Math.hypot((x-.68)*.87,y+.06),.36+Math.hypot((x-.3)*.92,y-1.04));
  field[i]=Math.max(.025,Math.min(.88,flow+n));
 }
 return field
}

function prepareWash(){
 const ratio=stage.clientWidth/Math.max(1,stage.clientHeight),w=ratio>=1?640:Math.max(160,Math.round(640*ratio)),h=ratio>=1?Math.max(160,Math.round(640/ratio)):640;
 if(field&&wash.width===w&&wash.height===h)return;
 wash.width=w;wash.height=h;field=computeField(w,h,1299);colour=wc.createImageData(w,h);lastReveal=-1;
}
function reveal(progress){
 if(!field||lastReveal===progress)return;
 lastReveal=progress;
 const q=-.22+1.34*progress,a=colour.data;
 for(let i=0;i<field.length;i++){
  const d=q-field[i],k=i*4,bleed=1-smooth((d+.19)/.36),pigment=Math.max(0,1-Math.abs(d+.035)*5.4);
  a[k]=8+pigment*39;a[k+1]=6+pigment*26;a[k+2]=5+pigment*21;a[k+3]=255*bleed;
 }
 wc.putImageData(colour,0,0);
}

function dimensions(){
 const style=getComputedStyle($('safe-probe')),read=k=>parseFloat(style[k])||0;
 const w=stage.clientWidth,h=stage.clientHeight,device={top:read('paddingTop'),right:read('paddingRight'),bottom:read('paddingBottom'),left:read('paddingLeft')};
 layout=headlineLayout(w,h,device);
 const vars={'headline-top':layout.top,'headline-font':layout.font,'headline-line':layout.lineHeight,'header-end':layout.end,'fade-depth':fadeDepth(w,h,device)};
 for(const [k,v] of Object.entries(vars))document.documentElement.style.setProperty('--'+k,v+'px');
 const next=layout.lines.join('|');
 if(next!==signature){
  signature=next;glyphs=[];title.replaceChildren();
  for(const line of layout.lines){
   const row=document.createElement('span');row.className='line';row.setAttribute('aria-hidden','true');title.append(row);
   for(const ch of line){if(ch===' '){row.append(' ');continue;}const el=document.createElement('span');el.className='letter';el.textContent=ch;row.append(el);glyphs.push(el);}
  }
 }
 const widest=Math.max(1,...[...title.children].map(el=>el.offsetWidth));
 const availableWidth=Math.max(1,w-device.left-device.right-32);
 zoom=Math.max(1,Math.min(availableWidth/widest,(h*.36)/layout.height,82/layout.font));
 const center=(device.top+h-device.bottom)/2;
 rise=center-layout.top-layout.height/2;
 title.classList.add('ready');if(!finished&&!motion.matches)prepareWash();
}
function apply(state){
 last=state;
 const move=state.move,scale=1+(zoom-1)*(1-move),offset=rise*(1-move);
 title.style.transform='translateY('+offset+'px) scale('+scale+')';
 glyphs.forEach((el,i)=>{el.style.opacity=state.letters===Infinity?'1':String(smooth((state.letters-150-i*28)/420));});
 cover.style.background='transparent';reveal(1-state.black);hint.style.opacity=String(.52*state.black*(1-move));
 seal.style.opacity=String(state.seal);seal.style.top=(layout.top+layout.height/2+rise-layout.height*zoom/2-Math.min(36,stage.clientHeight*.065))+'px';
}
function finish(){
 if(finished)return;finished=true;cancelAnimationFrame(frame);
 dimensions();apply({move:1,black:0,seal:0,letters:Infinity});
 cover.hidden=seal.hidden=hint.hidden=true;field=colour=null;wash.width=wash.height=1;
 document.body.classList.remove('entering');stage.inert=false;$('debug').disabled=false;
 if(document.activeElement===cover)cover.blur();
}
function tick(now){
 if(finished||skipping)return;
 const t=now-start,move=smooth((t-2330)/950),black=1-smooth((t-3140)/1630);
 apply({move,black,seal:smooth((t-40)/600)*(1-smooth((t-2050)/540)),letters:t});
 // The top gradient is behind the opaque cover, so it emerges with the scene.
 if(t>=4770){finish();return;}frame=requestAnimationFrame(tick);
}
function begin(){if(started||finished||skipping)return;started=true;dimensions();start=performance.now();tick(start);}
function skip(){
 if(finished||skipping)return;
 if(motion.matches){finish();return;}
 skipping=true;cancelAnimationFrame(frame);const from={...last},now=performance.now();
 function step(t){const q=smooth((t-now)/330);apply({move:from.move+(1-from.move)*q,black:from.black*(1-q),seal:from.seal*(1-q),letters:Infinity});if(q>=1)finish();else frame=requestAnimationFrame(step);}
 frame=requestAnimationFrame(step);
}
cover.addEventListener('click',skip);
addEventListener('keydown',e=>{if(!finished&&e.key==='Escape'){e.preventDefault();skip();}});
addEventListener('resize',()=>{dimensions();apply(finished?{move:1,black:0,seal:0,letters:Infinity}:last);});
addEventListener('pageshow',e=>{if(e.persisted)finish();});
motion.addEventListener('change',e=>{if(e.matches)finish();});
dimensions();apply(last);
if(motion.matches)finish();
else {
 // Reveal the question as soon as the existing project font is ready; never block indefinitely.
 const fonts=document.fonts?.load('32px Book');
 if(fonts)Promise.race([fonts,new Promise(resolve=>setTimeout(resolve,350))]).then(begin,begin);else begin();
 document.fonts?.ready.then(()=>{if(!finished){dimensions();apply(last);}});
}
