// The same world-space cone as the particle tree: y=-5+10.6*t, radius≈4.05*(1-t).
// Each envelope hangs independently on the circumference, at a distinct height.
// The last letter begins on the far side: rotate the tree to find it.
export const ORNAMENT_ANCHORS = [
  {height:.20, angle:-.94, tilt:-8},
  {height:.43, angle:.85, tilt:7},
  {height:.60, angle:1.96, tilt:-4},
  {height:.75, angle:2.96, tilt:-5}
].map(({height,angle,tilt})=>({
  x:Math.sin(angle)*4.05*(1-height)*.95,
  y:-5+10.6*height,
  z:Math.cos(angle)*4.05*(1-height)*.95,
  angle,tilt
}));
const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
export function projectOrnament(anchor,frame){
  const {rotation,scale,w,h,z,focal,offsetX,offsetY,alpha}=frame;
  const cos=Math.cos(rotation),sin=Math.sin(rotation);
  const x=anchor.x*cos+anchor.z*sin,depth=anchor.z*cos-anchor.x*sin;
  const distance=z-depth*scale;
  const px=w*.5+(x*scale+offsetX)*focal/distance;
  const py=h*.5-(anchor.y*scale+offsetY-.35)*focal/distance;
  const theta=anchor.angle+rotation;
  // Radial surface normal faces toward the camera on the front half of the cone.
  const normX=Math.sin(theta),normZ=Math.cos(theta);
  const wx=x*scale+offsetX,wz=depth*scale;
  const facing=(normX*(-wx)+normZ*(z-wz))/Math.max(.001,Math.hypot(wx,z-wz));
  const opacity=alpha*smooth(-.13,.30,facing);
  const size=Math.max(36,Math.min(96,1.20*scale*focal/distance));
  const yaw=Math.atan2(normX,normZ);
  const side=Math.max(-65,Math.min(65,yaw*180/Math.PI));
  const visible=distance>.1&&opacity>.025&&px>-size&&px<w+size&&py>-size&&py<h+size;
  return {x:px,y:py,width:size,opacity,side,tilt:anchor.tilt,depth,visible,interactive:visible&&opacity>.42&&frame.mode==='tree'};
}
