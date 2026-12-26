# Golden Noël · Christmas Tree

A static, bilingual Christmas experience using Vite, Three.js and MediaPipe Tasks Vision. English and German can be toggled instantly; the choice is remembered on the device. Golden letters hang at three different points around the tree, rotate with it and fade when they are on the far side.

## Run locally
Use Node.js 20+ (22 recommended).
```bash
npm ci
npm run dev
npm test
npm run build
npm run preview
```
Open the localhost URL printed by Vite. Camera access requires HTTPS or localhost.

## Deploy to GitHub Pages
1. Create a GitHub repository and push the contents of this project to its main branch, including the hidden .github directory.
2. In Settings → Pages → Build and deployment → Source select **GitHub Actions**.
3. Push to main or run the Deploy static Christmas Tree to GitHub Pages workflow in Actions.
4. Open the published Pages URL. Vite uses the relative base './', so it also works on project subpaths.
5. The dist directory from npm run build can alternatively be deployed to any static web server.

## Controls
- Fist / 1: Christmas tree; open hand / 2: stardust burst.
- Open hand followed by a pinch within 2.5 seconds / 3: spiral nebula; otherwise pinch / 4: heart.
- Hold the same gesture for six recognition frames; after a trigger there is a 1.1-second cooldown.
- Move your hand sideways to rotate; change its apparent size to zoom. One Euro filtering and a dead zone reduce jitter; zoom returns slowly when the hand disappears.
- Without the camera, use form buttons, keys 1–4, drag, scroll, or touch pinch.
- Turn the tree to find all three letters. Click or tap a golden envelope to open it. Close with the fold button, the close button, the backdrop, or Esc.

## Personalize the letters
Edit `src/config/letters.js`. Each letter has an `en` and `de` object containing `name`, `title`, `message` and `signature`. Replace the three sample letters with your own translations.
**GitHub Pages is a public static site: anyone downloading the site assets can view letter contents. Do not include genuinely confidential messages or sensitive personal information.**

## Local processing and graphics
- The 18,000 particles use one BufferGeometry / Points / ShaderMaterial batch in WebGL 2, with a separate Bloom postprocessing pass.
- The envelope button overlays use mathematically projected 3D anchors, matched to the particle renderer’s rotation, zoom and perspective. They do not add particle draw calls.
- Browsers without WebGL 2 use the same coordinates and spring animation projected onto Canvas 2D (not a single-draw-call GPU renderer).
- Model and WASM are local static assets, with no CDN at inference time. The first website visit still requires downloading site assets; the entire project can be hosted locally.
- Camera frames are processed locally, never recorded or uploaded. No microphone permission is requested. Turning off the camera stops its video tracks.
- The bundled model is Google's official MediaPipe Hand Landmarker float16/1: https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task. WASM is copied from the pinned npm package during install/build.

## Code layout
- `src/scene/`: particle targets, WebGL and Canvas renderers, shaders and 3D ornament projection.
- `src/animation/`: damping, velocity and spring integration.
- `src/gesture/`: local MediaPipe model, gesture gate, One Euro filtering.
- `src/ui/`: localized controls, camera preview, tree envelopes and letter dialog.
- `src/config/`: modes, gesture settings, bilingual text and letter contents.
- `test/`: particle, animation, gesture, projection and translation tests.
