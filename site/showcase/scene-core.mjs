// Shared geometric coordinate system. All positions are in original master pixels.
export function contain(viewW,viewH,sceneW,sceneH){
  const scale=Math.min(viewW/sceneW,viewH/sceneH);
  const width=sceneW*scale,height=sceneH*scale;
  return {left:(viewW-width)/2,top:(viewH-height)/2,width,height,scale};
}
export function scenePoint(clientX,clientY,rect,W,H){
  if(rect.width<=0||rect.height<=0)return null;
  const x=(clientX-rect.left)*W/rect.width,y=(clientY-rect.top)*H/rect.height;
  return x>=0&&y>=0&&x<W&&y<H?{x,y}:null;
}
function inside(x,y,b){return x>=b[0]&&y>=b[1]&&x<b[0]+b[2]&&y<b[1]+b[3]}
export function sampleAlpha(plane,x,y,bounds){
  if(!plane||!inside(x,y,bounds))return 0;
  const [l,t,w,h]=bounds;
  const px=Math.floor((x-l)*plane.width/w),py=Math.floor((y-t)*plane.height/h);
  return plane.alpha[py*plane.width+px]??0;
}
// Broad-phase bounding box + cached alpha. Blockers are non-interactive opaque
// elements in front: as soon as a blocker wins, no lower target is activated.
export function makePicker(manifest,planes){
  const entries=[...manifest.targets.map(t=>({...t,blocked:false})),...(manifest.occluders||[]).map(t=>({...t,blocked:true}))].sort((a,b)=>b.z-a.z);
  return (point)=>{
    if(!point)return null;
    const {x,y}=point;
    if(x<0||y<0||x>=manifest.coordinateSpace.width||y>=manifest.coordinateSpace.height)return null;
    for(const e of entries){
      if(!inside(x,y,e.bounds))continue;
      const a=sampleAlpha(planes.get(e.mask),x,y,e.maskBounds);
      if(a<manifest.alphaThreshold)continue;
      return e.blocked?null:{id:e.id,action:e.action,label:e.label,anchor:e.anchor,alpha:a};
    }
    return null;
  };
}
export function validateManifest(m){
  const {width,height}=m.coordinateSpace||{};
  if(width!==1672||height!==941)throw Error('Canonical master must stay 1672x941');
  if(!Number.isInteger(m.alphaThreshold)||m.alphaThreshold<1||m.alphaThreshold>255)throw Error('Bad alpha threshold');
  const ids=new Set();
  const rect=(b,id)=>{if(!Array.isArray(b)||b.length!==4||!b.every(Number.isFinite)||b[2]<=0||b[3]<=0)throw Error('Invalid bounds '+id)};
  const file=(s,id)=>{if(typeof s!=='string'||s.startsWith('/')||s.includes('..')||s.includes(':')||s.includes('\\'))throw Error('Invalid local asset '+id)};
  if(!Array.isArray(m.layers)||!Array.isArray(m.targets))throw Error('Invalid scene layers or targets');
  for(const e of [...m.layers,...m.targets,...(m.occluders||[])]){
    if(!e.id||ids.has(e.id)||!Number.isFinite(e.z))throw Error('Bad layer/target '+e.id);
    ids.add(e.id);rect(e.bounds,e.id);
    if(e.src)file(e.src,e.id);
    else if(Array.isArray(e.primitive)){
      if(!e.primitive.length)throw Error('Empty primitive '+e.id);
      for(const p of e.primitive){if(!['polygon','line','rect'].includes(p.kind))throw Error('Unknown primitive '+e.id);if(p.kind==='rect')rect(p.rect,e.id);else if(!Array.isArray(p.points)||p.points.length<2||p.points.some(q=>!Array.isArray(q)||q.length!==2||!q.every(Number.isFinite)))throw Error('Invalid points '+e.id);}
    }else{file(e.mask,e.id);rect(e.maskBounds,e.id);}
  }
  return m;
}


