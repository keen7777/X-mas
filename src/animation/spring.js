import { MOTION } from '../config/index.js';
export class ParticleSpring {
  constructor(targets, mode='tree') {
    this.targets=targets;
    const t=targets[mode]; this.mode=mode;
    this.position=t.position.slice(); this.velocity=new Float32Array(t.position.length);
    this.color=t.color.slice(); this.size=t.size.slice(); this.glow=t.glow.slice();this.kind=t.kind.slice();
  }
  setMode(mode){if(this.targets[mode])this.mode=mode;}
  step(dt,time){
    dt=Math.min(Math.max(dt,0),MOTION.maxDelta);
    const t=this.targets[this.mode],p=this.position,v=this.velocity;
    const steps=Math.max(1,Math.ceil(dt/MOTION.maxStep)),h=dt/steps;
    for(let sub=0;sub<steps;sub++){
      for(let j=0;j<p.length;j++){
        v[j]+=((t.position[j]-p[j])*MOTION.spring-v[j]*MOTION.damping)*h;
        p[j]+=v[j]*h;
      }
    }
    const blend=1-Math.exp(-dt*5.2);
    for(const k of ['color','size','glow','kind']){const a=this[k],b=t[k];for(let j=0;j<a.length;j++)a[j]+=(b[j]-a[j])*blend;}
  }
}
export function approach(a,b,dt,speed=5){return a+(b-a)*(1-Math.exp(-dt*speed));}
