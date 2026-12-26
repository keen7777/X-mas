import { SHAPE_IDS } from '../config/constants.js';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function buildAllMorphTargets(count) {
  const rand = seededRandom(20261225);

  const treePos = new Float32Array(count * 3);
  const treeCol = new Float32Array(count * 3);
  const treeSize = new Float32Array(count);
  const treePhase = new Float32Array(count);

  const expPos = new Float32Array(count * 3);
  const expCol = new Float32Array(count * 3);

  const nebPos = new Float32Array(count * 3);
  const nebCol = new Float32Array(count * 3);

  const heartPos = new Float32Array(count * 3);
  const heartCol = new Float32Array(count * 3);

  const ornamentIndices = new Set();
  while (ornamentIndices.size < Math.floor(count * 0.045)) {
    ornamentIndices.add(Math.floor(rand() * count));
  }

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const phase = rand() * Math.PI * 2;
    treePhase[i] = phase;

    const isTopper = i >= count - 260;
    if (isTopper) {
      const r = Math.pow(rand(), 0.6) * 0.72;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const starSpike = 1 + 0.55 * Math.pow(Math.abs(Math.cos(theta * 2.5)), 3);
      treePos[i3] = r * starSpike * Math.sin(phi) * Math.cos(theta);
      treePos[i3 + 1] = 8.35 + r * starSpike * Math.cos(phi);
      treePos[i3 + 2] = r * starSpike * Math.sin(phi) * Math.sin(theta);
      treeCol[i3] = 1.0;
      treeCol[i3 + 1] = 0.84;
      treeCol[i3 + 2] = 0.32;
      treeSize[i] = 2.6 + rand() * 2.2;
    } else {
      const hNorm = Math.pow(rand(), 0.82);
      const y = hNorm * 7.8;
      const maxR = (1 - hNorm) * 3.35 + 0.08;
      const isGarland = i % 17 === 0;
      const spiralTurns = 11.5;
      const angle = isGarland
        ? hNorm * Math.PI * 2 * spiralTurns
        : rand() * Math.PI * 2;
      const radius = isGarland ? maxR * 1.02 : maxR * Math.sqrt(rand());

      treePos[i3] = Math.cos(angle) * radius;
      treePos[i3 + 1] = y;
      treePos[i3 + 2] = Math.sin(angle) * radius;

      if (ornamentIndices.has(i)) {
        const pick = rand();
        if (pick < 0.42) {
          treeCol[i3] = 0.98; treeCol[i3 + 1] = 0.18; treeCol[i3 + 2] = 0.24;
        } else if (pick < 0.76) {
          treeCol[i3] = 0.22; treeCol[i3 + 1] = 0.62; treeCol[i3 + 2] = 1.0;
        } else {
          treeCol[i3] = 0.95; treeCol[i3 + 1] = 0.96; treeCol[i3 + 2] = 1.0;
        }
        treeSize[i] = 4.2 + rand() * 2.4;
      } else if (isGarland) {
        treeCol[i3] = 1.0; treeCol[i3 + 1] = 0.76; treeCol[i3 + 2] = 0.25;
        treeSize[i] = 3.2 + rand() * 1.8;
      } else {
        const brightness = 0.45 + 0.55 * (1 - hNorm * 0.35) * (0.65 + 0.35 * rand());
        const warmMix = rand();
        treeCol[i3] = 1.0 * brightness;
        treeCol[i3 + 1] = (0.52 + 0.26 * warmMix) * brightness;
        treeCol[i3 + 2] = (0.08 + 0.12 * warmMix) * brightness;
        treeSize[i] = 1.5 + rand() * 2.1;
      }
    }

    const u = rand() * 2 - 1;
    const phi = rand() * Math.PI * 2;
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const layer = i % 3;
    const baseRadius = layer === 0 ? 3.2 : layer === 1 ? 6.4 : 9.8;
    const rExp = baseRadius + (rand() - 0.5) * 1.4;
    expPos[i3] = s * Math.cos(phi) * rExp;
    expPos[i3 + 1] = 3.8 + u * rExp;
    expPos[i3 + 2] = s * Math.sin(phi) * rExp;

    expCol[i3] = treeCol[i3] * 1.05;
    expCol[i3 + 1] = treeCol[i3 + 1] * 0.95;
    expCol[i3 + 2] = Math.min(1, treeCol[i3 + 2] + (layer === 2 ? 0.25 : 0.05));

    const isCore = i < count * 0.16;
    if (isCore) {
      const cr = Math.pow(rand(), 1.8) * 1.4;
      const ca = rand() * Math.PI * 2;
      const cy = (rand() - 0.5) * 0.9;
      nebPos[i3] = Math.cos(ca) * cr;
      nebPos[i3 + 1] = 3.8 + cy;
      nebPos[i3 + 2] = Math.sin(ca) * cr;
      nebCol[i3] = 1.0; nebCol[i3 + 1] = 0.84; nebCol[i3 + 2] = 0.42;
    } else {
      const arm = i % 3;
      const armBaseAngle = (arm * Math.PI * 2) / 3;
      const dist = Math.pow(rand(), 0.72) * 7.8;
      const twist = dist * 0.75;
      const spread = (rand() - 0.5) * (0.45 + dist * 0.09);
      const angle = armBaseAngle + twist + spread;
      nebPos[i3] = Math.cos(angle) * dist;
      nebPos[i3 + 1] = 3.8 + (rand() - 0.5) * (1.5 - dist * 0.11);
      nebPos[i3 + 2] = Math.sin(angle) * dist;

      const mix = rand();
      if (mix < 0.42) {
        nebCol[i3] = 1.0; nebCol[i3 + 1] = 0.74; nebCol[i3 + 2] = 0.22;
      } else if (mix < 0.8) {
        nebCol[i3] = 0.25; nebCol[i3 + 1] = 0.65; nebCol[i3 + 2] = 1.0;
      } else {
        nebCol[i3] = 0.95; nebCol[i3 + 1] = 0.97; nebCol[i3 + 2] = 1.0;
      }
    }

    const t = rand() * Math.PI * 2;
    const isContour = i % 5 !== 0;
    const volScale = isContour ? 0.94 + rand() * 0.08 : Math.pow(rand(), 0.55) * 0.92;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    const hz = (rand() - 0.5) * (isContour ? 1.4 : 5.2) * volScale;
    const scale = 0.29 * volScale;

    heartPos[i3] = hx * scale;
    heartPos[i3 + 1] = 4.1 + hy * scale;
    heartPos[i3 + 2] = hz;

    heartCol[i3] = 1.0;
    heartCol[i3 + 1] = isContour ? 0.45 + rand() * 0.35 : 0.28 + rand() * 0.25;
    heartCol[i3 + 2] = isContour ? 0.42 + rand() * 0.35 : 0.22;
  }

  return {
    positionsByShape: {
      [SHAPE_IDS.TREE]: treePos,
      [SHAPE_IDS.EXPLOSION]: expPos,
      [SHAPE_IDS.NEBULA]: nebPos,
      [SHAPE_IDS.HEART]: heartPos
    },
    colorsByShape: {
      [SHAPE_IDS.TREE]: treeCol,
      [SHAPE_IDS.EXPLOSION]: expCol,
      [SHAPE_IDS.NEBULA]: nebCol,
      [SHAPE_IDS.HEART]: heartCol
    },
    treeSize,
    treePhase
  };
}
