export const SHAPE_IDS = {
  TREE: 1,
  EXPLOSION: 2,
  NEBULA: 3,
  HEART: 4
};

export const SHAPE_LABELS = {
  [SHAPE_IDS.TREE]: '圣诞树',
  [SHAPE_IDS.EXPLOSION]: '星爆',
  [SHAPE_IDS.NEBULA]: '星云',
  [SHAPE_IDS.HEART]: '爱心'
};

export const CONFIG = {
  particleCount: 14000,
  camera: {
    fov: 48,
    defaultZ: 15,
    minZ: 7,
    maxZ: 28
  },
  bloom: {
    strength: 0.42,
    radius: 0.55,
    threshold: 0.88
  },
  spring: {
    stiffness: 26,
    damping: 8.6,
    maxDt: 0.033
  },
  gesture: {
    consecutiveFrames: 6,
    cooldownMs: 1100,
    pinchAfterExplosionMs: 2500,
    rotDeadzone: 0.045,
    rotSensitivity: 2.6,
    scaleSensitivity: 8.5,
    scaleMin: 0.55,
    scaleMax: 1.85,
    oneEuro: {
      minCutoff: 1.2,
      beta: 0.04,
      dCutoff: 1.0
    }
  },
  mediapipe: {
    wasmRoot: './mediapipe/wasm',
    modelAssetPath: './mediapipe/hand_landmarker.task'
  },
  envelopes: [
    {
      id: 'env-1',
      to: '致 林晚',
      title: '平安夜的暖灯',
      message: '愿你新的一年像树顶那颗星一样稳稳发亮，所有奔波都有回响。',
      position: [-1.4, 2.2, 1.55]
    },
    {
      id: 'env-2',
      to: '致 陈默',
      title: '给远方的你',
      message: '就算隔着时区与冬夜，也祝你代码少报错、咖啡永远温热。',
      position: [1.55, 4.1, 1.1]
    },
    {
      id: 'env-3',
      to: '致 苏然',
      title: '星云与约定',
      message: '下次见面一起去吹海风，把今年的遗憾都留在爆开的烟花里。',
      position: [-0.85, 5.6, 0.95]
    }
  ]
};
