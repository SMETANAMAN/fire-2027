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


// FIRE-004: a camera over the immutable master. Fit neither individual
// objects nor their masks; crop and project the complete multi-layer world.
export function frameScene(viewW,viewH,W=1672,H=941){
  const aspect=viewW/viewH;
  const scale=aspect<1.35
    ?Math.max(viewW/W,viewH/810)
    :Math.max(viewW/1522,viewH/H,Math.min(viewW/1460,viewH/790));
  const width=viewW/scale,height=viewH/scale;
  // The postcard is the first focus on tall/mobile viewports; on desktop
  // favor the rack and receipt, cropping the peripheral decorations.
  const centerX=aspect<1.35?741:Math.min(903,174+width/2);
  return clampCamera({x:centerX-width/2,y:885-height,width,height,scale},W,H);
}
export function clampCamera(camera,W=1672,H=941){
  return {...camera,x:Math.max(0,Math.min(W-camera.width,camera.x)),y:Math.max(0,Math.min(H-camera.height,camera.y))};
}
export function cameraPoint(clientX,clientY,rect,camera,W=1672,H=941){
  if(rect.width<=0||rect.height<=0||clientX<rect.left||clientY<rect.top||clientX>=rect.left+rect.width||clientY>=rect.top+rect.height)return null;
  const x=camera.x+(clientX-rect.left)*camera.width/rect.width,y=camera.y+(clientY-rect.top)*camera.height/rect.height;
  return x>=0&&y>=0&&x<W&&y<H?{x,y}:null;
}
