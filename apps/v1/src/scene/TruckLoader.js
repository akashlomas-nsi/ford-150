import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { VEHICLE } from '../data/config.js';
import { buildPartMap, focusPresetsFromBounds } from './PartMap.js';

/**
 * Load, normalize, and map the Raptor GLB.
 * @param {(ratio: number) => void} [onProgress]
 */
export async function loadTruck(onProgress) {
  const loader = new GLTFLoader();

  const gltf = await new Promise((resolve, reject) => {
    loader.load(
      VEHICLE.modelUrl,
      resolve,
      (ev) => {
        if (ev.total > 0) onProgress?.(ev.loaded / ev.total);
        else onProgress?.(0.5);
      },
      reject
    );
  });

  const root = gltf.scene;
  root.name = 'f150-raptor-r';

  // Shadows + double-sided paint readiness
  root.traverse((obj) => {
    if (!obj.isMesh) return;
    obj.castShadow = true;
    obj.receiveShadow = true;
    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (!m) continue;
      m.side = THREE.FrontSide;
      if ('envMapIntensity' in m) m.envMapIntensity = 1.1;
    }
  });

  // Normalize: center XZ, sit on ground, scale if absurd
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  // Target ~5.5m length class vehicle
  let scale = 1;
  if (maxDim > 20) scale = 5.5 / maxDim;
  else if (maxDim < 1.5) scale = 5.5 / maxDim;
  if (scale !== 1) root.scale.setScalar(scale);

  box.setFromObject(root);
  box.getSize(size);
  box.getCenter(center);
  root.position.x -= center.x;
  root.position.z -= center.z;
  root.position.y -= box.min.y;

  const partMap = buildPartMap(root);
  const focusPresets = focusPresetsFromBounds(partMap.bounds);

  if (import.meta.env.DEV) {
    console.info('[ford] PartMap', partMap.debug);
  }

  return { root, partMap, focusPresets, animations: gltf.animations ?? [] };
}
