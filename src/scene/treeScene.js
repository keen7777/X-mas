import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { CONFIG, SHAPE_IDS } from '../config/constants.js';
import { SpringSystem } from '../animation/springSystem.js';
import { buildAllMorphTargets } from './morphTargets.js';

const DRAG_THRESHOLD_PX = 6;
const DRAG_ROT_SENSITIVITY = 0.0085;

const VERTEX_SHADER = `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vColor = aColor;
    vTwinkle = 0.72 + 0.28 * sin(uTime * 2.6 + aPhase);
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = clamp((aSize * uPixelRatio * 48.0) / max(-mvPosition.z, 1.0), 1.5, 24.0);
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord * 2.0 - 1.0;
    float d = length(uv);
    if (d > 1.0) discard;
    float core = smoothstep(0.55, 0.0, d);
    float halo = pow(1.0 - d, 2.2);
    vec3 col = vColor * (core * 1.15 + halo * 0.55) * vTwinkle;
    gl_FragColor = vec4(col, core * 0.95 + halo * 0.35);
  }
`;

export class TreeScene {
  constructor(container, { onSelectEnvelope, onContextStatus }) {
    this.container = container;
    this.onSelectEnvelope = onSelectEnvelope;
    this.onContextStatus = onContextStatus;
    this.currentShape = SHAPE_IDS.TREE;
    this.contextLost = false;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x000000);

    this.camera = new THREE.PerspectiveCamera(
      CONFIG.camera.fov,
      container.clientWidth / Math.max(container.clientHeight, 1),
      0.1,
      120
    );
    this.camera.position.set(0, 4.1, CONFIG.camera.defaultZ);
    this.targetZoom = CONFIG.camera.defaultZ;

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.domElement.style.touchAction = 'none';
    container.appendChild(this.renderer.domElement);

    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    this.morphData = buildAllMorphTargets(CONFIG.particleCount);
    this.spring = new SpringSystem(CONFIG.particleCount, CONFIG.spring);
    this.spring.setInitialPositions(this.morphData.positionsByShape[SHAPE_IDS.TREE]);

    this._buildSceneObjects();
    this._buildComposer();
    this._bindContextEvents();
    this._initPointerInteraction();

