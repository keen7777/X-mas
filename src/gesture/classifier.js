import { GESTURE } from '../config/index.js';
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,(a.z??0)-(b.z??0));
const sub=(a,b)=>[a.x-b.x,a.y-b.y,(a.z??0)-(b.z??0)];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=(a)=>Math.hypot(...a);
const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2,z:((a.z??0)+(b.z??0))/2});
export function palmSize(lm){return Math.max(.001,(dist(lm[0],lm[9])+dist(lm[5],lm[17]))*.5);}
function extended(lm,mcp,pip,dip,tip){
  const u=sub(lm[mcp],lm[pip]), v=sub(lm[tip],lm[pip]);
  const cosine=dot(u,v)/Math.max(len(u)*len(v),1e-8);
  return cosine<-.65 && dist(lm[tip],lm[0])>dist(lm[pip],lm[0])*.99 && dist(lm[tip],lm[mcp])>(dist(lm[pip],lm[mcp])+dist(lm[dip],lm[pip]))*.88;
}
export function classifyHand(lm){
  if(!lm||lm.length!==21)return 'neutral';
  const fingers=[[5,6,7,8],[9,10,11,12],[13,14,15,16],[17,18,19,20]].map(f=>extended(lm,...f));
  const openCount=fingers.filter(Boolean).length;
  const size=palmSize(lm),axis=sub(lm[9],lm[0]),axisL=Math.max(len(axis),.001),mid=midpoint(lm[4],lm[8]);
  const projected=dot(sub(mid,lm[0]),axis)/(axisL*axisL);
  // A true pinch occurs beyond the palm, toward the fingers, not on the knuckles.
  const forward=projected>.94&&dist(lm[8],lm[0])>.94*axisL;
  const close=dist(lm[4],lm[8])/size<.26;
  // A relaxed O-shape or extended supporting fingers are OK; a closed fist is not.
  const pinch=close&&forward&&(openCount>=1||projected>1.17);
  if(pinch)return 'pinch';
  if(openCount===0)return 'fist';
  const thumbApart=dist(lm[4],lm[5])/size>.38;
  if(openCount===4&&thumbApart&&!close)return 'open';
  return 'neutral';
}
export class GestureGate{
  constructor(options=GESTURE){this.o=options;this.reset();}
  reset(){this.candidate=null;this.frames=0;this.committed=null;this.lastTrigger=-Infinity;this.lastOpen=-Infinity;this.lostAt=null;}
  lost(now){if(this.lostAt===null)this.lostAt=now;if(now-this.lostAt>=this.o.lossMs){this.candidate=null;this.frames=0;this.committed=null;this.lastOpen=-Infinity;}}
  update(gesture,now){
    this.lostAt=null;
    if(gesture!==this.candidate){this.candidate=gesture;this.frames=1;}else this.frames++;
    if(this.frames<this.o.stableFrames||gesture===this.committed)return null;
    if(gesture==='neutral'){this.committed='neutral';return null;}
    if(now-this.lastTrigger<this.o.cooldownMs)return null;
    this.committed=gesture;this.lastTrigger=now;
    if(gesture==='open'){this.lastOpen=now;return 'burst';}
    if(gesture==='fist'){this.lastOpen=-Infinity;return 'tree';}
    if(gesture==='pinch'){
      const galaxy=now-this.lastOpen<=this.o.openPinchMs;
      this.lastOpen=-Infinity;return galaxy?'nebula':'heart';
    }
    return null;
  }
}
