import {makeLighting} from './lighting.mjs?v=25';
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
  a[k]=pigment*47;a[k+1]=pigment*32;a[k+2]=pigment*26;a[k+3]=255*bleed;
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
let loaded=false,pending=false;
function awaitReady(){
 if(loaded)return false;
 pending=true;hint.textContent='Загружаем открытку…';hint.style.opacity='1';cover.style.background='black';return true
}
function finish(){
 if(awaitReady())return;
 if(finished)return;window.fireSound?.arrived();finished=true;cancelAnimationFrame(frame);
 dimensions();apply({move:1,black:0,seal:0,letters:Infinity});
 cover.hidden=seal.hidden=hint.hidden=true;field=colour=null;wash.width=wash.height=1;
 document.body.classList.remove('entering');stage.inert=false;$('debug').disabled=false;
 if(document.activeElement===cover)cover.blur();
}
let swept=false;
function tick(now){
 if(finished||skipping)return;
 if(now-start>=3130&&!loaded){awaitReady();return}
 if(!swept&&now-start>=2330){swept=true;window.fireSound?.wash()}
 const t=now-start,move=smooth((t-2330)/950),black=1-smooth((t-3140)/1630);
 apply({move,black,seal:smooth((t-40)/600)*(1-smooth((t-2050)/540)),letters:t});
 // The top gradient is behind the opaque cover, so it emerges with the scene.
 if(t>=4770){finish();return;}frame=requestAnimationFrame(tick);
}
function begin(){if(started||finished||skipping)return;started=true;window.fireSound?.title();dimensions();start=performance.now();tick(start);}
function skip(){
 if(!loaded){skipping=true;cancelAnimationFrame(frame);awaitReady();return}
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

const map=$('map'),world=$('scene-world'),rail=$('rail'),room=$('room'),main=room.querySelector('main'),tip=$('tooltip');
const objects=[
['art','Художественная концепция','M189 214L283 213Q286 239 307 228L304 213 468 212 465 415 182 417Z'],
['method','Методология','M178 447L304 451Q307 481 326 469L322 452 477 457 468 636H350Q318 637 319 683L161 681Z M335 683V668Q335 652 352 652H466L464 686Z'],
['hero','Главная открытка','M517 193L836 194 867 635Q852 643 852 681L544 684Q545 646 523 639Z M524 658L524 684H528V664Z'],
['tools','Инструменты','M900 215L1043 216Q1034 235 1054 234L1060 216 1190 217 1204 415 907 413Z'],
['film','Проморолик','M912 462L1082 456Q1074 477 1096 474L1101 455 1210 452 1222 615Q1199 620 1221 634L1223 680 1007 686V658Q1005 630 976 630L919 631Z M921 646H974Q990 646 991 663V687L922 689Z'],
['receipt','Паспорт проекта','M1339 479H1495C1443 527 1455 675 1419 809L1256 794C1298 655 1284 536 1339 479Z'],
['compass','Создать свою открытку','M1082 801C1082 767 1199 766 1200 798C1204 837 1082 839 1082 801Z']
];
let busy=false,current;
function fit(){
 const w=rail.clientWidth,h=rail.clientHeight;
 const scale=w>=900&&h>=500?Math.min(w/1672,h/941):Math.min(h/941,Math.max(w/1672,Math.min(h/941,w/470)));
 world.style.width=1672*scale+'px';world.style.height=941*scale+'px';
 rail.scrollLeft=687*scale-w/2;$('pan-hint').hidden=rail.scrollWidth<=w+2;
}
fit();addEventListener('resize',fit);
for(const [id,label,d] of objects){
 const el=document.createElementNS(map.namespaceURI,'path');
 for(const [k,v] of Object.entries({id,d,tabindex:0,role:'button','aria-label':label}))el.setAttribute(k,v);
 map.append(el);
 el.onclick=()=>openRoom(id);
 el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();openRoom(id)}};
 el.onfocus=()=>{if(el.matches(':focus-visible'))el.scrollIntoView({inline:'center',block:'nearest'})};
 el.onpointermove=e=>{if(e.pointerType==='touch')return;tip.textContent=label;tip.hidden=false;tip.style.left=Math.max(120,Math.min(innerWidth-120,e.clientX))+'px';tip.style.top=e.clientY-14+'px'};
 el.onpointerleave=()=>tip.hidden=true;
}
async function change(fn,enter){
 if(busy)return;
 busy=true;tip.hidden=true;room.inert=stage.inert=true;
 const animate=!motion.matches;
 if(animate){
  prepareWash();cover.hidden=false;cover.disabled=true;document.body.classList.add('switching');
  await new Promise(resolve=>{
   const then=performance.now();
   function paint(t){
    const k=Math.min(1,Math.max(0,(t-then)/500));reveal(1-k);
    if(k===1)resolve();else requestAnimationFrame(paint)
   }
   requestAnimationFrame(paint)
  });
 }
 fn();
 if(animate && enter){
  const rise=main.animate([{transform:'translate3d(0,101%,0)'},{transform:'translate3d(0,0,0)'}],{duration:640,easing:'cubic-bezier(.19,.74,.24,1)'});
  const arrow=$('home').animate([{opacity:0},{opacity:1}],{duration:180,delay:460,fill:'backwards'});
  cover.hidden=true;document.body.classList.remove('switching');
  await Promise.all([rise.finished,arrow.finished]);
 }else if(animate){
  await new Promise(resolve=>{
   const then=performance.now();
   function open(t){let k=Math.min(1,Math.max(0,(t-then)/540));reveal(k);if(k===1)resolve();else requestAnimationFrame(open)}
   requestAnimationFrame(open)
  })
 }
 cover.hidden=true;document.body.classList.remove('switching');busy=false;
 room.inert=!enter;stage.inert=enter;
 if(enter){
  $('home').focus({preventScroll:true});
  if(!book.hidden)book.contentWindow.activateCard();
  if(current==='film')movie.play().catch(()=>{});
 }else $(current).focus({preventScroll:true})
}
import {notes,bindFigures} from './folio.mjs?v=25';
bindFigures(main);
const book=document.createElement('iframe'),movie=document.createElement('video');
room.inert=true;room.setAttribute('aria-hidden','true');
const master=new Image();master.src='master.webp';
const lighting=makeLighting(world,$('scene-light'),master);
const prepared=new Promise((resolve,reject)=>{
 addEventListener('message',e=>{
  if(e.source!==book.contentWindow||e.origin!==location.origin)return;
  if(e.data==='card-ready')resolve();
  if(e.data==='card-error')reject(Error('card'));
  if(e.data==='fire-return')back()
 });
 book.title='Открытка';book.src='write.html?v=25';main.append(book);
 book.onerror=reject
});
window.fireSound?.bindVideo(movie);movie.onplaying=()=>window.fireSound?.playing();movie.controls=true;movie.playsInline=true;movie.preload='auto';movie.hidden=true;
movie.src='../intro.mp4?v=12';movie.onended=back;main.append(movie);
const pages={};
for(const [id,body] of Object.entries(notes)){
 const a=document.createElement('article'),h=document.createElement('h2');
 h.textContent=id==='method'?'Методология CDAP':$(id).getAttribute('aria-label');a.className=id;a.tabIndex=0;a.innerHTML=body;a.prepend(h);a.hidden=true;pages[id]=a;main.append(a)
}
const filmReady=new Promise(resolve=>{
 if(movie.readyState>=2)return resolve();
 movie.addEventListener('loadeddata',resolve,{once:true});movie.addEventListener('error',resolve,{once:true});
 setTimeout(resolve,4500)
});
Promise.all([master.decode(),prepared,filmReady,document.fonts.ready,lighting.prepared]).then(()=>{
 loaded=true;
 if(!pending)return;
 if(skipping||motion.matches)finish();
 else{hint.textContent='Нажмите, чтобы пропустить';start=performance.now()-3130;frame=requestAnimationFrame(tick)}
}).catch(()=>{
 hint.textContent='Ошибка загрузки. Нажмите для повтора';hint.style.opacity='1';hint.hidden=false;
 cover.onclick=()=>location.reload()
});
function openRoom(id){
 if(!finished||busy||!room.hidden)return;
 current=id;window.fireSound?.open(id);
 if(id==='film')movie.currentTime=0;
 change(()=>{
  for(const item of main.children)item.hidden=true;
  if(id==='hero'||id==='compass'){
   book.hidden=false;book.contentWindow.prepareCard(id)
  }else if(id==='film')movie.hidden=false;
  else {pages[id].hidden=false;pages[id].scrollTop=0}
  $('question').hidden=book.hidden;lighting.setActive(false);room.hidden=false;room.removeAttribute('aria-hidden')
 },true)
}
function back(){
 if(room.hidden||busy)return;
 movie.pause();
 window.fireSound?.back();
 change(()=>{room.hidden=true;room.setAttribute('aria-hidden','true');lighting.setActive(true)},false)
}
$('home').onclick=back;
const rights=$('rights');
$('terms').onclick=()=>{tip.hidden=true;rights.showModal();rights.scrollTop=0};
rights.onkeydown=e=>e.stopPropagation();
rights.onclick=e=>{
 if(e.target!==rights)return;
 const r=rights.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)rights.close();
};
addEventListener('keydown',e=>{if(!finished||explanation.open)return;if(e.key==='Escape')back();if(room.hidden&&e.key==='g')document.body.classList.toggle('debug');if(room.hidden&&['ArrowRight','ArrowLeft'].includes(e.key))rail.scrollLeft+=e.key==='ArrowRight'?120:-120})
rail.addEventListener('scroll',()=>tip.hidden=true);

