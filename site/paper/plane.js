// FIRE-020. Master 1920 x 1080. x = signed distance from fold, v = paper row.
// A shared rational depth term keeps both leaves welded along the entire fold.
const Plane=(()=>{
 function project(x,v,z=0,out=[],n=0){
  const t=v/(1.125-.125*v), left=x<0, a=Math.abs(x);
  const rise=(left? -14: -6)*4*a*(1-a);
  const px=958+14*t+x*(left?651+51*t:580+113*t);
  const py=187+790*t+a*(left?7+9*t:-36-t)+rise*(1-t);
  const k=1/(1-.115*z);
  out[n]=960+(px-960)*k;
  out[n+1]=540+(py-540)*k-92*z;
  return out
 }
 function layout(w,h,focus=false,top=0){
  // Reserve the bottom action rail on short screens. Crop scenery before paper.
  const scale=focus?Math.min(w/743,h/992):
   Math.min(w/1465,h/1080,Math.max(.1,(h-80)/906));
  return {scale,left:w/2-(focus?1318:960)*scale,
   top:top+h/2-(focus?575:540)*scale-Math.max(0,(focus?492:453)*scale+76-h/2)}
 }
 // Invert visible triangles in master coordinates. Largest z wins.
 function hit(mesh,indices,X,Y){
  let best=-Infinity,result=null;
  for(let i=0;i<indices.length;i+=3){
   const a=indices[i]*7,b=indices[i+1]*7,c=indices[i+2]*7,
   dx=X-mesh[a],dy=Y-mesh[a+1],
   bx=mesh[b]-mesh[a],by=mesh[b+1]-mesh[a+1],
   cx=mesh[c]-mesh[a],cy=mesh[c+1]-mesh[a+1],det=bx*cy-by*cx;
   if(Math.abs(det)<1e-7)continue;
   const u=(dx*cy-dy*cx)/det,v=(dy*bx-dx*by)/det,w=1-u-v;
   if(Math.min(u,v,w)<-1e-5)continue;
   const z=w*mesh[a+2]+u*mesh[b+2]+v*mesh[c+2];
   if(z<=best)continue;
   best=z;
   result={u:w*mesh[a+3]+u*mesh[b+3]+v*mesh[c+3],
           v:w*mesh[a+4]+u*mesh[b+4]+v*mesh[c+4],z}
  }
  return result
 }
 return {project,layout,hit}
})();
if(typeof module!=='undefined')module.exports=Plane;