// FIRE-005: safe area in CSS pixels, with device inset; immutable master.
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
// FIRE-007: one shared geometry for the permanent question and scene camera.
export function headlineLayout(w,h,device={}){
 const compact=w<600,lines=compact?['А какой подвиг','вы мечтаете совершить','в новом году?']:['А какой подвиг вы мечтаете','совершить в новом году?'];
 const font=compact?clamp(Math.min(w*.057,h*.065),16,25):clamp(Math.min(w*.038,h*.037),18,36);
 const lineHeight=font*1.08,top=(device.top||0)+clamp(h*.019,10,26);
 const height=lineHeight*lines.length,gap=clamp(h*.023,12,25);
 return {lines,font,lineHeight,top,height,end:Math.ceil(top+height+gap)};
}
export function fadeDepth(w,h,device={}){return Math.min(h*.42,headlineLayout(w,h,device).end+clamp(h*.045,18,48));}
export function safeRect(w,h,device={}){
 const compact=w<900||h<500,mx=compact?clamp(w*.045,16,28):clamp(w*.038,28,64),my=compact?clamp(h*.045,16,28):clamp(h*.045,24,56);
 const left=mx+(device.left||0),right=w-mx-(device.right||0),top=Math.max(my+(device.top||0),headlineLayout(w,h,device).end),bottom=h-Math.max(my,compact?24:36,fadeDepth(w,h,device)*.40)-(device.bottom||0);
 return {left,top,right,bottom,width:Math.max(1,right-left),height:Math.max(1,bottom-top)};
}
function range(min,max){return min<=max?[min,max]:[(min+max)/2,(min+max)/2];}
export function frameScene(viewW,viewH,W,H,targets,device={}){
 const safe=safeRect(viewW,viewH,device),x=Math.min(...targets.map(t=>t.bounds[0])),y=Math.min(...targets.map(t=>t.bounds[1])),r=Math.max(...targets.map(t=>t.bounds[0]+t.bounds[2])),b=Math.max(...targets.map(t=>t.bounds[1]+t.bounds[3]));
 const desktop=viewW>=900&&viewH>=500&&viewW/viewH>=1.25;
 const maxW=Math.max(...targets.map(t=>t.bounds[2])),maxH=Math.max(...targets.map(t=>t.bounds[3]));
 const scale=desktop?Math.min(safe.width/(r-x),safe.height/(b-y))*.96:Math.min(safe.width/Math.max(maxW,419),safe.height/Math.max(maxH,652),Math.max(viewW/W,viewH/810));
 const width=viewW/scale,height=viewH/scale,xr=range(x-safe.left/scale,r-safe.right/scale);
 const yTop=y-safe.top/scale,yBottom=b-safe.bottom/scale,bias=clamp(viewH*.028,10,30)/scale;
 // Where the entire active composition fits, lower it inside the available clearance.
 const yr=yTop>=yBottom?[clamp((yTop+yBottom)/2-bias,yBottom,yTop),clamp((yTop+yBottom)/2-bias,yBottom,yTop)]:range(yTop,yBottom);
 const hero=targets.find(t=>t.id==='hero')||targets[0];
 return clampCamera({x:desktop?(xr[0]+xr[1])/2:hero.anchor[0]-(safe.left+safe.right)/2/scale,y:desktop?(yr[0]+yr[1])/2:hero.anchor[1]-(safe.top+safe.bottom)/2/scale-bias,width,height,scale,safe,xr,yr,desktop});
}
export function clampCamera(c){return {...c,x:clamp(c.x,...c.xr),y:clamp(c.y,...c.yr)};}
export function projectedBounds(t,c){const [x,y,w,h]=t.bounds;return {left:(x-c.x)*c.scale,top:(y-c.y)*c.scale,right:(x+w-c.x)*c.scale,bottom:(y+h-c.y)*c.scale};}
export function targetFits(t,c){const a=projectedBounds(t,c),s=c.safe,e=.01;return a.left>=s.left-e&&a.top>=s.top-e&&a.right<=s.right+e&&a.bottom<=s.bottom+e;}
export function focusTarget(t,c){if(targetFits(t,c))return c;const [x,y,w,h]=t.bounds,s=c.safe;return clampCamera({...c,x:x+w/2-(s.left+s.right)/2/c.scale,y:y+h/2-(s.top+s.bottom)/2/c.scale});}
export function safePoint(x,y,s){return x>=s.left&&x<=s.right&&y>=s.top&&y<=s.bottom;}
export function cameraPoint(clientX,clientY,rect,camera,W=1672,H=941,allowRightBleed=false){
 if(rect.width<=0||rect.height<=0||clientX<rect.left||clientY<rect.top||clientX>=rect.left+rect.width||clientY>=rect.top+rect.height)return null;
 const x=camera.x+(clientX-rect.left)*camera.width/rect.width,y=camera.y+(clientY-rect.top)*camera.height/rect.height;return x>=0&&y>=0&&(allowRightBleed||x<W)&&y<H?{x,y}:null;
}

// FIRE-008: decorative register continues past the viewport, no hit mask.
export function registerBleed(points,camera){
 const canonicalEdge=Math.max(points[0][0],points.at(-1)[0]);
 const edge=Math.max(canonicalEdge,camera.x+camera.width)+4;
 // Extend only the two open contour endpoints. The closing edge is off-screen.
 return [[edge,points[0][1]],...points,[edge,points.at(-1)[1]]];
}
