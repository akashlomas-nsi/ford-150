import * as THREE from 'three';

function matName(mat) {
  return (mat?.name || '').toLowerCase();
}

function objName(obj) {
  return (obj?.name || '').toLowerCase();
}

function collectMats(mesh, into) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  for (const m of mats) {
    if (m && !into.has(m)) into.add(m);
  }
}

function matchesAny(name, patterns) {
  return patterns.some((p) => name.includes(p));
}

/**
 * Walk a loaded GLB and classify materials / mesh groups for the configurator.
 * @param {THREE.Object3D} root
 */
export function buildPartMap(root) {
  /** @type {Set<THREE.Material>} */
  const paintMats = new Set();
  /** @type {Set<THREE.Material>} */
  const matteBodyMats = new Set();
  /** @type {Set<THREE.Material>} */
  const trimMats = new Set();
  /** @type {Set<THREE.Material>} */
  const logoMats = new Set();
  /** @type {Set<THREE.Material>} */
  const carbonMats = new Set();
  /** @type {Set<THREE.Material>} */
  const brakeMats = new Set();
  /** @type {Set<THREE.Material>} */
  const rimMats = new Set();
  /** @type {Set<THREE.Material>} */
  const tireMats = new Set();
  /** @type {Set<THREE.Material>} */
  const hubMats = new Set();
  /** @type {Set<THREE.Material>} */
  const grilleMats = new Set();
  /** @type {Set<THREE.Material>} */
  const suspensionMats = new Set();
  /** @type {Set<THREE.Material>} */
  const leatherMats = new Set();
  /** @type {Set<THREE.Material>} */
  const lightMats = new Set();

  /** @type {Record<string, Set<THREE.Object3D>>} */
  const partSets = {
    mirrors: new Set(),
    sideSkirts: new Set(),
    bumperF: new Set(),
    bumperB: new Set(),
    exhaust: new Set(),
    hood: new Set(),
    trunk: new Set(),
    fenderF: new Set(),
    fenderB: new Set(),
    lightF: new Set(),
    lightB: new Set(),
    calipers: new Set(),
    tires: new Set(),
    rims: new Set(),
    hubs: new Set(),
    engine: new Set(),
  };

  const meshNames = new Set();
  const materialNames = new Set();

  root.traverse((obj) => {
    if (!obj.isMesh) return;
    meshNames.add(obj.name || '(unnamed)');

    const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
    for (const m of mats) {
      if (m?.name) materialNames.add(m.name);
    }

    const n = objName(obj);

    for (const m of mats) {
      if (!m) continue;
      const mn = matName(m);
      if (mn.includes('paaint') || mn.includes('paint')) paintMats.add(m);
      else if (mn.includes('raptormat')) matteBodyMats.add(m);
      else if (mn.includes('caarbon') || mn.includes('carbon')) carbonMats.add(m);
      else if (mn.includes('break') || mn.includes('brake')) brakeMats.add(m);
      else if (mn.includes('rim')) rimMats.add(m);
      else if (mn === 'tire' || mn.includes('tire')) tireMats.add(m);
      else if (mn.includes('grille') || mn.includes('grid')) grilleMats.add(m);
      else if (mn.includes('suspension')) suspensionMats.add(m);
      else if (mn.includes('leather')) leatherMats.add(m);
      else if (mn === 'light' || (mn.includes('light') && !mn.includes('glass'))) lightMats.add(m);
      else if (mn.includes('logo')) logoMats.add(m);
      else if (
        mn.includes('exhaust') ||
        mn.includes('metal_eng')
      ) {
        trimMats.add(m);
      }
    }

    if (n.includes('paaint') || n.includes('paint')) {
      collectMats(obj, paintMats);
    }

    // Wheel mesh splits
    if (matchesAny(n, ['wheel_caliper', 'caliper']) || (n.includes('breaks') && n.includes('wheel'))) {
      partSets.calipers.add(obj);
      collectMats(obj, brakeMats);
    }
    if (n.includes('tire')) {
      partSets.tires.add(obj);
      collectMats(obj, tireMats);
    }
    if (n.includes('rim_t') || (n.includes('rim') && !n.includes('prime'))) {
      partSets.rims.add(obj);
      collectMats(obj, rimMats);
    }
    if (n.includes('hub')) {
      partSets.hubs.add(obj);
      collectMats(obj, hubMats);
    }

    if (matchesAny(n, ['sidemirror', 'side_mirror'])) {
      partSets.mirrors.add(obj);
    }
    if (matchesAny(n, ['sideskirt', 'side_skirt', 'sideskirts'])) {
      partSets.sideSkirts.add(obj);
    }
    if (matchesAny(n, ['bumper_f', 'bumperf', 'sm_bumper_f'])) {
      partSets.bumperF.add(obj);
    }
    if (matchesAny(n, ['bumper_b', 'bumperb', 'sm_bumper_b'])) {
      partSets.bumperB.add(obj);
    }
    if (matchesAny(n, ['fender_f', 'fenderf', 'sm_fender_f'])) {
      partSets.fenderF.add(obj);
    }
    if (matchesAny(n, ['fender_b', 'fenderb', 'sm_fender_b'])) {
      partSets.fenderB.add(obj);
    }
    if (matchesAny(n, ['light_f', 'sm_light_f']) && !n.includes('glass')) {
      partSets.lightF.add(obj);
    }
    if (matchesAny(n, ['light_b', 'sm_light_b']) && !n.includes('glass')) {
      partSets.lightB.add(obj);
    }
    if (matchesAny(n, ['sk_exhaust']) && !n.includes('hood') && !n.includes('trunk')) {
      partSets.exhaust.add(obj);
    }
    if (matchesAny(n, ['sk_hood', 'hood_101'])) {
      partSets.hood.add(obj);
    }
    if (matchesAny(n, ['sk_trunk', 'trunk_101'])) {
      partSets.trunk.add(obj);
    }
    if (matchesAny(n, ['sm_engine', 'engine_101'])) {
      partSets.engine.add(obj);
    }
  });

  const originals = new Map();
  const allTracked = [
    ...paintMats,
    ...matteBodyMats,
    ...trimMats,
    ...logoMats,
    ...carbonMats,
    ...brakeMats,
    ...rimMats,
    ...tireMats,
    ...hubMats,
    ...grilleMats,
    ...suspensionMats,
    ...leatherMats,
    ...lightMats,
  ];
  for (const m of allTracked) {
    if (originals.has(m)) continue;
    originals.set(m, {
      color: m.color ? m.color.clone() : new THREE.Color(0xffffff),
      roughness: m.roughness ?? 0.5,
      metalness: m.metalness ?? 0.2,
      map: m.map ?? null,
    });
  }

  /** @type {Record<string, THREE.Object3D[]>} */
  const parts = {};
  for (const [key, set] of Object.entries(partSets)) {
    parts[key] = [...set];
  }

  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  return {
    paintMats: [...paintMats],
    matteBodyMats: [...matteBodyMats],
    trimMats: [...trimMats],
    logoMats: [...logoMats],
    carbonMats: [...carbonMats],
    brakeMats: [...brakeMats],
    rimMats: [...rimMats],
    tireMats: [...tireMats],
    hubMats: [...hubMats],
    grilleMats: [...grilleMats],
    suspensionMats: [...suspensionMats],
    leatherMats: [...leatherMats],
    lightMats: [...lightMats],
    parts,
    originals,
    bounds: { box, size, center },
    debug: {
      meshCount: meshNames.size,
      materialNames: [...materialNames].sort(),
      partCounts: Object.fromEntries(
        Object.entries(parts).map(([k, v]) => [k, v.length])
      ),
      paintCount: paintMats.size,
      tireCount: tireMats.size,
      rimCount: rimMats.size,
      brakeCount: brakeMats.size,
      leatherCount: leatherMats.size,
    },
  };
}

