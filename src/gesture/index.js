import { GESTURE } from '../config/index.js';
import { classifyHand, palmSize, GestureGate } from './classifier.js';
import { OneEuroFilter } from './one-euro.js';
const edges=[[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
const names={open:'statusOpen',fist:'statusFist',pinch:'statusPinch',neutral:'statusNeutral'};
export class HandController {
  constructor({video,canvas,onMode,onRotate,onZoom,onHand,onStatus}){
    Object.assign(this,{video,canvas,onMode,onRotate,onZoom,onHand,onStatus});this.ctx=canvas.getContext('2d');
    this.gate=new GestureGate();this.xFilter=new OneEuroFilter(1.6,.12);this.sizeFilter=new OneEuroFilter(1.2,.1);
    this.running=false;this.starting=false;this.lastVideo=-1;this.lastSeen=null;this.tracking=false;this.generation=0;this.lastX=null;this.baseSize=null;
  }
  async start(){
    if(this.running||this.starting)return;
    const generation=++this.generation;this.starting=true;this.onStatus('loading','statusLoading');
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw new Error('Camera unavailable: use HTTPS or localhost.');
      const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'user',width:{ideal:640},height:{ideal:480},frameRate:{ideal:30,max:30}},audio:false});
      if(generation!==this.generation){stream.getTracks().forEach(t=>t.stop());return;}
      this.stream=stream;this.video.srcObject=stream;await this.video.play();
      if(!this.landmarker){
        const { FilesetResolver, HandLandmarker }=await import('@mediapipe/tasks-vision');
        const base=new URL(import.meta.env.BASE_URL,document.baseURI);
        const files=await FilesetResolver.forVisionTasks(new URL('wasm',base).href);
        const opts={baseOptions:{modelAssetPath:new URL('models/hand_landmarker.task',base).href,delegate:'GPU'},runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.56,minHandPresenceConfidence:.55,minTrackingConfidence:.55};
        let model;
        try{model=await HandLandmarker.createFromOptions(files,opts);}
        catch{model=await HandLandmarker.createFromOptions(files,{...opts,baseOptions:{...opts.baseOptions,delegate:'CPU'}});}
        if(generation!==this.generation){model.close();return;}
        this.landmarker=model;
      }
      if(generation!==this.generation)return;
      this.starting=false;this.running=true;this.lastVideo=-1;this.gate.reset();
      this.onStatus('ready','statusReady');this.loop();
    }catch(error){
      if(generation!==this.generation)return;
      this.stop(false);const reason=error?.name==='NotAllowedError'?'errorPermission':error?.name==='NotFoundError'?'errorNoCamera':'errorCamera';
      this.onStatus('error',reason);console.warn('HandLandmarker:',error);
    }
  }
  stop(notify=true){
    this.generation++;this.running=false;this.starting=false;
    this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;this.video.pause();this.video.srcObject=null;
    this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);this.resetTracking();this.gate.reset();
    if(notify)this.onStatus('off','statusManual');
  }
  resetTracking(){
    this.tracking=false;this.lastSeen=null;this.lastX=null;this.baseSize=null;this.xFilter.reset();this.sizeFilter.reset();this.onHand(false);
  }
  draw(lm){
    const c=this.canvas,w=c.width,h=c.height,ctx=this.ctx;
    ctx.clearRect(0,0,w,h);if(!lm)return;
    const xy=i=>[(1-lm[i].x)*w,lm[i].y*h];
    ctx.strokeStyle='#ffce79';ctx.lineWidth=2;ctx.lineCap='round';ctx.beginPath();
    for(const [a,b] of edges){ctx.moveTo(...xy(a));ctx.lineTo(...xy(b));}ctx.stroke();
    for(let i=0;i<21;i++){ctx.beginPath();ctx.arc(...xy(i),i===4||i===8?4:2.5,0,Math.PI*2);ctx.fillStyle=i===4||i===8?'#fff5d8':'#e9ad45';ctx.fill();}
  }
  loop(){
    if(!this.running)return;
    const now=performance.now();
    if(this.video.readyState>=2&&this.video.currentTime!==this.lastVideo){
      this.lastVideo=this.video.currentTime;
      try{
        const result=this.landmarker.detectForVideo(this.video,now);
        const lm=result.landmarks[0];
        if(lm){
          if(!this.tracking){this.tracking=true;this.onHand(true);this.lastX=null;this.baseSize=null;}
          this.lastSeen=now;
          const g=classifyHand(lm),next=this.gate.update(g,now);if(next)this.onMode(next);
          const palmX=(lm[0].x+lm[5].x+lm[9].x+lm[13].x+lm[17].x)/5;
          const x=this.xFilter.filter(1-palmX,now);
          if(this.lastX===null)this.lastX=x;
          const dx=x-this.lastX;
          if(Math.abs(dx)>GESTURE.deadZone){this.onRotate(dx*5.2);this.lastX=x;}
          const size=this.sizeFilter.filter(palmSize(lm),now);
          if(this.baseSize===null)this.baseSize=size;
          this.onZoom(Math.max(GESTURE.minZoom,Math.min(GESTURE.maxZoom,size/this.baseSize)));
          this.draw(lm);this.onStatus('tracking',names[g]);
        } else {
          this.gate.lost(now);this.draw(null);
          if(this.tracking&&now-this.lastSeen>GESTURE.lossMs){this.resetTracking();this.onStatus('ready','statusReady');}
        }
      }catch(error){this.stop(false);this.onStatus('error','errorTracking');console.warn(error);return;}
    }
    requestAnimationFrame(()=>this.loop());
  }
}
