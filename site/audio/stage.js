// FIRE-023. One mixer for the showcase and its same-origin editor.
(()=>{
 const root=new URL('.',document.currentScript.src);
 const gallery=!!document.querySelector('#intro-cover');
 const embedded=window!==parent&&document.currentScript.hasAttribute('data-editor');
 if(embedded){
  try{window.fireSound=parent.fireSound;window.fireSound?.bind(document)}catch{}
  return
 }
 const pref='fire-2027.sound';
 let on=true,waiting=false;
 try{on=localStorage.getItem(pref)!=='no'}catch{}
 let ctx,master,bed,wind,room,bank,movie,videoGain,loading,woodTimer,pauseTimer;
 let locationName=gallery?'intro':location.hash?'card':'film',writing=false;
 const tracks=[],voices=new Set();
 const rand=()=>.965+Math.random()*.07;
 const active=()=>on&&ctx&&ctx.state==='running'&&!document.hidden;
 function gain(dest,value=0){
  const g=ctx.createGain();g.gain.value=value;g.connect(dest);return g
 }
 function fade(g,v,seconds){
  if(!g)return;
  const p=g.gain,t=ctx.currentTime;
  if(p.cancelAndHoldAtTime)p.cancelAndHoldAtTime(t);
  else{const value=p.value;p.cancelScheduledValues(t);p.setValueAtTime(value,t)}
  p.linearRampToValueAtTime(v,t+seconds)
 }
 function pan(dest,x){
  if(!ctx.createStereoPanner)return dest;
  const p=ctx.createStereoPanner();p.pan.value=x;p.connect(dest);return p
 }
 // The four ambient layers share a short noise buffer. No animation loop.
 function atmosphere(){
  const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),data=b.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
  wind=gain(bed);room=gain(bed);
  for(const [dest,hz,x,level,rate] of [[room,155,-.1,.036,.12],[room,2250,-.72,.004,.63],[room,430,.65,.016,.19],[wind,320,.28,.042,.09]]){
   const f=ctx.createBiquadFilter(),s=ctx.createBufferSource();
   f.type='bandpass';f.frequency.value=hz;f.Q.value=1.5;
   s.buffer=b;s.loop=true;s.connect(f);f.connect(gain(pan(dest,x),level));
   const lfo=ctx.createOscillator();lfo.frequency.value=rate;
   lfo.connect(gain(f.frequency,hz*.32));lfo.start();s.start(0,Math.random()*3)
  }
 }
 function loadBank(){
  if(loading||bank)return;
  loading=true;
  fetch(new URL('touch.mp3',root)).then(r=>r.arrayBuffer()).then(x=>ctx.decodeAudioData(x))
   .then(b=>{
    bank=b;
    // Overlap the quiet ends of the shop recording for a click-free loop.
    const n=b.sampleRate*11,loop=ctx.createBuffer(1,n,b.sampleRate);
    const data=loop.getChannelData(0),source=b.getChannelData(0).subarray(31*b.sampleRate);
    data.set(source.subarray(0,n));
    for(let i=0;i<b.sampleRate;i++){
     const u=i/b.sampleRate;data[i]=u*data[i]+(1-u)*(source[n+i]||0)
    }
    const layer=ctx.createBufferSource();layer.buffer=loop;layer.loop=true;
    layer.connect(gain(room,.044));layer.start()
   }).catch(()=>{loading=false})
 }
 function init(){
  ctx=new (window.AudioContext||window.webkitAudioContext)();
  master=gain(ctx.destination);bed=gain(master,1);
  for(const name of ['shop','pass']){
   const el=new Audio();el.preload='none';el.loop=true;
   const volume=gain(bed);ctx.createMediaElementSource(el).connect(volume);
   tracks.push({el,volume,name})
  }
  atmosphere()
 }
 function bindVideo(el){
  movie=el;movie.muted=!on;
  // The gallery player owns its native audio, even when the site mixer is suspended.
  if(!gallery&&ctx&&!videoGain){
   videoGain=gain(master,locationName==='film'?1:0);
   ctx.createMediaElementSource(movie).connect(videoGain)
  }
 }
 function play(t){
  if(!t.el.src)t.el.src=new URL(t.name+'.mp3',root).href;
  if(t.el.paused)t.el.play().then(()=>{
   if(t===tracks[+(locationName==='card')]&&locationName!=='film'&&active())ready()
  }).catch(err=>{
   if(err.name==='NotAllowedError'&&locationName!=='film'&&t===tracks[+(locationName==='card')])blocked()
  })
 }
 function mix(){
  if(!ctx||!on)return;
  const film=locationName==='film',card=locationName==='card';
  fade(bed,film?0:1,film?.68:1.2);
  fade(videoGain,film?1:0,film?.35:.32);
  clearTimeout(pauseTimer);
  if(film){
   pauseTimer=setTimeout(()=>tracks.forEach(t=>t.el.pause()),720);
   return
  }
  const next=tracks[+card],old=tracks[+!card];
  play(next);
  const cross=()=>{
   if(!on||locationName==='film'||card!==(locationName==='card'))return;
   fade(next.volume,writing?.46:card?.68:.82,1.65);fade(old.volume,0,1.65);
   pauseTimer=setTimeout(()=>old.el.pause(),1800)
  };
  old.el.onplaying=null;
  if(next.el.readyState>=3)cross();
  else next.el.onplaying=()=>{next.el.onplaying=null;cross()};
  fade(room,card?.45:1,1.35);fade(wind,card?1:.18,1.6)
 }
 function creak(){
  clearTimeout(woodTimer);
  if(!on)return;
  woodTimer=setTimeout(()=>{
   if(locationName==='shop')sample(41.5,1.44,.06,.73,-.32);
   creak()
  },35000+45000*Math.random())
 }
 // The saved preference and the browser's actual playback state can differ.
 function blocked(){
  if(!on||document.hidden)return;
  waiting=true;label()
 }
 function ready(){
  if(!on||!active())return;
  waiting=false;label()
 }
 function start(){
  if(!window.AudioContext&&!window.webkitAudioContext){on=false;label();button.disabled=true;return}
  if(!on||document.hidden)return;
  if(!ctx)init();
  if(movie&&!gallery)bindVideo(movie);
  if(ctx.state!=='running')blocked();
  ctx.resume().then(()=>{
   if(locationName==='film'||!tracks[+(locationName==='card')].el.paused)ready()
  }).catch(blocked);loadBank();
  fade(master,1,1.45);mix();creak()
 }
 function label(){
  button.title=on&&!waiting?'Выключить звук':'Включить звук';
  button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(on&&!waiting));
  button.classList?.toggle('needs-tap',on&&waiting)
 }
 let stopTimer;
 function toggle(){
  if(gallery&&locationName==='film')return;
  clearTimeout(stopTimer);on=waiting||!on;waiting=false;
  try{localStorage.setItem(pref,on?'yes':'no')}catch{}
  label();
  if(on)start();
  else if(ctx){
   fade(master,0,.75);clearTimeout(woodTimer);
   stopTimer=setTimeout(()=>{tracks.forEach(t=>t.el.pause());if(movie&&!gallery)movie.muted=true;
    if(gallery||locationName!=='film')ctx.suspend().catch(()=>{})
   },800)
  }
 }
 // Offsets in the shared foley recording. Envelope every slice to prevent clicks.
 function sample(offset,len,level,rate=1,x=0,delay=0){
  if(!active()||!bank||voices.size>=8)return;
  const s=ctx.createBufferSource(),v=gain(pan(master,x));
  s.buffer=bank;s.playbackRate.value=rate;s.connect(v);
  const t=ctx.currentTime+delay,end=t+len/rate;
  v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(level,t+.009);
  v.gain.setValueAtTime(level,Math.max(t+.01,end-Math.min(.11,len*.24)));
  v.gain.linearRampToValueAtTime(0,end);
  voices.add(s);s.onended=()=>voices.delete(s);s.start(t,offset);s.stop(end)
 }
 function bell(rate,vol=.073,delay=0){
  if(!active()&&(!on||!ctx||ctx.state==='closed'))return;
  if(bank&&active()){sample(14.38,1.68,vol,rate*rand(),0,delay);return}
  // Immediate feedback while the first sample is downloading.
  for(const [ratio,strength] of [[1,1],[2.68,.13]]){
   const s=ctx.createOscillator(),v=gain(master),t=ctx.currentTime+delay;
   s.frequency.value=1470*rate*ratio;s.connect(v);v.gain.setValueAtTime(0,t);
   v.gain.linearRampToValueAtTime(vol*strength*.68,t+.009);v.gain.exponentialRampToValueAtTime(.0001,t+1.6);
   s.start(t);s.stop(t+1.65)
  }
 }
 function wash(reverse=false){sample(11.1,1.29,.052,reverse?1.36:1.12,reverse?-.15:.12)}
 function scene(name,edit=false){
  if(locationName===name&&writing===edit)return;
  locationName=name;writing=edit;
  if(gallery){
   button.hidden=name==='film';
   if(button.hidden&&movie)movie.muted=!on
  }
  mix()
 }
 function open(id){
  edge=false;
  last=+(id==="compass");
  switch(id){
   case 'hero':sample(1.74,.69,.17);sample(2.52,.56,.145,.86,0,.85);break;
   case 'method':sample(3.36,.96,.16,.82,-.3);break;
   case 'art':sample(7,.68,.14,.78,-.36);break;
   case 'tools':sample(19,.55,.11,1.26,.3);break;
   case 'receipt':sample(22,.67,.14,.84,.54);sample(3.44,.86,.11,1.35,.54,.22);break;
   case 'film':sample(25,1.1,.11,1.48,.28);break;
   case 'compass':sample(19,.35,.085,.78,.25);bell(.56,.09,.07);break
  }
  wash();scene(id==='film'?'film':id==='compass'?'card':'shop',id==='compass')
 }
 const tones={writeBtn:.76,view:.53,telegram:.89,create:.67};
 let penTime=0,hoverTime=0;
 function bind(doc){
  if(doc!==document)for(const type of ['pointerdown','keydown','touchend','click'])doc.addEventListener(type,unlock,true);
  doc.addEventListener('click',e=>{
   const b=e.target.closest('button,a');if(!b||b.disabled||b.id==='audio-switch')return;
   if(b.id==='author')sample(3.44,.84,.12,1.58,.47);
   else if(b.closest('figure'))sample(11.18,.85,.035,1.63);
   else if(tones[b.id]){
    bell(tones[b.id]);
    if(b.id==='view'||b.id==='create')bell(b.id==='view'?.71:.9,.075,.23);
    if(b.id==='view')sample(8.76,1,.052,1.45,.26)
   }
  },true);
  doc.addEventListener('input',e=>{
   if(!e.target.matches('textarea,input:not([type])')||!active()||ctx.currentTime<penTime)return;
   penTime=ctx.currentTime+.19;
   sample([6,7,7.94,8.77][Math.floor(Math.random()*4)],.36,.061,e.target.tagName==='INPUT'?1.32:rand(),.25)
  });
  doc.addEventListener('pointerover',e=>{
   if(e.pointerType!=='mouse'||!active()||ctx.currentTime<hoverTime)return;
   if(e.target.id==='hero')sample(3.53,.31,.043,1.17);
   else return;
   hoverTime=ctx.currentTime+2
  })
 }
 let last=0,time=0,stroke=0,edge=false;
 function page(p,edit,reset=false){
  const t=performance.now(),d=p-last,speed=Math.min(3,Math.abs(d)*1000/Math.max(10,t-time));
  if(!reset&&d&&active()){
   if(last===0||last===1)sample(1.85,.49,.105,d>0?1:.8);
   if(t>stroke&&p>0&&p<1){
    sample(d>0?3.43:3.86,.29,.038+.038*speed,.74+.21*speed,.34-.68*p);
    stroke=t+143
   }
   if(p===1||p===0)sample(p?1.77:2.53,.4,.146,p?.92:.78,p?-.32:.32)
  }
  time=t;last=p;
  if(locationName!=='film'&&locationName!=='intro'&&(p===1||p===0))scene(p?'card':'shop',edit)
 }
 function corner(v){
  if(!edge&&v>.2){edge=true;sample(3.49,.35,.058,1.32)}
  else if(edge&&v<.03){edge=false;sample(1.76,.21,.043,1.2)}
 }
 const button=document.createElement('button');button.id='audio-switch';button.type='button';
 button.innerHTML='<svg width="27" height="27" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 6a2 2 0 1 1 4 0M6 23Q9 20 9 14a7 8 0 0 1 14 0Q23 20 26 23ZM13.5 26Q16 30 18.5 26"/><path class="slash" d="M5 5L27 27"/><path class="ring" d="M4 15Q3 10 7 6M28 15Q29 10 25 6"/></svg>';
 document.body.append(button);label();button.onclick=e=>{e.stopPropagation();toggle()};
 // A modal makes the page inert. Keep the same switch inside the top layer.
 const syncModal=()=>{
  const host=document.querySelector('dialog[open]')||document.body;
  if(button.parentElement!==host)host.append(button)
 };
 new MutationObserver(syncModal).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']});
 let entered=false;
 function playing(){
  // Reduced motion may start playback before the transition fade has ended.
  if(!gallery||locationName!=='film'||!ctx)return;
  clearTimeout(pauseTimer);
  tracks.forEach(t=>t.el.pause());
  fade(bed,0,0)
 }
 window.fireSound={blocked,bind,bindVideo,scene,page,corner,open,wash,playing,
  back(){
   if(on&&ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});
   wash(true);scene('shop')
  },
  title(){scene('intro')},
  arrived(){
   scene('shop');last=0;
   if(gallery&&!entered){entered=true;bell(.71,.082)}
  }
 };
 bind(document);
 const video=document.querySelector('#intro video');if(video)bindVideo(video);
 function unlock(e){
  if(!on||button.contains(e.target)||(gallery&&locationName==='film'))return;
  if(waiting||!ctx||ctx.state!=='running'){
   start();
   if(!gallery&&locationName==='film'&&movie?.paused&&movie.src)movie.play().catch(blocked)
  }
  else if(locationName!=='film')play(tracks[+(locationName==='card')])
 }
 for(const type of ['pointerdown','keydown','touchend','click'])document.addEventListener(type,unlock,true);
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){tracks.forEach(t=>t.el.pause());if(movie&&!movie.paused)movie.pause();ctx?.suspend().catch(()=>{})}
  else if(on&&ctx&&!(gallery&&locationName==='film'))start()
 });
 if(on)start()
})();
