import test from 'node:test';
import assert from 'node:assert/strict';
import {generateTargets} from '../src/scene/targets.js';
import {ParticleSpring} from '../src/animation/spring.js';
import {GestureGate,classifyHand} from '../src/gesture/classifier.js';
import {OneEuroFilter} from '../src/gesture/one-euro.js';
test('all four forms contain 18,000 finite particles',()=>{
 const t=generateTargets();
 for(const target of Object.values(t)){
  assert.equal(target.position.length,54000);
  assert.equal(target.color.length,54000);
  assert.equal(target.size.length,18000);
  for(const a of Object.values(target))assert.ok(a.every(Number.isFinite));
 }
});
test('spring never snaps on mode change; converges to new shape',()=>{
 const s=new ParticleSpring(generateTargets(1000));const before=s.position.slice();s.setMode('heart');assert.deepEqual(s.position,before);
 s.step(1/60,0);assert.notDeepEqual(s.position,s.targets.heart.position);
 for(let i=1;i<240;i++)s.step(1/60,i/60);
 let max=0;for(let i=0;i<s.position.length;i++)max=Math.max(max,Math.abs(s.position[i]-s.targets.heart.position[i]));
 assert.ok(max<.025,max);
});
const feed=(gate,g,start)=>{let response=null;for(let i=0;i<6;i++)response=gate.update(g,start+i*40)||response;return response;};
test('6 stable frames, cooldown, open then pinch within 2.5 s',()=>{
 const gate=new GestureGate();for(let i=0;i<5;i++)assert.equal(gate.update('open',i*40),null);
 assert.equal(gate.update('open',200),'burst');
 assert.equal(feed(gate,'pinch',400),null);
 assert.equal(gate.update('pinch',1350),'nebula');
});
test('direct pinch and expired open-pinch transition create heart; no repeated held event',()=>{
 const gate=new GestureGate();assert.equal(feed(gate,'pinch',0),'heart');assert.equal(gate.update('pinch',5000),null);
 gate.reset();assert.equal(feed(gate,'open',100),'burst');assert.equal(feed(gate,'pinch',3500),'heart');
});
test('palm-level thumb-index contact is not pinch',()=>{
 const L=Array.from({length:21},()=>({x:0,y:0,z:0})); L[0]={x:0,y:0,z:0};
 for(const [i,x] of [[5,-.4],[9,0],[13,.35],[17,.65]]){
  L[i]={x,y:1,z:0};L[i+1]={x,y:1.15,z:0};L[i+2]={x,y:1,z:0};L[i+3]={x,y:.83,z:0};
 }
 L[4]={x:-.39,y:.82,z:0};
 assert.equal(classifyHand(L),'fist');
 L[8]={x:-.4,y:1.36,z:0};L[4]={x:-.39,y:1.35,z:0};assert.equal(classifyHand(L),'pinch');
});
test('lost hand clears open-pinch window',()=>{const gate=new GestureGate();feed(gate,'open',0);gate.lost(300);gate.lost(600);assert.equal(feed(gate,'pinch',1300),'heart');});
test('One Euro resets and smooths jump',()=>{const f=new OneEuroFilter();assert.equal(f.filter(.2,0),.2);const x=f.filter(.8,33);assert.ok(x>.2&&x<.8);f.reset();assert.equal(f.filter(.9,66),.9);});
