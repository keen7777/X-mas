import { generateTargets, seeded } from './targets.js';
import { ParticleSpring, approach } from '../animation/spring.js';
import { PARTICLE_COUNT } from '../config/index.js';
// Only called when WebGL 2 cannot start. Uses the same 3D geometry, projection and spring data.
export class CanvasParticleScene{
  constructor(container){
    this.container=container;this.canvas=document.createElement('canvas');this.canvas.setAttribute('aria-hidden','true');
    container.appendChild(this.canvas);this.ctx=this.canvas.getContext('2d',{alpha:false});
    if(!this.ctx)throw Error('Canvas 2D not available');
    this.spring=new ParticleSpring(generateTargets());const r=seeded(99);this.seed=Float32Array.from({length:PARTICLE_COUNT},()=>r());
    this.mode='tree';this.rotation=0;this.targetRotation=0;this.scale=1;this.targetScale=1;this.drift=.2;this.topper=1;this.last=0;this.interacting=false;this.hand=false;this.letterActive=false;this.ornamentAlpha=1;this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.sprites=new Map();this.resize=this.resize.bind(this);window.addEventListener('resize',this.resize);this.resize();
    this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);
  }
  resize(){
    const w=this.container.clientWidth,h=this.container.clientHeight,pr=Math.min(devicePixelRatio||1,1.35);
    this.w=w;this.h=h;this.pr=pr;this.canvas.width=Math.round(w*pr);this.canvas.height=Math.round(h*pr);this.canvas.style.width=w+'px';this.canvas.style.height=h+'px';
    const fov=w<650?Math.min(70,Math.max(39,37/(w/h))):42;
    this.z=w<650?22.5:22;this.focal=h/(2*Math.tan(fov*Math.PI/360));
    this.offsetX=w>1080?.92:0;this.offsetY=w<650?-.15:.1;
  }
  setMode(mode){if(!this.spring.targets[mode])return;this.mode=mode;this.spring.setMode(mode);if(mode!=='burst')this.targetRotation=Math.round(this.targetRotation/(Math.PI*2))*Math.PI*2;}
  rotate(delta){this.targetRotation+=delta;}
  zoom(value){this.targetScale=Math.min(1.55,Math.max(.65,value));}
  handActive(active){this.hand=active;if(!active)this.zoom(1);}
  sprite(r,g,b){
    // A compact palette quantizes only fallback colors, not the underlying particle data.
    r=Math.round(Math.sqrt(Math.max(0,r))*7)*36;g=Math.round(Math.sqrt(Math.max(0,g))*7)*36;b=Math.round(Math.sqrt(Math.max(0,b))*7)*36;
    const k=(r<<16)|(g<<8)|b;let c=this.sprites.get(k);if(c)return c;
    c=document.createElement('canvas');c.width=c.height=64;const ctx=c.getContext('2d');
    const color=(a)=>'rgba('+r+','+g+','+b+','+a+')';const gr=ctx.createRadialGradient(32,32,0,32,32,32);
    gr.addColorStop(0,color(.99));gr.addColorStop(.13,color(.92));gr.addColorStop(.24,color(.50));gr.addColorStop(.40,color(.15));gr.addColorStop(.65,color(.035));gr.addColorStop(1,color(0));
    ctx.fillStyle=gr;ctx.fillRect(0,0,64,64);this.sprites.set(k,c);return c;
  }
  frame(now){
    requestAnimationFrame(this.frame);
    if(this.last&&now-this.last<25)return;
    const dt=this.last?Math.min((now-this.last)/1000,.065):1/60,time=this.reduce?0:now/1000;this.last=now;
    this.spring.step(dt,time);
    if(!this.reduce&&!this.interacting&&!this.letterActive&&!this.hand&&(this.mode==='tree'||this.mode==='burst'))this.targetRotation+=dt*(this.mode==='tree'?.075:.10);
    this.rotation=approach(this.rotation,this.targetRotation,dt,7);this.scale=approach(this.scale,this.targetScale,dt,5.5);this.drift=approach(this.drift,this.mode==='burst'?1:this.mode==='nebula'?.7:.17,dt,4);this.topper=approach(this.topper,this.mode==='tree'?1:0,dt,5);
    const ctx=this.ctx,w=this.w,h=this.h,pr=this.pr,p=this.spring.position,c=this.spring.color,sz=this.spring.size,glow=this.spring.glow,kinds=this.spring.kind;
    const cos=Math.cos(this.rotation),sin=Math.sin(this.rotation),f=this.focal,sc=this.scale;
    ctx.setTransform(pr,0,0,pr,0,0);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
    for(let i=0,j=0;i<PARTICLE_COUNT;i++,j+=3){
      const seed=this.seed[i],phase=seed*6.2831853;
      let x=p[j]+Math.sin(time*.76+phase)*this.drift*.07,y=p[j+1]+Math.sin(time*.55+phase*2)*this.drift*.072,z=p[j+2]+Math.cos(time*.52+phase)*this.drift*.06;
      // The tree topper faces the viewer even while the conical tree turns.
      const star=i>=Math.floor(PARTICLE_COUNT*.966), angle=this.rotation*(1-this.topper);
      const c0=star?Math.cos(angle):cos,s0=star?Math.sin(angle):sin;
      const rx=x*c0+z*s0,rz=z*c0-x*s0;
      const perspective=this.z-rz*sc;
      const sx=w*.5+(rx*sc+this.offsetX)*f/perspective,sy=h*.5-(y*sc+this.offsetY-.35)*f/perspective;
      if(sx<0||sx>w||sy<0||sy>h)continue;
      const blink=.82+.18*Math.sin(time*(.75+seed*2.9)+phase*5),twinkle=Math.pow(Math.max(0,Math.sin(time*(.9+seed*1.9)+phase*29)),16);
      const bright=glow[i]*(blink+twinkle*.5);
      const d=(sz[i]*4.4+2.6)*(22/perspective)*(1+twinkle*.17);
      ctx.globalAlpha=Math.min(1,bright*.69);ctx.drawImage(this.sprite(c[j],c[j+1],c[j+2]),sx-d*.5,sy-d*.5,d,d);
      if(kinds[i]>.7&&bright>.65){
        ctx.globalAlpha=Math.min(.65,bright*.24);ctx.fillStyle='#ffcb73';ctx.fillRect(sx-d*.75,sy-.35,d*1.5,.7);ctx.fillRect(sx-.35,sy-d*.75,.7,d*1.5);
      }
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    this.ornamentAlpha=approach(this.ornamentAlpha,this.mode==='tree'?1:0,dt,7);
    this.onOrnamentFrame?.({w:this.w,h:this.h,z:this.z,focal:this.focal,offsetX:this.offsetX,offsetY:this.offsetY,rotation:this.rotation,scale:this.scale,mode:this.mode,alpha:this.ornamentAlpha});
  }
}
