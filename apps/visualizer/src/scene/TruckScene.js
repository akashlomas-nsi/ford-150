import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { FOCUS_PRESETS } from '../focusDefaults.js';
import { loadTruck } from './TruckLoader.js';
import { TruckMaterials } from './TruckMaterials.js';
import { TruckLift } from './TruckLift.js';

export class TruckScene {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.focusPresets = { ...FOCUS_PRESETS };
    this.materials = null;
    this.lift = null;
    this.truckRoot = null;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.35;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x141518);
    this.scene.fog = new THREE.Fog(0x141518, 22, 55);

    const { width: viewW, height: viewH } = this._viewSize();
    const preset = this.focusPresets.default;
    this.camera = new THREE.PerspectiveCamera(38, viewW / viewH, 0.1, 120);
    this.renderer.setSize(viewW, viewH, false);
    this.camera.position.set(...preset.position);

    this.controls = new OrbitControls(this.camera, this.canvas);
    this.controls.target.set(...preset.target);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.minDistance = 3;
    this.controls.maxDistance = 22;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.update();

    this._keyLight = null;
    this._cabinLights = null;
    this._envMap = null;
    this._setupEnvironment();
    this._setupLights();
    this._setupGround();

    this._raf = 0;
    this.onResize = this.onResize.bind(this);
    window.addEventListener('resize', this.onResize);
  }

  _setupEnvironment() {
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    this._envMap = pmrem.fromScene(room).texture;
    this.scene.environment = this._envMap;
    room.dispose();
    pmrem.dispose();
  }

  _setupLights() {
    const ambient = new THREE.AmbientLight(0x2a2a30, 0.22);
    this.scene.add(ambient);

    const hemi = new THREE.HemisphereLight(0xe8e4dc, 0x2a2a2e, 0.65);
    this.scene.add(hemi);

    // Front-left key — primary shadow caster
    const key = new THREE.DirectionalLight(0xfff0dd, 1.85);
    key.position.set(8, 12, 6);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 40;
    key.shadow.camera.left = -10;
    key.shadow.camera.right = 10;
    key.shadow.camera.top = 10;
    key.shadow.camera.bottom = -10;
    key.shadow.bias = -0.00025;
    key.shadow.normalBias = 0.02;
    key.shadow.radius = 4;
    this.scene.add(key);
    this._keyLight = key;

    // Front-right fill
    const fill = new THREE.DirectionalLight(0xffe8d0, 0.7);
    fill.position.set(-5, 6, 5);
    this.scene.add(fill);

    // Rear rim — silhouette outline
    const rim = new THREE.DirectionalLight(0xa8c4e8, 0.85);
    rim.position.set(-4, 4, -9);
    this.scene.add(rim);

    // Soft top light for hood / roof catchlights
    const top = new THREE.DirectionalLight(0xf5f0e8, 0.45);
    top.position.set(0, 14, 0);
    this.scene.add(top);
  }

  _setupGround() {
    this._ground = new THREE.Mesh(
      new THREE.CircleGeometry(14, 72),
      new THREE.MeshStandardMaterial({
        color: 0x2c2e34,
        roughness: 0.92,
        metalness: 0.05,
      })
    );
    this._ground.rotation.x = -Math.PI / 2;
    this._ground.receiveShadow = true;
    this.scene.add(this._ground);

    this._ring = new THREE.Mesh(
      new THREE.RingGeometry(4.2, 4.32, 72),
      new THREE.MeshBasicMaterial({
        color: 0xe85d04,
        transparent: true,
        opacity: 0.4,
        side: THREE.DoubleSide,
      })
    );
    this._ring.rotation.x = -Math.PI / 2;
    this._ring.position.y = 0.01;
    this.scene.add(this._ring);
  }

  /**
   * @param {string} modelUrl
   * @param {(ratio: number) => void} [onProgress]
   */
  async load(modelUrl, onProgress) {
    const { root, partMap, focusPresets } = await loadTruck(modelUrl, onProgress);
    this.scene.add(root);
    this.truckRoot = root;
    this.partMap = partMap;
    this.focusPresets = focusPresets;
    this.materials = new TruckMaterials({ root, partMap });
    this.lift = new TruckLift(root);

    this._fitCamera(partMap.bounds);
    this._fitShadow(partMap.bounds);
    this._fitGround(partMap.bounds);
    this._setupCabinLights(partMap.bounds);
    return this;
  }

  /**
   * Soft interior dome + dash fill so leather color changes read clearly.
   * @param {{ center: THREE.Vector3, size: THREE.Vector3 }} bounds
   */
  _setupCabinLights(bounds) {
    if (this._cabinLights) {
      this.truckRoot?.remove(this._cabinLights);
      this._cabinLights = null;
    }

    const cx = bounds.center.x;
    const cy = bounds.center.y;
    const cz = bounds.center.z;
    const h = bounds.size.y;
    const depth = Math.max(bounds.size.z, 2);
    const dist = Math.max(h * 0.55, depth * 0.35, 2.5);

    const group = new THREE.Group();
    group.name = 'cabinLights';

    const dome = new THREE.PointLight(0xfff2e0, 1.25, dist * 1.15, 2);
    dome.position.set(cx, cy + h * 0.28, cz + depth * 0.02);
    dome.castShadow = false;
    group.add(dome);

    const dash = new THREE.PointLight(0xffe8cc, 0.55, dist * 0.95, 2);
    dash.position.set(cx, cy + h * 0.08, cz + depth * 0.18);
    dash.castShadow = false;
    group.add(dash);

    group.visible = false;
    this.truckRoot.add(group);
    this._cabinLights = group;
  }

  /**
   * @param {boolean} enabled
   */
  setCabinLightsEnabled(enabled) {
    if (this._cabinLights) this._cabinLights.visible = !!enabled;
  }

  /**
   * Raise body/chassis; wheels stay on the ground plane.
   * @param {0 | 3 | 5 | number} liftInches
   */
  applyLift(liftInches) {
    this.lift?.applyLift(liftInches);
  }

  _fitCamera(bounds) {
    const preset = this.focusPresets.default;
    this.camera.position.set(...preset.position);
    this.controls.target.set(...preset.target);
    const span = Math.max(bounds.size.x, bounds.size.z, 4);
    this.controls.minDistance = span * 0.45;
    this.controls.maxDistance = span * 3.2;
    this.controls.update();
  }

  _fitShadow(bounds) {
    if (!this._keyLight) return;
    const s = Math.max(bounds.size.x, bounds.size.z, 4) * 0.75;
    const cam = this._keyLight.shadow.camera;
    cam.left = -s;
    cam.right = s;
    cam.top = s;
    cam.bottom = -s;
    cam.far = s * 4;
    cam.updateProjectionMatrix();
    this._keyLight.position.set(s * 0.9, s * 1.2, s * 0.7);
  }

  _fitGround(bounds) {
    const r = Math.max(bounds.size.x, bounds.size.z, 4) * 1.4;
    if (this._ground) {
      this._ground.geometry.dispose();
      this._ground.geometry = new THREE.CircleGeometry(r, 72);
    }
    if (this._ring) {
      this._ring.geometry.dispose();
      const inner = r * 0.32;
      this._ring.geometry = new THREE.RingGeometry(inner, inner + 0.12, 72);
    }
  }

  /** Canvas CSS box size (respects bottom inset). */
  _viewSize() {
    const width = Math.max(1, this.canvas.clientWidth || window.innerWidth);
    const height = Math.max(
      1,
      this.canvas.clientHeight || Math.round(window.innerHeight * 0.9)
    );
    return { width, height };
  }

  start() {
    this.onResize();
    const tick = () => {
      this._raf = requestAnimationFrame(tick);
      this.controls.update();
      this.renderer.render(this.scene, this.camera);
    };
    tick();
  }

  stop() {
    cancelAnimationFrame(this._raf);
  }

  onResize() {
    const { width: w, height: h } = this._viewSize();
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
  }

  dispose() {
    this.stop();
    window.removeEventListener('resize', this.onResize);
    this.controls.dispose();
    if (this._envMap) {
      this._envMap.dispose();
      this._envMap = null;
    }
    this.scene.environment = null;
    this.renderer.dispose();
  }
}
