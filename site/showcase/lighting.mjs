// FIRE-012 — dynamic grade in the coordinate space of the approved master.
// The SVG is still responsible for every hit test and stays above this canvas.
export const vertexSource = `attribute vec2 position;
varying vec2 uv;
void main(){
  uv=vec2(position.x*.5+.5,.5-position.y*.5);
  gl_Position=vec4(position,0.,1.);
}`;
export const fragmentSource = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D master;
uniform float time;
uniform float animate;
float bell(float v){return exp(-v*v);}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
// Subpixel motes, carried gently along the diagonal light cone.
// Independent cell phases keep the dust from looking like a repeating loop.
float dust(vec2 p,vec2 cells,vec2 movement,float seed,float scale){
  vec2 g=p*cells+movement;
  vec2 id=floor(g),f=fract(g);
  vec2 pos=.23+.54*vec2(hash(id+seed),hash(id+seed+17.));
  pos+=.045*vec2(sin(time*.28+hash(id+9.)*6.283),cos(time*.21+hash(id+2.)*6.283));
  float r=length(f-pos);
  float radius=mix(.014,.039,hash(id+35.))*scale;
  float core=1.-smoothstep(radius*.15,radius,r);
  float halo=1.-smoothstep(radius*.55,radius*2.7,r);
  float life=.56+.44*sin(time*.53+hash(id+88.)*6.283);
  return (core*.72+halo*.17)*life*smoothstep(.57,.93,hash(id+seed+29.));
}
void main(){
  vec3 src=texture2D(master,uv).rgb;
  float y=uv.y,x=uv.x;
  // Window at upper right: rays propagate down and left, feathering with depth.
  float drift=.018*sin(time*.17);
  float r1=bell((x+.78*y-.895+drift)/(.036+.055*y));
  float r2=bell((x+.83*y-1.056-drift)/(.061+.062*y));
  float r3=bell((x+.73*y-1.191+drift*.58)/(.042+.037*y));
  float fade=(1.-smoothstep(.55,1.06,y))*smoothstep(.15,.58,x+.28*y);
  float cloud=.87+.24*sin(time*.21+y*3.2+x*2.8);
  float r4=bell((x+.84*y-1.002+drift*.7)/(.014+.028*y));
  float shaft=(r1*.66+r2*.91+r3*.37+r4*.23)*fade*cloud;
  // Soft wrap from the winter window, not a moving spotlight.
  float windowGlow=bell((x-.87)/.29)*bell((y-.10)/.58);
  float luma=dot(src,vec3(.2126,.7152,.0722));
  vec3 grade=src*(1.+.09*shaft+.03*windowGlow);
  grade+=vec3(.215,.274,.325)*shaft*(.82-.48*luma);
  // Warm brass and other existing bright edges catch a restrained reflection.
  float brass=smoothstep(.025,.15,src.r-src.b)*smoothstep(.44,.86,luma);
  float flash=.30+.70*pow(.5+.5*sin(time*.25+x*9.8-y*4.8),4.);
  grade+=vec3(.18,.13,.066)*brass*shaft*flash;
  float edge=smoothstep(.34,.81,length((uv-.5)*vec2(1.25,.86)));
  float lamp=bell((x-.045)/.13)*bell((y-.13)/.22);
  float flame=.51+.22*sin(time*2.1)+.15*sin(time*3.53+.7)+.07*sin(time*6.31);
  float glow=bell((x-.029)/.19)*bell((y-.117)/.32);
  grade*=1.-.24*edge+.28*glow*(flame-.4);
  grade+=vec3(1.,.49,.115)*flame*(glow*.18+lamp*.19);
  // Motes brighten only where the shaft lights them. No foreground rectangles.
  float motes=dust(uv,vec2(27.,15.),vec2(time*.090,-time*.049),11.,1.);
  float fine=dust(uv,vec2(42.,24.),vec2(time*.056,-time*.032),71.,.78);
  float lightMask=smoothstep(.085,.62,shaft);
  grade+=vec3(1.,.93,.77)*(motes*.66+fine*.34)*lightMask*animate;
  gl_FragColor=vec4(clamp(grade,0.,1.),1.);
}`;

// Canvas2D fallback: keep the original SVG image full resolution and paint
// only the low-resolution atmosphere above it. Also used after context loss.
export function makeCanvasAtmosphere(world,{glints=[[1049,193,40],[1091,432,34],[1576,294,46],[1152,785,28],[880,643,38]],lampX=49,lampY=110}={}){
  const layer=document.createElement('canvas');
  layer.id='scene-air';layer.setAttribute('aria-hidden','true');world.append(layer);
  const g=layer.getContext('2d',{alpha:true});
  if(!g){layer.remove();return null;}
  let seed=2027;
  const random=()=>{seed=Math.imul(seed,1664525)+1013904223>>>0;return seed/4294967296;};
  const motes=Array.from({length:66},()=>({
    phase:random(),ray:random(),offset:(random()-.5)*105,speed:.008+random()*.018,
    size:.75+random()*1.5,phase2:random()*Math.PI*2,alpha:.18+random()*.44
  }));
  const W=1672,H=941;
  const beams=[[1480,-130,-.96,.86,88,.105],[1650,-100,-.97,.90,136,.15],[1810,-55,-.91,.95,92,.082],[1585,-90,-.93,.97,38,.05]];
  function paint(t,animate){
    const box=world.getBoundingClientRect(),r=Math.min(devicePixelRatio||1,1,1280/Math.max(1,box.width),720/Math.max(1,box.height));
    const w=Math.max(1,Math.round(box.width*r)),h=Math.max(1,Math.round(box.height*r));
    if(layer.width!==w||layer.height!==h){layer.width=w;layer.height=h;}
    g.setTransform(w/W,0,0,h/H,0,0);g.clearRect(0,0,W,H);
    g.globalCompositeOperation='source-over';
    for(let i=0;i<beams.length;i++){
      const [x,y,dx,dy,width,alpha]=beams[i],drift=Math.sin(t*.17+i*.8)*12;
      const cloud=.98+.27*Math.sin(t*.24+i*1.4);
      const [X,Y]=[x+drift,y],angle=Math.atan2(dy,dx),length=1550;
      g.save();g.translate(X,Y);g.rotate(angle);
      const gr=g.createLinearGradient(0,-width,0,width);
      gr.addColorStop(0,'rgba(173,204,226,0)');gr.addColorStop(.23,`rgba(173,204,226,${alpha*.72*cloud})`);gr.addColorStop(.5,`rgba(189,213,230,${alpha*1.55*cloud})`);gr.addColorStop(.77,`rgba(173,204,226,${alpha*.72*cloud})`);gr.addColorStop(1,'rgba(173,204,226,0)');
      g.fillStyle=gr;g.beginPath();g.moveTo(0,-width*.62);g.lineTo(length,-width);g.lineTo(length,width);g.lineTo(0,width*.62);g.closePath();g.fill();g.restore();
    }
    // The shafts fade naturally through the room, before reaching the table.
    g.globalCompositeOperation='destination-in';
    const fade=g.createLinearGradient(0,0,0,H);
    fade.addColorStop(0,'#000');fade.addColorStop(.42,'#000');fade.addColorStop(.69,'#0008');fade.addColorStop(.94,'#0000');
    g.fillStyle=fade;g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over';
    for(let i=0;i<glints.length;i++){
      const [x,y,r]=glints[i],pulse=.02+.07*Math.pow(.5+.5*Math.sin(t*.47+i*1.9),3);
      const bloom=g.createRadialGradient(x,y,0,x,y,r);bloom.addColorStop(0,`rgba(255,220,154,${pulse})`);bloom.addColorStop(1,'rgba(255,220,154,0)');g.fillStyle=bloom;g.fillRect(x-r,y-r,r*2,r*2);
    }
    const flame=.51+.22*Math.sin(t*2.1)+.15*Math.sin(t*3.53+.7)+.07*Math.sin(t*6.31);
    const lamp=g.createRadialGradient(lampX,lampY,1,lampX,lampY,365);
    lamp.addColorStop(0,`rgba(255,167,64,${flame*.6})`);lamp.addColorStop(.32,`rgba(255,125,28,${flame*.31})`);lamp.addColorStop(1,'#ff710000');
    g.fillStyle=lamp;g.fillRect(0,0,416,480);
    if(animate)for(const m of motes){
      const z=(m.phase+t*m.speed)%1,y=70+z*620,x=1510+m.ray*160-y*1.13+m.offset+10*Math.sin(t*.27+m.phase2);
      const life=Math.sin(z*Math.PI)*(.55+.45*Math.sin(t*.71+m.phase2));
      g.fillStyle=`rgba(255,238,203,${Math.max(0,life*m.alpha*.25)})`;
      g.beginPath();g.arc(x,y,m.size*2.45,0,Math.PI*2);g.fill();
      g.fillStyle=`rgba(255,244,219,${Math.max(0,life*m.alpha)})`;
      g.beginPath();g.arc(x,y,m.size,0,Math.PI*2);g.fill();
    }
    world.classList.add('canvas-lit');
  }
  return {paint};
}

export function makeLighting(world,canvas,image){
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let active=true,frame=0,gl=null,program,tex,timeUniform,animateUniform,ready=false,last=0,clock=0,mode="none",atmosphere=null;
  const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
  const fail=()=>{stop();world.classList.remove('lit');atmosphere ||= makeCanvasAtmosphere(world);mode=atmosphere?'canvas':'none';ready=!!atmosphere;resume();};
  function shader(kind,source){
    const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  function initialize(){
    gl=canvas.getContext('webgl',{alpha:false,preserveDrawingBuffer:preference.matches,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
    if(!gl)return false;
    program=gl.createProgram();shader(gl.VERTEX_SHADER,vertexSource);shader(gl.FRAGMENT_SHADER,fragmentSource);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const pos=gl.getAttribLocation(program,'position');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    tex=gl.createTexture();gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    if(gl.getError()!==gl.NO_ERROR)throw Error('Master texture upload failed');
    gl.uniform1i(gl.getUniformLocation(program,'master'),0);
    timeUniform=gl.getUniformLocation(program,'time');animateUniform=gl.getUniformLocation(program,'animate');
    return true;
  }
  function paint(){
    if(!ready)return;
    if(mode==='canvas'){atmosphere.paint(preference.matches?0:clock,!preference.matches);return;}
    if(gl.isContextLost())return;
    const rect=world.getBoundingClientRect(),density=Math.min(devicePixelRatio||1,1.4,1920/Math.max(1,rect.width),1080/Math.max(1,rect.height));
    const w=Math.max(1,Math.round(rect.width*density)),h=Math.max(1,Math.round(rect.height*density));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    gl.uniform1f(timeUniform,preference.matches?0:clock);gl.uniform1f(animateUniform,preference.matches?0:1);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    world.classList.remove('canvas-lit');world.classList.add('lit');
  }
  function tick(now){
    frame=0;
    if(!ready||!active||document.hidden||preference.matches)return;
    // 30fps is enough for this slow light movement; don't compete with card rendering.
    if(!last||now-last>=(mode==='canvas'?40:32)){clock+=last?Math.min(.1,(now-last)/1000):0;last=now;paint();}
    frame=requestAnimationFrame(tick);
  }
  function resume(){stop();if(!ready||!active||document.hidden)return;paint();if(!preference.matches)frame=requestAnimationFrame(tick);}
  const prepared=image.decode().then(()=>{try{ready=initialize();if(ready){mode='gpu';resume();}else fail();}catch(e){console.warn('Gallery lighting fallback',e);fail();}}).catch(fail);
  new ResizeObserver(()=>{if(active&&ready)paint();}).observe(world);
  document.addEventListener('visibilitychange',resume);
  preference.addEventListener('change',resume);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
  canvas.addEventListener('webglcontextrestored',()=>{try{ready=initialize();if(ready){mode='gpu';resume();}else fail();}catch(e){fail();}});
  return {prepared,setActive(value){active=value;resume();}};
}