/**
 * Pan camera + target so the subject sits farther right on screen.
 * @param {number[]} position
 * @param {number[]} target
 * @param {number} amount
 */
function shiftFramingRight(position, target, amount) {
  const fx = target[0] - position[0];
  const fz = target[2] - position[2];
  // right = normalize(cross(up, forward)) on XZ
  let rx = fz;
  let rz = -fx;
  const rLen = Math.hypot(rx, rz) || 1;
  rx /= rLen;
  rz /= rLen;
  // Move camera right → subject appears further right (clears left sidebar)
  position[0] += rx * amount;
  position[2] += rz * amount;
  target[0] += rx * amount;
  target[2] += rz * amount;
}

/**
 * Build focus presets from model bounding box (Y-up).
 * @param {{ size: THREE.Vector3, center: THREE.Vector3 }} bounds
 */
export function focusPresetsFromBounds({ size, center }) {
  const cx = center.x;
  const cy = center.y;
  const cz = center.z;
  const len = Math.max(size.x, size.z, 4);
  const h = Math.max(size.y, 1.5);
  // ~85% of original framing size; still clears bottom UI.
  const dist = len * 1.22;
  const rightShift = dist * 0.1;

  /** @param {number[]} position @param {number[]} target @param {number} distance */
  const frame = (position, target, distance) => {
    shiftFramingRight(position, target, rightShift);
    return { position, target, distance };
  };

  return {
    default: frame(
      [cx + dist * 0.56, cy + h * 0.88, cz + dist * 0.71],
      [cx, cy * 0.88, cz],
      dist
    ),
    front: frame(
      [cx + dist * 0.36, cy + h * 0.56, cz + dist * 0.86],
      [cx, cy * 0.91, cz + size.z * 0.25],
      dist * 0.75
    ),
    hood: frame(
      [cx + dist * 0.255, cy + h * 0.96, cz + dist * 0.455],
      [cx, cy + h * 0.35, cz + size.z * 0.15],
      dist * 0.55
    ),
    cabin: frame(
      [cx + dist * 0.66, cy + h * 0.71, cz + dist * 0.255],
      [cx, cy + h * 0.25, cz],
      dist * 0.65
    ),
    wheels: frame(
      [cx + dist * 0.56, cy + h * 0.21, cz + dist * 0.36],
      [cx + size.x * 0.2, cy * 0.36, cz + size.z * 0.15],
      dist * 0.5
    ),
    bed: frame(
      [cx - dist * 0.455, cy + h * 0.81, cz - dist * 0.555],
      [cx, cy + h * 0.3, cz - size.z * 0.2],
      dist * 0.7
    ),
    rear: frame(
      [cx - dist * 0.51, cy + h * 0.56, cz - dist * 0.76],
      [cx, cy * 0.88, cz - size.z * 0.3],
      dist * 0.7
    ),
  };
}