const explanation=$('reverse'),note=$('note');
let explaining=false;
async function showExplanation(open){
 if(explaining||busy||explanation.open===open)return;
 explaining=true;
 if(open){
  explanation.prepend(wash);
  note.style.visibility='hidden';
  explanation.showModal();
 }
 const duration=motion.matches?0:390;
 if(!open&&duration)await note.animate([{opacity:1},{opacity:0,transform:'translateY(18px)'}],{duration:145}).finished;
 note.style.visibility='hidden';
 prepareWash();
 if(duration)await new Promise(resolve=>{
  const start=performance.now();
  function paintDialog(now){
   const q=Math.min(1,Math.max(0,(now-start)/duration));
   reveal(open?1-q:q);
   if(q<1)requestAnimationFrame(paintDialog);else resolve()
  }
  paintDialog(start)
 });
 reveal(open?0:1);
 if(open){
  note.style.visibility='visible';
  if(duration)await note.animate([{opacity:0,transform:'translateY(44px)'},{opacity:1,transform:'translateY(0)'}],{duration:310,easing:'cubic-bezier(.19,.74,.24,1)'}).finished;
  $('understood').focus({preventScroll:true})
 }else{
  explanation.close();cover.append(wash);$('why').focus({preventScroll:true})
 }
 explaining=false
}
$('why').onclick=()=>showExplanation(true);
explanation.oncancel=e=>{e.preventDefault();showExplanation(false)};
explanation.onkeydown=e=>e.stopPropagation();
explanation.onclick=e=>{if(e.target===explanation||e.target===$('understood'))showExplanation(false)};
