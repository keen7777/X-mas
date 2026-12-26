import './style.css';
import { ParticleScene } from './scene/index.js';
import { CanvasParticleScene } from './scene/canvas-fallback.js';
import { UI } from './ui/index.js';
import { HandController } from './gesture/index.js';
let scene,hand,ui;
const note=document.querySelector('#scene-note');
try{scene=new ParticleScene(document.querySelector('#scene'));}catch(error){
  console.info('WebGL unavailable, using projected Canvas particles.');
  try{scene=new CanvasParticleScene(document.querySelector('#scene'));document.querySelector('#scene').dataset.renderer='canvas-fallback';}
  catch{note.hidden=false;}
}
function setMode(mode){scene?.setMode(mode);ui?.setMode(mode);}
ui=new UI({onMode:setMode,onCamera:()=>{if(hand.running||hand.starting)hand.stop();else hand.start();},onRotate:d=>scene?.rotate(d),onZoom:s=>scene?.zoom(s),getScale:()=>scene?.targetScale??1,onInteraction:active=>{if(scene)scene.interacting=active;},onLetterInteraction:active=>{if(scene)scene.letterActive=active;}});
if(scene)scene.onOrnamentFrame=frame=>ui.updateOrnaments(frame);
hand=new HandController({video:document.querySelector('#camera-video'),canvas:document.querySelector('#landmark-canvas'),
  onMode:setMode,onRotate:d=>scene?.rotate(d),onZoom:s=>scene?.zoom(s),onHand:a=>scene?.handActive(a),onStatus:(state,label)=>ui.status(state,label)});
window.addEventListener('pagehide',()=>{if(hand.running||hand.starting)hand.stop();});
