export const PARTICLE_COUNT = 18000;
export const MODES = ['tree','burst','nebula','heart'];
export const MODE_INFO = {
  tree:{icon:'tree',key:'1'}, burst:{icon:'burst',key:'2'},
  nebula:{icon:'nebula',key:'3'}, heart:{icon:'heart',key:'4'}
};
export const GESTURE = { stableFrames:6, cooldownMs:1100, openPinchMs:2500, lossMs:240, deadZone:0.012, minZoom:0.65, maxZoom:1.55 };
export const MOTION = { spring:19, damping:8.5, maxStep:1/120, maxDelta:0.05, defaultScale:1 };
