import {makeCanvasAtmosphere} from '../showcase/lighting.mjs?v=25';

// Reuse the shop's transparent light pass above the moving sheet.
// Anchor metal highlights in its 1672 × 941 coordinate system.
const desk=document.getElementById('desk'),counter=document.getElementById('counter');
const layer=document.createElement('div');
layer.id='desk-light';
layer.setAttribute('aria-hidden','true');
desk.append(layer);
const light=makeCanvasAtmosphere(layer,{
 lampX:52,lampY:60,
 glints:[[78,333,38],[157,225,43],[1480,678,27],[1466,750,18],[1422,56,42]]
});
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const frame=window.frameElement,room=frame?.closest('#room'),intro=document.getElementById('intro');
let handle=0,last=0,time=0;
function tick(now){
 if(!last||now-last>=40){
  if(last)time+=Math.min(.1,(now-last)/1000);
  last=now;
  light.paint(time,!motion.matches);
 }
 handle=motion.matches?0:requestAnimationFrame(tick);
}
function sync(){
 cancelAnimationFrame(handle);
 last=0;
 if(!light||document.hidden||counter.hidden||desk.classList.contains('flat')||
    frame?.hidden||room?.hidden||(!room&&intro&&!intro.hidden))return;
 tick(performance.now());
}
const observer=new MutationObserver(sync);
for(const node of [counter,frame,room,intro,desk]){
 if(node)observer.observe(node,{attributes:true,attributeFilter:node===desk?['class']:['hidden']});
}
new ResizeObserver(sync).observe(layer);
document.addEventListener('visibilitychange',sync);
motion.addEventListener('change',sync);
sync();
