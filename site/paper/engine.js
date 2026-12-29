const sheet=$('#sheet'),gc=sheet.getContext('2d');
let grip=0,velocity=0,direction=1;
const clamp=n=>Math.min(1,Math.max(0,n));
// Integrate the tangent of an inextensible sheet from crease to free edge.
// Perspective varies with depth. The outer edge follows the pointer first.
function render(g,W,H,w,t,amount=1,hand=0,dir=1,speed=0){
 const h=w*1811/1280,hinge=Math.round(W/2-w*(1-t)/2),top=Math.round((H-h)/2);
 g.save();g.translate(hinge+w*camX,top+w*camY);
 if(t===0){g.drawImage(front,0,0,w,h);g.restore();return}
 if(t===1)g.drawImage(inside,-w,0,2*w,h);
 else g.drawImage(inside,inside.width/2,0,inside.width/2,inside.height,0,0,w,h);
 if(amount>0){g.save();g.beginPath();g.rect(0,0,w,h*amount);g.clip();g.drawImage(ink,0,0,w,h);g.restore()}
 if(t===1){g.restore();return}
 const liftFactor=Math.sin(t*Math.PI);
 const reach=w*Math.max(.05,Math.cos(t*Math.PI)+.27*liftFactor);
 const shade=g.createLinearGradient(0,0,reach,0);
 shade.addColorStop(0,'rgba(35,12,6,'+.32*liftFactor+')');shade.addColorStop(1,'rgba(35,12,6,0)');
 g.fillStyle=shade;g.fillRect(0,0,reach,h);
 const n=240,theta=t*Math.PI,lift=Math.sin(theta),bend=dir*lift*(.41+.08*Math.min(2,Math.abs(speed)));
 let X=0,Z=0,prev=0,prevTop=0,prevBottom=h;
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,angle=theta+bend*(2*u-1),d=w/n;
  X+=d*Math.cos(angle); Z+=d*Math.sin(angle);
  const scale=1/(1-Z/(w*8)),x=X*scale,twist=hand*lift*u*u*h*.039;
  const y0=h*(1-scale)/2+twist,y1=h*(1+scale)/2+twist;
  const dx=x-prev,face=dx>0,sw=(face?front.width:inside.width/2)/n;
  if(Math.abs(dx)>.01){
   let left=Math.min(x,prev),len=Math.abs(dx),over=Math.min(.85,len*.6);
   let slope=((y0+y1)-(prevTop+prevBottom))/(2*dx);
   let y=face?prevTop:y0;
   g.save();g.transform(1,slope,0,1,left,y);
   g.drawImage(face?front:inside,sw*(face?i:n-1-i),0,sw,face?front.height:inside.height,0,0,len+over,(y1-y0+prevBottom-prevTop)/2);
   const shine=lift*(.31*Math.exp(-Math.pow((u-t*1.95+.5)*7,2))+.17*Math.cos(angle*2.3)-.04+.13*Math.exp(-Math.pow((u-.68)/.19,2)));
   g.fillStyle=shine>0?'rgba(255,228,171,'+shine+')':'rgba(33,13,7,'+(-shine)+')';
   g.fillRect(0,0,len,(y1-y0+prevBottom-prevTop)/2);
   g.restore()
  }
  prev=x;prevTop=y0;prevBottom=y1
 }
 g.restore()
}
const lightX=.28,lightY=.27;
// The same normalized arc profiles are shared by all viewport sizes.
const cols=56,rows=36,steps=160,profiles=new Array(2*(steps+1));
let warm=0,gpu=null,inkChanged=true,hover=0,goal=0,corner=1,hoverFrame=0;
function arc(k,dir){
 const id=k+(dir<0?steps+1:0);
 if(profiles[id])return profiles[id];
 const out=new Float32Array((cols+1)*3),a=Math.PI*k/steps,b=dir*Math.sin(a)*.54;
 let x=0,z=0;
 for(let i=0;i<=cols;i++){
  const angle=a+b*(2*i/cols-1);
  if(i){x+=Math.cos(angle-b/cols)/cols;z+=Math.sin(angle-b/cols)/cols}
  out[3*i]=x;out[3*i+1]=z;out[3*i+2]=Math.cos(angle)
 }
 return profiles[id]=out
}
function prepare(){
 let end=Math.min(profiles.length,warm+40);
 while(warm<end){arc(warm%(steps+1),warm>steps?-1:1);warm++}
 if(warm<profiles.length)later(prepare)
}
const later=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:120}):setTimeout(f,17);
later(prepare);
// Sample the existing curled mesh. No pixel reads, extra passes or blur.
function shadowOutline(points,fixed,open){
 const border=[];
 function sample(i,j){
  const n=7*(j*(cols+1)+i),lift=points[n+6];
  // Light falls from the upper left. On the closed card the bottom
  // sheet still touches the desk, so keep its thin contact shadow.
  const x=open?points[n]+lift*8:fixed[n]-lift*2;
  const y=open?points[n+1]+lift*10:fixed[n+1]-lift*5;
  border.push(x.toFixed(1)+'px '+y.toFixed(1)+'px')
 }
 // Only the outer 32% of a row and 23% of a column can curl.
 for(let i=0;i<cols;i+=i<cols*.64?8:4)sample(i,0);
 for(let j=0;j<rows;j+=2)if(j<=rows*.25||j>=rows*.75)sample(cols,j);
 for(let i=cols;i>=0;i-=i>cols*.64?4:8)sample(i,rows);
 return 'polygon('+border.join(',')+')'
}
function makePaper(){
 if(counter.hidden)return;
 const panel=$('#paper'),gl=panel.getContext('webgl',{alpha:true,preserveDrawingBuffer:reduce,antialias:devicePixelRatio<1.5 && (navigator.hardwareConcurrency||4)>4,depth:true});
 if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<Math.max(2048,inside.width,front.height))return;
 const program=gl.createProgram();
 function shader(kind,source){
  let obj=gl.createShader(kind);gl.shaderSource(obj,source);gl.compileShader(obj);
  if(!gl.getShaderParameter(obj,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(obj));
  gl.attachShader(program,obj)
 }
 shader(gl.VERTEX_SHADER,`attribute vec3 pt;attribute vec2 uv,fold;
 uniform vec2 scale,origin;uniform float base;
 varying vec2 st;varying float normal,depth,edge;
 void main(){
 st=uv;normal=fold.x;depth=pt.z;edge=fold.y;
 gl_Position=vec4(origin+pt.xy*scale,-.72*pt.z+base*.02,1.);
 }`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;
 uniform sampler2D cover,inner,writing,fibre;
 uniform float base,turn,showInk,curl,tip;
 varying vec2 st;varying float normal,depth,edge;
 void main(){
 bool right=base>.5;
 bool reverse=!right && gl_FrontFacing;
 vec2 coord=vec2((right?1.+st.x:1.-st.x)*.5,st.y);
 vec2 mm=vec2(st.x,st.y*1.415);
 vec3 noise=texture2D(fibre,mm*3.6).rgb-.5;
 float cut= min(1.-st.x,min(st.y,1.-st.y)*1.415);
 if(cut<.009){
 float rag=.00155+.00135*noise.r+.0016*(texture2D(fibre,mm*.22).g-.5)+.0006*sin(118.*(mm.x+mm.y));
 if(cut<rag)discard;
 }
 vec3 rgb=right||reverse?texture2D(inner,coord).rgb:texture2D(cover,st).rgb;
 if(right && showInk>.5){vec4 pen=texture2D(writing,st);rgb=mix(rgb,pen.rgb,pen.a);}
 float lift=sin(3.14159265*turn);
 if(right){
 float shade=.33*lift*exp(-st.x/(.12+.5*(1.-turn)));
 float proximity=length(vec2(1.-st.x,(st.y-tip)*1.415));
 rgb*=1.-shade-.46*curl*exp(-9.*proximity);
 }else{
 float tilt=1.-abs(normal);
 float sweep=st.x+.29*st.y-(turn*1.95-.35);
 float streak=exp(-sweep*sweep*82.)*.23+exp(-sweep*sweep*13.)*.135;
 rgb+=vec3(1.,.86,.57)*lift*streak*(.7+.3*depth);
 rgb*=1.-.30*tilt-.12*edge;
 rgb+=vec3(1.,.83,.6)*(.095*lift*exp(-22.*pow(abs(normal-.58),2.))+.18*edge);
 }
 rgb+=vec3(.048*noise.r+.027*noise.g+.015*(texture2D(fibre,mm*.79).b-.5));
 // Gentle low frequency shading, including a narrow crease on each leaf.
 float warm=(right?.018:.12)*(1.-smoothstep(0.,1.,st.y));
 rgb*=vec3(1.015,.978,.943)*(1.-.105*exp(-st.x*72.));
 rgb+=vec3(1.,.57,.18)*warm*st.x*(1.-rgb*.65);
 gl_FragColor=vec4(rgb,1.);
 }`);
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const loc={};function uniform(k){return loc[k]||(loc[k]=gl.getUniformLocation(program,k))}
 const set=(k,n)=>gl.uniform1f(uniform(k),n);
 const count=(cols+1)*(rows+1), points=new Float32Array(count*7),fixed=new Float32Array(points.length),ix=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const n=j*(cols+1)+i,k=n*7;
  fixed[k+3]=points[k+3]=i/cols;fixed[k+4]=points[k+4]=j/rows;
  Plane.project(i/cols,j/rows,0,fixed,k);fixed[k+5]=1;
  if(i<cols&&j<rows)ix.push(n,n+1,n+cols+1,n+1,n+cols+2,n+cols+1)
 }
 const indices=new Uint16Array(ix);
 surfaces={points,fixed,indices};
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix.concat(ix.map(i=>i+count))),gl.STATIC_DRAW);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,points.byteLength*2,gl.DYNAMIC_DRAW);
 gl.bufferSubData(gl.ARRAY_BUFFER,points.byteLength,fixed);
 for(const [name,count,offset] of [['pt',3,0],['uv',2,12],['fold',2,20]]){
  const k=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(k);gl.vertexAttribPointer(k,count,gl.FLOAT,false,28,offset)
 }
 let seed=8231;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)>>>24);
 let tex=new Uint8Array(256*256*4);
 for(let n=0;n<tex.length;n+=4){tex[n]=rnd();tex[n+1]=rnd();tex[n+2]=rnd();tex[n+3]=255}
 for(let i=0;i<850;i++){
  let x=rnd(),y=rnd(),angle=rnd()*.024,tone=rnd();
  for(let j=0;j<6;j++)tex[4*(((y+Math.round(j*Math.sin(angle)))&255)*256+((x+Math.round(j*Math.cos(angle)))&255))+1]=tone
 }
 for(let [i,k] of ['cover','inner','writing','fibre'].entries()){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.uniform1i(uniform(k),i);
  for(let param of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,param,i===3?gl.REPEAT:gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  if(i===3)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,256,0,gl.RGBA,gl.UNSIGNED_BYTE,tex);
  else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,[front,inside,ink][i])
 }
 let shadowKey;
 inkChanged=false;gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
 gpu=(W,H,w,t,amount,hand,dir)=>{
  if(panel.width!==W||panel.height!==H){panel.width=W;panel.height=H;gl.viewport(0,0,W,H)}
  if(inkChanged&&amount){gl.activeTexture(gl.TEXTURE2);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,ink);inkChanged=false}
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  const phase=Math.sin(t*Math.PI),lift=hover*Math.max(0,1-phase*3);
  for(let j=0;j<=rows;j++){
   const v=j/rows,s=steps*clamp(t+phase*hand*(v-.5)*.18),lo=Math.floor(s),f=s-lo;
   const a=arc(lo,dir),b=arc(Math.min(steps,lo+1),dir);
   let n=j*(cols+1)*7;
   for(let k=0;k<a.length;k+=3,n+=7){
    const u=points[n+3],d=Math.max(0,1-(1-u+1.415*Math.abs(v-corner))/.32),q=lift*d*d;
    const x=a[k]+f*(b[k]-a[k])-(t<.5?1:-1)*.05*q;
    const z=a[k+1]+f*(b[k+1]-a[k+1])+.073*q;
    Plane.project(x,v+hand*.0177*z*u+(.5-corner)*.067*q,z,points,n);
    points[n+2]=z;points[n+5]=a[k+2]+f*(b[k+2]-a[k+2]);points[n+6]=q;
   }
  }
  // The page turn already projects the shadow via --reach. Only the
  // resting corners need a new silhouette while hovering or relaxing.
  const key=(t===0||t===1)?[t,corner,Math.ceil(lift*96),hand].join('/'):null;
  if(key!==shadowKey){
   shadowKey=key;
   if(t===1)desk.style.setProperty('--left-edge',shadowOutline(points,fixed,true));
   else desk.style.removeProperty('--left-edge');
   if(t===0&&lift)desk.style.setProperty('--right-edge',shadowOutline(points,fixed,false));
   else desk.style.removeProperty('--right-edge')
  }
  gl.bufferSubData(gl.ARRAY_BUFFER,0,points);
  gl.uniform2f(uniform('origin'),2*view.left/innerWidth-1,1-2*view.top/innerHeight);
  gl.uniform2f(uniform('scale'),2*view.scale/innerWidth,-2*view.scale/innerHeight);
  set('turn',t);set('tip',corner);set('curl',hover*Math.max(0,1-phase*3));set('showInk',amount);
  if(t!==0||hover){set('base',1);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,indices.byteLength)}
  set('base',0);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
 };
 panel.hidden=false;sheet.hidden=true
}
function approach(v){
 window.fireSound?.corner(v);
 goal=v;
 if(hoverFrame)return;
 function advance(){
  hover+=(goal-hover)*.27;
  if(Math.abs(goal-hover)<.004){hover=goal;hoverFrame=0}else hoverFrame=requestAnimationFrame(advance);
  scene()
 }
 if(goal!==hover)hoverFrame=requestAnimationFrame(advance)
}
desk.addEventListener('pointermove',e=>{
 if(editing||!gpu||reduce||drag||!intro.hidden||p!==target||e.pointerType==='touch')return;
 const w=view.scale*650;
 const dy=e.clientY-view.top-view.scale*560;
 const [x,y]=Plane.project(p?-1:1,dy>0?1:0);
 const dist=Math.hypot(view.left+x*view.scale-e.clientX,view.top+y*view.scale-e.clientY);
 const strength=clamp(1-dist/Math.min(195,w*.46));
 if(strength>0)corner=dy>0?1:0;
 approach(strength*strength*(3-2*strength))
});
desk.addEventListener('pointerleave',()=>approach(0));

function available(h){return Math.max(80,h-2*Math.max(76,h*.08))}
function leaveEditor(){
 if(!editing)return;
 document.activeElement.blur();editing=false;preview=false;cancelAnimationFrame(anim);validate();paint();keyboard()
}

// An embedded viewport can stay full height while the phone keyboard overlays it.
const screenPort=(()=>{try{return parent.visualViewport||window.visualViewport}catch{return window.visualViewport}})();
let sawKeyboard=false;
let focusLevel=0,camX=0,camY=0,focusFrame=0,focusGoal=false;
function moveCamera(){
 const keyboardShown=screenPort&&screenPort.height<innerHeight-60;
 if(!editing)sawKeyboard=false;
 else if(keyboardShown)sawKeyboard=true;
 const goal=editing&&(!sawKeyboard||keyboardShown)?1:0;
 if(goal===focusGoal)return;
 focusGoal=goal;cancelAnimationFrame(focusFrame);
 const from=focusLevel,start=performance.now();
 function tick(now){
  const f=reduce?1:clamp((now-start)/(goal?570:440));
  focusLevel=from+(goal-from)*f*f*(3-2*f);
  scene();
  if(f<1)focusFrame=requestAnimationFrame(tick)
 }
 focusFrame=requestAnimationFrame(tick)
}
let sheetWidth=-1,primed=false;
let view,surfaces,lastView='';
function pick(e){
 if(!ready||!view)return null;
 if(!gpu){
  const w=sheetWidth,x=e.clientX-innerWidth/2-w*camX+w*(1-p)/2;
  const v=(e.clientY-innerHeight/2-w*camY)/(1.415*w)+.5;
  return v>=0&&v<=1&&x>=-w*p&&x<=w?{left:x<0,v,span:w}:null
 }
 const {points,fixed,indices}=surfaces,x=(e.clientX-view.left)/view.scale,y=(e.clientY-view.top)/view.scale;
 const leaf=Plane.hit(points,indices,x,y);
 const hit=leaf||Plane.hit(fixed,indices,x,y);
 return hit&&{...hit,left:!!leaf&&p>.5,span:Math.min(innerWidth*.7,view.scale*785)}
}
const panel20=$('#paper');
panel20.addEventListener('webglcontextlost',e=>{
 e.preventDefault();gpu=surfaces=null;for(const node of [msg,nick])node.removeAttribute("style");panel20.hidden=true;sheet.hidden=false;scene()
});
panel20.addEventListener('webglcontextrestored',()=>{
 try{if(!counter.hidden)makePaper()}catch(err){console.warn(err)}scene()
});
// Some WebKit compositors display the penultimate WebGL frame when an
// animation or input burst stops. Resubmit only once when updates settle.
let settleFrame=0;
function scene(settled=false){
 if(!ready||!innerWidth||!innerHeight)return;
 const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio,2,2800/w,2400/h);
 const W=Math.round(w*r),H=Math.round(h*r);
 const vv=screenPort,keyboardUp=editing&&vv&&vv.height<h-60;
 const narrow=w<760||w/h<1.14||keyboardUp;
 const vh=keyboardUp?vv.height:h,top=keyboardUp?vv.offsetTop:0;
 const k=narrow?focusLevel*p*p:0;
 const normal=Plane.layout(w,h),focus=Plane.layout(w,vh,true,top);
 const mix=(a,b)=>a+(b-a)*k;
 view={scale:mix(normal.scale,focus.scale),left:mix(normal.left,focus.left),top:mix(normal.top,focus.top)};
 const at=(x,y)=>[view.left+x*view.scale,view.top+y*view.scale];
 const a=Math.min(w*.94,available(h)*.707),b=Math.min(w*.475,available(h)*.707);
 let width=gpu?view.scale*650:mix(a+(b-a)*p,Math.min(w*.94,vh*.66));
 camX=-.51*k;camY=k*(top+vh*.47-h*.5)/width;
 const css=document.body.style;
 if(width!==sheetWidth){sheetWidth=width;css.setProperty('--sheet',width+'px')}
 const key=[w,h,gpu?0:width,!!gpu,view.scale,view.left,view.top].join('/');
 if(lastView!==key){
  lastView=key;
  desk.classList.toggle("matte",view.scale*1080<h-1||view.top+1080*view.scale<h-1);desk.classList.toggle("wide",view.scale*1920<w-1);
  desk.classList.toggle('flat',!gpu);document.body.classList.toggle('projected',!!gpu);
  css.setProperty('--scene-x',view.left+'px');css.setProperty('--scene-y',view.top+'px');
  css.setProperty('--scene-scale',view.scale);
  Object.assign(counter.style,{width:1920*view.scale+'px',height:1080*view.scale+'px',left:view.left+'px',top:view.top+'px'});
  const [x,y]=gpu?at(1540,812):[w*.5+width*.43,h*.5+width*.46];
  Object.assign($('#cue').style,{left:x+'px',top:y+'px'})
 }
 if(editing){
  const [tx,ty]=gpu?at(...Plane.project(.512,.415)):[w*.5+width*(.51+camX),h*.5+width*(camY-.12)];
  const [sx,sy]=gpu?at(...Plane.project(.512,.63)):[tx,h*.5+width*(camY+.19)];
  css.setProperty('--text-y',ty+'px');css.setProperty('--sign-y',sy+'px');
  css.setProperty('--pen-width',width+'px');css.setProperty('--pen-x',tx+'px');
  css.setProperty('--pen-opacity','1');nick.style.left=sx+'px';fitText()
 }
 const amount=(editing&&!quiet?gpu:msg.value||nick.value)?1:0;
 if(gpu){
  // The table shadow is a pair of cached, clipped silhouettes. Its
  // projection contracts toward the spine as the cover lifts.
  const left=Math.max(0,-Math.cos(p*Math.PI)),z=Math.sin(p*Math.PI);
  desk.style.setProperty('--reach',left);
  desk.style.setProperty('--density',left*(1-.58*z));
 }
 if(gpu){
  if(!primed){primed=true;gpu(W,H,width,.61,1,.48,1)}
  gpu(W,H,width,p,amount,grip,direction);
  if(settled!==true){
   clearTimeout(settleFrame);
   settleFrame=setTimeout(()=>{if(gpu&&!document.hidden)scene(true)},65)
  }
 }else{
  if(sheet.width!==W||sheet.height!==H){sheet.width=W;sheet.height=H}
  gc.clearRect(0,0,W,H);render(gc,W,H,Math.round(width*r),p,amount,grip,direction,velocity)
 }
}
// Keep native IME, selection and caret. Visible ink comes exclusively from the
// page texture. The native hit region follows the local tangents at its centre.
function positionFields(){
 function field(node,row,font,width,height,invalid){
  const u=655/1280,v=row/1811;
  const [x,y]=Plane.project(u,v),[x1,y1]=Plane.project(u+.01,v),[x2,y2]=Plane.project(u,v+.01);
  // Use a real six-component CSS matrix. Bound native boxes even before
  // transforms, keeping the font at least 16px for iOS focus.
  const unit=Math.max(16/font,view.scale*.48);
  const a=view.scale/(12.8*unit),b=view.scale/(18.11*unit);
  const pad=Math.max(0,Math.min(48,(40/(b*(y2-y)*unit)-height)/2));
  node.classList.toggle('invalid',invalid);
  Object.assign(node.style,{left:view.left+x*view.scale+'px',top:view.top+y*view.scale+'px',
   width:width*unit+'px',height:(height+2*pad)*unit+'px',fontSize:font*unit+'px',paddingBlock:pad*unit+'px',
   transform:'translate(-50%,-50%) matrix('+[(x1-x)*a,(y1-y)*a,(x2-x)*b,(y2-y)*b,0,0].join(',')+')'})
 }
 const f=Math.max(54,size);
 field(msg,780-f*.29,f,1090,Math.max(f*1.12+3,Math.min(660,lines.length*f*1.12+4)),size<54);
 field(nick,1144,52,1010,104,!nickOK(nick.value)||size<54)
}
