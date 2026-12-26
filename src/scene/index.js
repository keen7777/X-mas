import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { generateTargets, seeded } from './targets.js';
import { vertexShader, fragmentShader } from './shaders.js';
import { ParticleSpring, approach } from '../animation/spring.js';
import { PARTICLE_COUNT } from '../config/index.js';
export class ParticleScene{
  constructor(container){
    this.container=container;
    this.renderer=new THREE.WebGLRenderer({antialias:false, alpha:false, powerPreference:'high-performance'});
    this.renderer.setClearColor(0x000000);this.renderer.outputColorSpace=THREE.SRGBColorSpace;this.renderer.toneMapping=THREE.NoToneMapping;
    this.renderer.domElement.setAttribute('aria-hidden','true');container.appendChild(this.renderer.domElement);
    this.scene=new THREE.Scene();this.scene.background=new THREE.Color(0);
    this.camera=new THREE.PerspectiveCamera(42,1,.1,80);
    this.camera.position.set(0,.35,22);this.camera.lookAt(0,.35,0);
    this.spring=new ParticleSpring(generateTargets());
    const g=new THREE.BufferGeometry(),s=this.spring;
    g.setAttribute('position',new THREE.BufferAttribute(s.position,3).setUsage(THREE.DynamicDrawUsage));
    const map={aColor:'color',aSize:'size',aGlow:'glow',aKind:'kind'};
    this.dyn=['position'];
    g.setAttribute('aTopper',new THREE.BufferAttribute(Float32Array.from({length:PARTICLE_COUNT},(_,i)=>i>=Math.floor(PARTICLE_COUNT*.966)?1:0),1));
    for(const [name,key] of Object.entries(map)){g.setAttribute(name,new THREE.BufferAttribute(s[key],key==='color'?3:1).setUsage(THREE.DynamicDrawUsage));this.dyn.push(name);}
    const random=seeded(99);g.setAttribute('aSeed',new THREE.BufferAttribute(Float32Array.from({length:PARTICLE_COUNT},()=>random()),1));
    this.material=new THREE.ShaderMaterial({vertexShader,fragmentShader,uniforms:{uTime:{value:0},uPixelRatio:{value:1},uFloat:{value:1},uDrift:{value:.18},uRotation:{value:0},uTopper:{value:1}},transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,depthTest:false});
    this.points=new THREE.Points(g,this.material);this.points.frustumCulled=false;this.scene.add(this.points);
    this.composer=new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene,this.camera));
    // Bloom is a postprocessing pass only: all particles, ornaments and star share one Points draw call.
    this.bloom=new UnrealBloomPass(new THREE.Vector2(1,1),.43,.46,.54);
    this.composer.addPass(this.bloom);this.composer.addPass(new OutputPass());
    this.mode='tree';this.rotation=0;this.targetRotation=0;this.scale=1;this.targetScale=1;this.drift=.2;this.topper=1;this.last=0;this.interacting=false;this.hand=false;this.letterActive=false;this.ornamentAlpha=1;
    this.reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.resize=this.resize.bind(this);window.addEventListener('resize',this.resize);this.resize();
    this.frame=this.frame.bind(this);requestAnimationFrame(this.frame);
  }
  resize(){
    const w=this.container.clientWidth,h=this.container.clientHeight,pr=Math.min(devicePixelRatio||1,w<650?1.5:1.8);
    this.renderer.setPixelRatio(pr);this.renderer.setSize(w,h);this.composer.setPixelRatio(pr);this.composer.setSize(w,h);
    this.camera.aspect=w/h;
    // Main object fits on small screens; mobile composition leaves the bottom controls clear.
    this.camera.fov=w<650?Math.min(70,Math.max(39,37/(w/h))):42;
    this.camera.position.z=w<650?22.5:22;
    this.camera.updateProjectionMatrix();this.material.uniforms.uPixelRatio.value=pr;
    this.points.position.set(w>1080?.92:0,w<650?-.15:.1,0);
    this.view={w,h,z:this.camera.position.z,focal:h/(2*Math.tan(this.camera.fov*Math.PI/360)),offsetX:this.points.position.x,offsetY:this.points.position.y};
  }
  setMode(mode){if(!this.spring.targets[mode])return;this.mode=mode;this.spring.setMode(mode);
    if(mode==='tree'||mode==='heart'||mode==='nebula')this.targetRotation=Math.round(this.targetRotation/(Math.PI*2))*Math.PI*2;
  }
  rotate(delta){this.targetRotation+=delta;}
  zoom(value){this.targetScale=THREE.MathUtils.clamp(value,.65,1.55);}
  handActive(active){this.hand=active;if(!active)this.zoom(1);}
  frame(now){
    const time=now/1000,dt=this.last?Math.min((now-this.last)/1000,.05):1/60;this.last=now;
    this.spring.step(dt,time);
    for(const k of this.dyn)this.points.geometry.attributes[k].needsUpdate=true;
    if(!this.reduce&&!this.interacting&&!this.letterActive&&!this.hand&&(this.mode==='tree'||this.mode==='burst'))this.targetRotation+=dt*(this.mode==='tree'?.075:.10);
    this.rotation=approach(this.rotation,this.targetRotation,dt,7);
    this.scale=approach(this.scale,this.targetScale,dt,5.5);
    this.points.rotation.y=this.rotation;
    this.points.scale.setScalar(this.scale);
    this.drift=approach(this.drift,this.mode==='burst'?1.0:this.mode==='nebula'?.7:.17,dt,4);
    this.topper=approach(this.topper,this.mode==='tree'?1:0,dt,5);
    this.material.uniforms.uRotation.value=this.rotation;this.material.uniforms.uTopper.value=this.topper;
    this.material.uniforms.uDrift.value=this.reduce?0:this.drift;
    this.material.uniforms.uTime.value=this.reduce?0:time;
    this.composer.render();
    this.ornamentAlpha=approach(this.ornamentAlpha,this.mode==='tree'?1:0,dt,7);
    this.onOrnamentFrame?.({...this.view,rotation:this.rotation,scale:this.scale,mode:this.mode,alpha:this.ornamentAlpha});
    requestAnimationFrame(this.frame);
  }
}