    this.targetRotY = 0;
    this.currentRotY = 0;
    this.time = 0;
  }

  _buildComposer() {
    const w = this.container.clientWidth;
    const h = Math.max(this.container.clientHeight, 1);

    this.composer?.dispose?.();
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(w, h),
      CONFIG.bloom.strength,
      CONFIG.bloom.radius,
      CONFIG.bloom.threshold
    );
    this.composer.addPass(this.bloomPass);
  }

  _buildSceneObjects() {
    if (this.points) {
      this.rootGroup.remove(this.points);
      this.points.geometry.dispose();
      this.material.dispose();
    }
    if (this.starTopper) {
      this.rootGroup.remove(this.starTopper);
    }
    if (this.envelopeMeshes?.length) {
      this.envelopeMeshes.forEach((m) => {
        this.rootGroup.remove(m);
        m.geometry.dispose();
        m.material.dispose();
      });
    }

    this._initParticles();
    this._initStarTopper();
    this._initEnvelopes();
    this.setShape(this.currentShape);
  }

  _bindContextEvents() {
    const canvas = this.renderer.domElement;

    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      this.contextLost = true;
      this.onContextStatus?.('lost');
    }, false);

    canvas.addEventListener('webglcontextrestored', () => {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this._buildSceneObjects();
      this._buildComposer();
      this.resize();
      this.contextLost = false;
      this.onContextStatus?.('restored');
    }, false);
  }

  _initParticles() {
    const count = CONFIG.particleCount;
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(this.spring.positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(
      new Float32Array(this.morphData.colorsByShape[this.currentShape]),
      3
    ));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(this.morphData.treeSize, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(this.morphData.treePhase, 1));

    this.material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: this.time },
        uPixelRatio: { value: this.renderer.getPixelRatio() }
      }
    });

    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.rootGroup.add(this.points);
  }

  _initStarTopper() {
    const starGroup = new THREE.Group();
    starGroup.position.set(0, 8.35, 0);

    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.45, 0),
      new THREE.MeshBasicMaterial({ color: 0xffcf48 })
    );
    starGroup.add(core);

    const rayMat = new THREE.MeshBasicMaterial({
      color: 0xffd86b,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending
    });
    const rayV = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 2.5), rayMat);
    const rayH = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 0.14), rayMat);
    starGroup.add(rayV, rayH);

    this.starTopper = starGroup;
    this.rootGroup.add(starGroup);
  }

  _initEnvelopes() {
    this.envelopeMeshes = [];
    const envGeo = new THREE.BoxGeometry(0.72, 0.46, 0.08);
    const envMat = new THREE.MeshBasicMaterial({ color: 0xffd257 });

    for (const item of CONFIG.envelopes) {
      const mesh = new THREE.Mesh(envGeo, envMat.clone());
      mesh.position.set(...item.position);
      mesh.userData.envelope = item;
      this.rootGroup.add(mesh);
      this.envelopeMeshes.push(mesh);
    }
  }

  _initPointerInteraction() {
    const canvas = this.renderer.domElement;
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let activePointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let movedBeyondThreshold = false;

    const pickEnvelope = (clientX, clientY) => {
      if (this.currentShape !== SHAPE_IDS.TREE) return;
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, this.camera);
      const hits = raycaster.intersectObjects(this.envelopeMeshes, false);
      if (hits.length > 0 && this.onSelectEnvelope) {
        this.onSelectEnvelope(hits[0].object.userData.envelope);
      }
    };

    canvas.addEventListener('pointerdown', (e) => {
      if (activePointerId !== null) return;
      activePointerId = e.pointerId;
      startX = lastX = e.clientX;
      startY = e.clientY;
      movedBeyondThreshold = false;
      canvas.setPointerCapture?.(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activePointerId) return;
      const totalDist = Math.hypot(e.clientX - startX, e.clientY - startY);
      if (totalDist > DRAG_THRESHOLD_PX) {
        movedBeyondThreshold = true;
      }
      if (movedBeyondThreshold) {
        const dx = e.clientX - lastX;
        this.targetRotY += dx * DRAG_ROT_SENSITIVITY;
      }
      lastX = e.clientX;
    });

    const finishPointer = (e, allowClick) => {
      if (e.pointerId !== activePointerId) return;
      canvas.releasePointerCapture?.(e.pointerId);
      const shouldOpen = allowClick && !movedBeyondThreshold;
      activePointerId = null;
      if (shouldOpen) {
        pickEnvelope(e.clientX, e.clientY);
      }
    };

    canvas.addEventListener('pointerup', (e) => finishPointer(e, true));
    canvas.addEventListener('pointercancel', (e) => finishPointer(e, false));
  }

  setShape(shapeId) {
    if (!this.morphData.positionsByShape[shapeId]) return;
    this.currentShape = shapeId;
    this.spring.setTargets(this.morphData.positionsByShape[shapeId]);

    const colorAttr = this.points.geometry.getAttribute('aColor');
    colorAttr.array.set(this.morphData.colorsByShape[shapeId]);
    colorAttr.needsUpdate = true;

    const showTreeExtras = shapeId === SHAPE_IDS.TREE;
    this.starTopper.visible = showTreeExtras;
    this.envelopeMeshes.forEach((m) => (m.visible = showTreeExtras));
  }

  addRotationDelta(deltaY) {
    this.targetRotY += deltaY;
  }

  setZoomScale(scaleFactor) {
    const clamped = THREE.MathUtils.clamp(scaleFactor, CONFIG.gesture.scaleMin, CONFIG.gesture.scaleMax);
    this.targetZoom = THREE.MathUtils.clamp(
      CONFIG.camera.defaultZ / clamped,
      CONFIG.camera.minZ,
      CONFIG.camera.maxZ
    );
  }

  resetZoom() {
    this.targetZoom = CONFIG.camera.defaultZ;
  }

  resize() {
    const w = this.container.clientWidth;
    const h = Math.max(this.container.clientHeight, 1);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.composer.setSize(w, h);
    this.material.uniforms.uPixelRatio.value = this.renderer.getPixelRatio();
  }

  update(dt) {
    if (this.contextLost) return;

    this.time += dt;
    this.spring.step(dt);

    const posAttr = this.points.geometry.getAttribute('position');
    posAttr.array.set(this.spring.positions);
    posAttr.needsUpdate = true;

    this.material.uniforms.uTime.value = this.time;

    this.targetRotY += dt * 0.14;
    this.currentRotY += (this.targetRotY - this.currentRotY) * Math.min(1, dt * 8);
    this.rootGroup.rotation.y = this.currentRotY;

    this.camera.position.z += (this.targetZoom - this.camera.position.z) * Math.min(1, dt * 6);

    if (this.starTopper.visible) {
      this.starTopper.rotation.y = this.time * 1.1;
      this.starTopper.children[1].lookAt(this.camera.position);
      this.starTopper.children[2].lookAt(this.camera.position);
    }

    this.composer.render();
  }
}
