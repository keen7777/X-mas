import { SHAPE_IDS, SHAPE_LABELS } from '../config/constants.js';

export function createHud(root, { onSelectShape, onToggleCamera }) {
  root.innerHTML = `
    <style>
      .hud-panel {
        position: fixed; top: 14px; left: 14px; z-index: 20;
        display: flex; flex-direction: column; gap: 8px;
        padding: 12px 14px; border-radius: 14px;
        background: rgba(18, 18, 22, 0.58);
        backdrop-filter: blur(12px);
        border: 1px solid rgba(255, 214, 102, 0.25);
        color: #f6efe0; font-family: system-ui, -apple-system, sans-serif;
        max-width: calc(100vw - 28px);
      }
      .hud-row { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
      .hud-btn {
        background: rgba(255, 210, 87, 0.14);
        border: 1px solid rgba(255, 210, 87, 0.35);
        color: #ffe8a3; border-radius: 8px; padding: 6px 10px;
        font-size: 13px; cursor: pointer;
      }
      .hud-btn.active { background: rgba(255, 210, 87, 0.38); color: #fff; }
      .hud-note { font-size: 11px; opacity: 0.78; }
      .preview-box {
        position: fixed; right: 14px; bottom: 14px; z-index: 20;
        width: 148px; height: 111px; border-radius: 12px; overflow: hidden;
        background: rgba(10, 10, 12, 0.75);
        border: 1px solid rgba(255, 210, 87, 0.3);
        backdrop-filter: blur(8px);
      }
      .preview-box video, .preview-box canvas {
        position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
      }
      .preview-box video { transform: scaleX(-1); opacity: 0.45; }
      .letter-modal {
        position: fixed; inset: 0; z-index: 30; display: none;
        place-items: center; background: rgba(0, 0, 0, 0.65); padding: 16px;
      }
      .letter-modal.open { display: grid; }
      .letter-card {
        width: min(420px, 92vw); padding: 22px; border-radius: 16px;
        background: rgba(24, 20, 14, 0.92); color: #ffeec2;
        border: 1px solid rgba(255, 212, 102, 0.55); cursor: pointer;
      }
      @media (max-width: 640px) {
        .preview-box { width: 112px; height: 84px; }
      }
    </style>

    <div class="hud-panel">
      <div class="hud-row" id="shapeButtons"></div>
      <div class="hud-row">
        <button class="hud-btn" id="camBtn">开启本地摄像头</button>
        <span class="hud-note" id="statusText">快捷键 1/2/3/4 · 画面本地处理不上传</span>
      </div>
    </div>

    <div class="preview-box">
      <video id="camVideo" playsinline muted></video>
      <canvas id="camCanvas" width="160" height="120"></canvas>
    </div>

    <div class="letter-modal" id="letterModal">
      <div class="letter-card" id="letterCard">
        <div id="letterTo" style="font-size:13px;opacity:.8;"></div>
        <h3 id="letterTitle" style="margin:6px 0 12px;color:#ffd257;"></h3>
        <p id="letterBody" style="margin:0;line-height:1.7;"></p>
        <div style="margin-top:16px;font-size:12px;opacity:.65;">点击卡片收回</div>
      </div>
    </div>
  `;

  const btnsEl = root.querySelector('#shapeButtons');
  const btnMap = new Map();

  Object.values(SHAPE_IDS).forEach((id) => {
    const btn = document.createElement('button');
    btn.className = 'hud-btn';
    btn.textContent = `${id}. ${SHAPE_LABELS[id]}`;
    btn.onclick = () => onSelectShape(id);
    btnsEl.appendChild(btn);
    btnMap.set(id, btn);
  });

  const camBtn = root.querySelector('#camBtn');
  let camOn = false;
  camBtn.onclick = async () => {
    camOn = await onToggleCamera(!camOn);
    camBtn.textContent = camOn ? '关闭摄像头' : '开启本地摄像头';
    camBtn.classList.toggle('active', camOn);
  };

  const modal = root.querySelector('#letterModal');
  modal.onclick = () => modal.classList.remove('open');

  return {
    video: root.querySelector('#camVideo'),
    canvas: root.querySelector('#camCanvas'),
    setActiveShape(id) {
      btnMap.forEach((b, k) => b.classList.toggle('active', k === id));
    },
    setStatus(msg) {
      root.querySelector('#statusText').textContent = msg;
    },
    openEnvelope(env) {
      root.querySelector('#letterTo').textContent = env.to;
      root.querySelector('#letterTitle').textContent = env.title;
      root.querySelector('#letterBody').textContent = env.message;
      modal.classList.add('open');
    }
  };
}
