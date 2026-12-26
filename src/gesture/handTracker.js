import { FilesetResolver, HandLandmarker } from '@mediapipe/tasks-vision';
import { CONFIG, SHAPE_IDS } from '../config/constants.js';
import { OneEuroFilter } from './oneEuroFilter.js';

const CONNECTIONS = [
  [0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],
  [9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]
];

export class HandTracker {
  constructor(videoEl, previewCanvas, {
    onShapeGesture,
    onRotate,
    onZoom,
    onHandState,
    onDelegateReady
  }) {
    this.video = videoEl;
    this.canvas = previewCanvas;
    this.ctx = previewCanvas.getContext('2d');
    this.onShapeGesture = onShapeGesture;
    this.onRotate = onRotate;
    this.onZoom = onZoom;
    this.onHandState = onHandState;
    this.onDelegateReady = onDelegateReady;

    this.landmarker = null;
    this.activeDelegate = null;
    this.running = false;
    this.rafId = 0;

    this.xFilter = new OneEuroFilter(CONFIG.gesture.oneEuro);
    this.lastPalmX = null;

    this.candidateShape = null;
    this.consecutiveCount = 0;
    this.lastTriggerMs = 0;
    this.lastExplosionMs = 0;
  }

  async initOffline() {
    const vision = await FilesetResolver.forVisionTasks(CONFIG.mediapipe.wasmRoot);
    const delegates = ['GPU', 'CPU'];
    let lastError = null;

    for (const delegate of delegates) {
      try {
        this.landmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: CONFIG.mediapipe.modelAssetPath,
            delegate
          },
          runningMode: 'VIDEO',
          numHands: 1
        });
        this.activeDelegate = delegate;
        this.onDelegateReady?.(delegate);
        return delegate;
      } catch (err) {
        lastError = err;
        this.landmarker?.close?.();
        this.landmarker = null;
      }
    }

    throw lastError ?? new Error('MediaPipe HandLandmarker 初始化失败');
  }

  async start() {
    if (!this.landmarker) await this.initOffline();
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: 320, height: 240 },
      audio: false
    });
    this.video.srcObject = stream;
    await this.video.play();
    this.running = true;
    this._loop();
  }

  stop() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    const stream = this.video.srcObject;
    if (stream) stream.getTracks().forEach((t) => t.stop());
    this.video.srcObject = null;
    this.xFilter.reset();
    this.lastPalmX = null;
    this.candidateShape = null;
    this.consecutiveCount = 0;
    this.onHandState?.(false);
  }

  _classifyGesture(lm, nowMs) {
    const wrist = lm[0];
    const indexMcp = lm[5];
    const middleMcp = lm[9];
    const pinkyMcp = lm[17];

    const palmCenter = {
      x: (wrist.x + indexMcp.x + middleMcp.x + pinkyMcp.x) / 4,
      y: (wrist.y + indexMcp.y + middleMcp.y + pinkyMcp.y) / 4,
      z: (wrist.z + indexMcp.z + middleMcp.z + pinkyMcp.z) / 4
    };

    const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
    const palmScale = Math.max(dist(wrist, middleMcp), 1e-4);

    const tips = [8, 12, 16, 20];
    const avgTipDist = tips.reduce((s, idx) => s + dist(lm[idx], palmCenter), 0) / tips.length;
    const isFist = avgTipDist / palmScale < 0.92;

    const pinchDist = dist(lm[4], lm[8]) / palmScale;
    const pinchMidZ = (lm[4].z + lm[8].z) * 0.5;
    const pinchInFrontOfPalm = pinchMidZ < palmCenter.z - 0.015;
    const isPinch = !isFist && pinchDist < 0.34 && pinchInFrontOfPalm;

    const isOpenHand = !isFist && !isPinch && avgTipDist / palmScale > 1.48;

    if (isFist) return SHAPE_IDS.TREE;
    if (isOpenHand) {
      this.lastExplosionMs = nowMs;
      return SHAPE_IDS.EXPLOSION;
    }
    if (isPinch) {
      const withinExplosionWindow = nowMs - this.lastExplosionMs <= CONFIG.gesture.pinchAfterExplosionMs;
      return withinExplosionWindow ? SHAPE_IDS.NEBULA : SHAPE_IDS.HEART;
    }
    return null;
  }

  _drawPreview(lm) {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = '#ffd257';
    ctx.lineWidth = 1.5;

    for (const [a, b] of CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo((1 - lm[a].x) * w, lm[a].y * h);
      ctx.lineTo((1 - lm[b].x) * w, lm[b].y * h);
      ctx.stroke();
    }

    ctx.fillStyle = '#fff3c4';
    for (const p of lm) {
      ctx.beginPath();
      ctx.arc((1 - p.x) * w, p.y * h, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _loop() {
    if (!this.running) return;
    const now = performance.now();

    if (this.video.readyState >= 2 && this.landmarker) {
      const res = this.landmarker.detectForVideo(this.video, now);
      const lm = res.landmarks?.[0];

      if (lm) {
        this.onHandState?.(true);
        this._drawPreview(lm);

        const filteredX = this.xFilter.filter(lm[9].x, now);
        if (this.lastPalmX !== null) {
          const dx = this.lastPalmX - filteredX;
          if (Math.abs(dx) > CONFIG.gesture.rotDeadzone * 0.25) {
            this.onRotate?.(dx * CONFIG.gesture.rotSensitivity);
          }
        }
        this.lastPalmX = filteredX;

        const palmWidth = Math.hypot(lm[5].x - lm[17].x, lm[5].y - lm[17].y);
        const scaleFactor = 1 + (palmWidth - 0.16) * CONFIG.gesture.scaleSensitivity;
        this.onZoom?.(scaleFactor);

        const detected = this._classifyGesture(lm, now);
        if (detected) {
          if (detected === this.candidateShape) {
            this.consecutiveCount++;
          } else {
            this.candidateShape = detected;
            this.consecutiveCount = 1;
          }
          if (
            this.consecutiveCount >= CONFIG.gesture.consecutiveFrames &&
            now - this.lastTriggerMs >= CONFIG.gesture.cooldownMs
          ) {
            this.lastTriggerMs = now;
            this.consecutiveCount = 0;
            this.onShapeGesture?.(detected);
          }
        } else {
          this.consecutiveCount = 0;
        }
      } else {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.lastPalmX = null;
        this.xFilter.reset();
        this.onHandState?.(false);
      }
    }

    this.rafId = requestAnimationFrame(() => this._loop());
  }
}
