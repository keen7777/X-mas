// Bundle the installed WASM files into public/ so no CDN is contacted at runtime.
import { cp, mkdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const source = path.join(root, 'node_modules/@mediapipe/tasks-vision/wasm');
const target = path.join(root, 'public/wasm');
await mkdir(target, { recursive: true });
await cp(source, target, { recursive: true, force: true });
try {
  await access(path.join(root, 'public/models/hand_landmarker.task'));
} catch {
  throw new Error('Missing local model: public/models/hand_landmarker.task. See README.md.');
}
console.log('Local MediaPipe WASM and HandLandmarker assets ready.');
