import {headlineLayout} from './scene-core.mjs?v=fire007';
const $=id=>document.getElementById(id),title=$('headline'),cover=$('intro-cover'),seal=$('intro-seal'),hint=$('intro-hint'),stage=$('stage');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
let layout,glyphs=[],signature='',frame=0,start=0,finished=false,skipping=false,started=false,last={move:0,black:1,seal:0,letters:0};
let rise=0,zoom=1;
function dimensions(){
 const style=getComputedStyle($('safe-probe')),read=k=>parseFloat(style[k])||0;
 const w=stage.clientWidth,h=stage.clientHeight,device={top:read('paddingTop'),right:read('paddingRight'),bottom:read('paddingBottom'),left:read('paddingLeft')};
 layout=headlineLayout(w,h,device);
 const vars={'headline-top':layout.top,'headline-font':layout.font,'headline-line':layout.lineHeight,'header-end':layout.end};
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
 title.classList.add('ready');
}
function apply(state){
 last=state;
 const move=state.move,scale=1+(zoom-1)*(1-move),offset=rise*(1-move);
 title.style.transform='translateY('+offset+'px) scale('+scale+')';
 glyphs.forEach((el,i)=>{el.style.opacity=state.letters===Infinity?'1':String(smooth((state.letters-150-i*28)/420));});
 cover.style.opacity=String(state.black);hint.style.opacity=String(.52*state.black*(1-move));
 seal.style.opacity=String(state.seal);seal.style.top=(layout.top+layout.height/2+rise-layout.height*zoom/2-Math.min(36,stage.clientHeight*.065))+'px';
}
function finish(){
 if(finished)return;finished=true;cancelAnimationFrame(frame);
 dimensions();apply({move:1,black:0,seal:0,letters:Infinity});
 cover.hidden=seal.hidden=hint.hidden=true;
 document.body.classList.remove('entering');stage.inert=false;$('debug').disabled=false;
 if(document.activeElement===cover)cover.blur();
}
function tick(now){
 if(finished||skipping)return;
 const t=now-start,move=smooth((t-2330)/950),black=1-smooth((t-3140)/850);
 apply({move,black,seal:smooth((t-40)/600)*(1-smooth((t-2050)/540)),letters:t});
 // The top gradient is behind the opaque cover, so it emerges with the scene.
 if(t>=3990){finish();return;}frame=requestAnimationFrame(tick);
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
