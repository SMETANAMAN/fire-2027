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
  float cloud=.87+.13*sin(time*.21+y*3.2+x*2.8);
  float r4=bell((x+.84*y-1.002+drift*.7)/(.014+.028*y));
  float shaft=(r1*.66+r2*.91+r3*.37+r4*.23)*fade*cloud;
  // Soft wrap from the winter window, not a moving spotlight.
  float windowGlow=bell((x-.87)/.29)*bell((y-.10)/.58);
  float luma=dot(src,vec3(.2126,.7152,.0722));
  vec3 grade=src*(1.+.09*shaft+.03*windowGlow);
  grade+=vec3(.145,.181,.213)*shaft*(.82-.48*luma);
  // Warm brass and other existing bright edges catch a restrained reflection.
  float brass=smoothstep(.025,.15,src.r-src.b)*smoothstep(.44,.86,luma);
  float flash=.30+.70*pow(.5+.5*sin(time*.25+x*9.8-y*4.8),4.);
  grade+=vec3(.105,.073,.031)*brass*shaft*flash;
  float edge=smoothstep(.34,.81,length((uv-.5)*vec2(1.25,.86)));
  float lamp=bell((x-.045)/.13)*bell((y-.13)/.22);
  grade*=1.-.21*edge*(1.-.72*lamp);
  // Motes brighten only where the shaft lights them. No foreground rectangles.
  float motes=dust(uv,vec2(27.,15.),vec2(time*.090,-time*.049),11.,1.);
  float fine=dust(uv,vec2(42.,24.),vec2(time*.056,-time*.032),71.,.78);
  float lightMask=smoothstep(.085,.62,shaft);
  grade+=vec3(1.,.93,.77)*(motes*.42+fine*.21)*lightMask*animate;
  gl_FragColor=vec4(clamp(grade,0.,1.),1.);
}`;

export function makeLighting(world,canvas,image){
  const preference=matchMedia('(prefers-reduced-motion: reduce)');
  let active=true,frame=0,gl=null,program,tex,timeUniform,animateUniform,ready=false,last=0,clock=0;
  const stop=()=>{cancelAnimationFrame(frame);frame=0;last=0;};
  const fail=()=>{stop();ready=false;world.classList.remove('lit');};
  function shader(kind,source){
    const s=gl.createShader(kind);gl.shaderSource(s,source);gl.compileShader(s);
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
    gl.attachShader(program,s);
    gl.deleteShader(s);
  }
  function initialize(){
    gl=canvas.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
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
    if(!ready||gl.isContextLost())return;
    const rect=world.getBoundingClientRect(),density=Math.min(devicePixelRatio||1,1.4,1920/Math.max(1,rect.width),1080/Math.max(1,rect.height));
    const w=Math.max(1,Math.round(rect.width*density)),h=Math.max(1,Math.round(rect.height*density));
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    gl.uniform1f(timeUniform,preference.matches?0:clock);gl.uniform1f(animateUniform,preference.matches?0:1);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    world.classList.add('lit');
  }
  function tick(now){
    frame=0;
    if(!ready||!active||document.hidden||preference.matches)return;
    // 30fps is enough for this slow light movement; don't compete with card rendering.
    if(!last||now-last>=32){clock+=last?Math.min(.1,(now-last)/1000):0;last=now;paint();}
    frame=requestAnimationFrame(tick);
  }
  function resume(){stop();if(!ready||!active||document.hidden)return;paint();if(!preference.matches)frame=requestAnimationFrame(tick);}
  const prepared=image.decode().then(()=>{try{ready=initialize();resume();}catch(e){console.warn('Gallery lighting fallback',e);fail();}}).catch(fail);
  new ResizeObserver(()=>{if(active&&ready)paint();}).observe(world);
  document.addEventListener('visibilitychange',resume);
  preference.addEventListener('change',resume);
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail();});
  canvas.addEventListener('webglcontextrestored',()=>{try{ready=initialize();resume();}catch(e){fail();}});
  return {prepared,setActive(value){active=value;resume();}};
}
