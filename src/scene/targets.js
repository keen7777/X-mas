import { PARTICLE_COUNT } from '../config/index.js';
const TAU=Math.PI*2;
export function seeded(seed=12345){ return ()=>{ seed|=0; seed=seed+0x6D2B79F5|0; let t=Math.imul(seed^seed>>>15,1|seed); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; }; }
const gold=[1.0,.25,.024], amber=[1.0,.49,.075], pale=[1.0,.72,.24], blue=[.12,.42,1.0], red=[1,.085,.035], white=[.86,.94,1];
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const unit=(r)=>{const y=r()*2-1, a=r()*TAU, s=Math.sqrt(1-y*y);return [s*Math.cos(a),y,s*Math.sin(a)];};
const gaussian=(r)=>Math.sqrt(-2*Math.log(Math.max(r(),1e-8)))*Math.cos(TAU*r());
const make=(n)=>({position:new Float32Array(n*3),color:new Float32Array(n*3),size:new Float32Array(n),glow:new Float32Array(n),kind:new Float32Array(n)});
function put(out,i,x,y,z,c,size,glow,kind=0){out.position.set([x,y,z],i*3);out.color.set(c,i*3);out.size[i]=size;out.glow[i]=glow;out.kind[i]=kind;}
function tree(n,r) {
  const out=make(n), height=10.6, bottom=-5.0, radius=4.05;
  const branchEnd=Math.floor(n*.72), garlandEnd=Math.floor(n*.835), ornamentEnd=Math.floor(n*.966), starEnd=n;
  // Layered radial shelves, each with a spiral phyllotaxis and naturally irregular tips.
  for(let i=0;i<branchEnd;i++){
    const layer=Math.min(11,Math.floor((1-Math.sqrt(1-r()))*12));
    let t=(layer+r()*.92)/12;
    const y=bottom+height*t, cone=radius*(1-t)*(.93+.07*Math.sin(t*7));
    const a=TAU*r()+t*TAU*3.1;
    const shelf=.80+.20*Math.cos(a*7+t*23);
    const radial=cone*shelf*(.16+.84*Math.pow(r(),.39));
    const ridge=(1-radial/Math.max(cone,.001))*.38;
    const light=Math.pow(r(),2.8);
    const c=mix(gold, r()<.35?pale:amber, light);
    const band=.60+.40*Math.sin(a*2.7+t*19);
    const bright=.24+light*.83+band*.22;
    put(out,i,Math.cos(a)*radial,y+ridge+gaussian(r)*.055,Math.sin(a)*radial,c,.48+r()*1.25,bright);
  }
  // Two luminous garlands threaded among branches, not detached rings.
  for(let i=branchEnd;i<garlandEnd;i++){
    const t=(i-branchEnd)/(garlandEnd-branchEnd);
    const h=((t*2)%1)*.965, a=h*TAU*6.2 + (t>.5?Math.PI:0);
    const rad=radius*(1-h)*1.01+gaussian(r)*.075;
    const y=bottom+height*h+gaussian(r)*.10;
    const spark=r()<.17;
    put(out,i,Math.cos(a)*rad,y,Math.sin(a)*rad,mix(amber,pale,.28+r()*.52),spark?2.45:.85+r()*1.25,(spark?1.55:.55+r()*.65)*(.58+.42*(1-h)),spark&&r()<.12?1:0);
  }
  const ornaments=[];
  const colors=[red,blue,white,red,blue,red,white,blue,red,white,red,blue,white,red,blue,red,white,blue];
  for(let k=0;k<colors.length;k++){
    const t=.1+.75*(k/(colors.length-1)), a=k*2.39996323+.35;
    const rr=radius*(1-t)*.94;
    ornaments.push([Math.cos(a)*rr,bottom+height*t-.06,Math.sin(a)*rr,.22+.095*r(),colors[k]]);
  }
  for(let i=garlandEnd;i<ornamentEnd;i++){
    const j=(i-garlandEnd)%ornaments.length,[x,y,z,rad,c]=ornaments[j],u=unit(r),rr=rad*(.8+.2*r());
    const l=.65+.35*Math.max(0,u[1]*.6+u[2]*.8);
    put(out,i,x+rr*u[0],y+rr*u[1],z+rr*u[2],mix(c,white,r()<.09?.45:0),.9+r()*.9,l*(.8+r()*.5));
  }
  // Filled five-point star in its own thin 3D plane; it turns towards the viewer in the shader scene.
  const vertices=Array.from({length:10},(_,i)=>{const a=Math.PI/2+i*Math.PI/5,rr=i%2?.37:.89;return [rr*Math.cos(a),rr*Math.sin(a)];});
  for(let i=ornamentEnd;i<starEnd;i++){
    const q=(i-ornamentEnd)/(starEnd-ornamentEnd);
    let x,y,z;
    if(q<.79){const k=Math.floor(r()*10),a=vertices[k],b=vertices[(k+1)%10],t=r(),s=q<.26?.99:Math.sqrt(r());x=(a[0]*(1-t)+b[0]*t)*s;y=(a[1]*(1-t)+b[1]*t)*s;z=(r()-.5)*.11;}
    else {const k=Math.floor(r()*4),a=k*Math.PI/2,rr=.15+Math.pow(r(),2)*1.45;x=Math.cos(a)*rr+gaussian(r)*.012;y=Math.sin(a)*rr+gaussian(r)*.012;z=(r()-.5)*.04;}
    put(out,i,x,y+6.12,z,mix(amber,pale,.45+r()*.5),q>.79?1.2:1.15+r()*.8,q>.79?.55:.86+r()*.35,q>.985?1:0);
  }
  return out;
}
function burst(n,r){
  const out=make(n),goldenAngle=Math.PI*(3-Math.sqrt(5));
  for(let i=0;i<n;i++){
    const y=1-2*(i+.5)/n,a=i*goldenAngle,radial=Math.sqrt(1-y*y);
    const layer=i%3,rr=[2.6,4.35,6.0][layer]+gaussian(r)*.46;
    const c=r()<.11?mix(blue,white,r()*.6):mix(gold,pale,r());
    put(out,i,Math.cos(a)*radial*rr,y*rr,Math.sin(a)*radial*rr,c,.65+r()*1.6,.30+r()*.9,r()<.008?1:0);
  }return out;
}
function nebula(n,r){
  const out=make(n);
  for(let i=0;i<n;i++){
    const core=i<n*.22, arm=i%3;
    if(core){const d=unit(r),rr=Math.pow(r(),1.7)*2.1;put(out,i,d[0]*rr,d[1]*rr*.62,d[2]*rr*.7,mix(amber,white,r()*.74),.60+r()*1.7,.45+r()*1.0,r()<.008?1:0);continue;}
    const rad=.45+Math.pow(r(),.69)*5.7,a=arm*TAU/3+rad*.89+gaussian(r)*(.1+.035*rad);
    let x=Math.cos(a)*rad, z=Math.sin(a)*rad,y=gaussian(r)*(.13+.055*rad);
    // Inclined, mostly front-facing disk. 
    const yy=y*Math.cos(.92)-z*Math.sin(.92),zz=y*Math.sin(.92)+z*Math.cos(.92);
    const c=r()<.55?mix(gold,pale,r()):mix(blue,white,r()*.65);
    put(out,i,x,yy,zz,c,.50+r()*1.65,.32+r()*.85,r()<.007?1:0);
  }return out;
}
function heart(n,r){
  const out=make(n),steps=1200;
  // Arc-length sampling prevents hot spots at the cusp; area-weighted triangle fans
  // fill the volume evenly without a dense line down the middle.
  const path=Array.from({length:steps+1},(_,i)=>{const t=TAU*i/steps;return [16*Math.pow(Math.sin(t),3),(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)+2)];});
  const lengths=[],areas=[];let totalLength=0,totalArea=0;
  for(let i=0;i<steps;i++){
    const a=path[i],b=path[i+1];totalLength+=Math.hypot(b[0]-a[0],b[1]-a[1]);totalArea+=Math.abs(a[0]*b[1]-a[1]*b[0]);lengths.push(totalLength);areas.push(totalArea);
  }
  function search(cdf,value){let low=0,high=cdf.length-1;while(low<high){const mid=(low+high)>>1;if(cdf[mid]<value)low=mid+1;else high=mid;}return low;}
  for(let i=0;i<n;i++){
    const border=i<n*.31, k=search(border?lengths:areas,r()*(border?totalLength:totalArea)),a=path[k],b=path[k+1],u=r();
    const s=border?.96+r()*.06:Math.sqrt(r())*.96;
    const x=(a[0]*(1-u)+b[0]*u)*.32*s,y=(a[1]*(1-u)+b[1]*u)*.32*s;
    const depth=border?.12:Math.sqrt(Math.max(0,1-s*s))*(.4+r()*1.0);
    const z=(r()*2-1)*depth,c=r()<.19?mix(red,amber,r()*.6):mix(gold,pale,r());
    put(out,i,x,y,z,c,.60+r()*1.8,border?.58+r()*.8:.24+r()*.8,r()<.01?1:0);
  }return out;
}
export function generateTargets(n=PARTICLE_COUNT){
  return {tree:tree(n,seeded(71)),burst:burst(n,seeded(72)),nebula:nebula(n,seeded(73)),heart:heart(n,seeded(74))};
}
