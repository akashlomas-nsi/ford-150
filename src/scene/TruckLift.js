import * as THREE from 'three';

/** Meters per inch after TruckLoader normalize (scene units ≈ meters). Adjust if model scale differs. */
export const INCH_TO_SCENE_UNIT = 0.0254;

/**
 * Wheel / tire assembly roots on the F-150 Sketchfab GLB (flat under RootNode).
 * Names may be prefixed (e.g. "Raptor:Ani_Wheel_FL82").
 */
const WHEEL_ROOT_PATTERNS = [
  /ani_wheel_fl\d*$/i,
  /ani_wheel_br\d*$/i,
  /ani_wheel_bl\d*$/i,
  /ani_disc_scale_fr\d*$/i,
  /ani_wheel_caliper_[a-z]{2}\d*$/i,
];

/**
 * Fallback leaf matches when assembly parents are missing (merged or renamed assets).
 */
const WHEEL_LEAF_PATTERNS = [/tire/i, /rim_t/i, /_hub_/i, /wheel_caliper/i, /caliper/i];

function isWheelRootName(name) {
  const n = name || '';
  // Prefer assembly roots only — exclude mesh leaves like Ani_Wheel_FL82_tire_0
  if (/_(tire|breaks|hub|rim)/i.test(n)) return false;
  return WHEEL_ROOT_PATTERNS.some((re) => re.test(n));
}

function isWheelLeafName(name) {
  return WHEEL_LEAF_PATTERNS.some((re) => re.test(name || ''));
}

/**
 * Prefer the densest Object3D child under root (Sketchfab RootNode).
 * @param {THREE.Object3D} root
 */
function findPartsParent(root) {
  let best = root;
  let bestCount = root.children.length;

  root.traverse((obj) => {
    if (obj === root) return;
    if (obj.children.length > bestCount) {
      best = obj;
      bestCount = obj.children.length;
    }
  });

  return best;
}

/**
 * Collect top-level wheel assemblies under partsParent.
 * @param {THREE.Object3D} partsParent
 * @returns {THREE.Object3D[]}
 */
function collectWheelAssemblies(partsParent) {
  const byRoot = partsParent.children.filter((c) => isWheelRootName(c.name || ''));
  if (byRoot.length > 0) return byRoot;

  // Fallback: climb from tire/rim meshes to their partsParent child
  const assemblies = new Set();
  partsParent.traverse((obj) => {
    if (!obj.isMesh) return;
    if (!isWheelLeafName(obj.name || '')) return;
    let cur = obj;
    while (cur.parent && cur.parent !== partsParent) cur = cur.parent;
    if (cur.parent === partsParent) assemblies.add(cur);
  });
  return [...assemblies];
}

/**
 * Split truck into bodyGroup + wheelGroup and apply suspension lift (body up, wheels grounded).
 */
export class TruckLift {
  /**
   * @param {THREE.Object3D} root — normalized truck root from loadTruck
   */
  constructor(root) {
    this.root = root;
    this.bodyGroup = null;
    this.wheelGroup = null;
    this.originalBodyY = 0;
    /** @type {{ obj: THREE.Object3D, y: number }[]} */
    this.originalWheelPositions = [];
    this._ready = false;
    this._mergedWarning = false;

    this._buildGroups();
  }

  get ready() {
    return this._ready;
  }

  _buildGroups() {
    const partsParent = findPartsParent(this.root);
    const wheelAssemblies = collectWheelAssemblies(partsParent);

    if (wheelAssemblies.length === 0) {
      this._mergedWarning = true;
      console.warn(
        '[ford] Accurate suspension lift requires separate body and wheel meshes. ' +
          'This model appears merged or wheel nodes were not found — lift is disabled.'
      );
      return;
    }

    const bodyGroup = new THREE.Group();
    bodyGroup.name = 'bodyGroup';
    const wheelGroup = new THREE.Group();
    wheelGroup.name = 'wheelGroup';

    // Insert groups under the same parent as the part siblings
    partsParent.add(bodyGroup);
    partsParent.add(wheelGroup);

    const wheelSet = new Set(wheelAssemblies);
    const siblings = [...partsParent.children].filter(
      (c) => c !== bodyGroup && c !== wheelGroup
    );

    for (const child of siblings) {
      if (wheelSet.has(child)) {
        wheelGroup.attach(child);
      } else {
        bodyGroup.attach(child);
      }
    }

    this.bodyGroup = bodyGroup;
    this.wheelGroup = wheelGroup;
    this.originalBodyY = bodyGroup.position.y;
    this.originalWheelPositions = wheelGroup.children.map((obj) => ({
      obj,
      y: obj.position.y,
    }));
    this._ready = true;

    if (import.meta.env.DEV) {
      console.info('[ford] TruckLift', {
        wheels: this.originalWheelPositions.map((w) => w.obj.name),
        bodyChildren: bodyGroup.children.length,
      });
    }
  }

  /**
   * Raise body/chassis by lift inches; keep wheels on the ground plane.
   * Always resets from originals so repeated calls do not stack.
   * @param {0 | 3 | 5 | number} liftInches
   */
  applyLift(liftInches) {
    if (!this._ready || !this.bodyGroup) return;

    const inches = Number(liftInches) || 0;
    this.bodyGroup.position.y = this.originalBodyY + inches * INCH_TO_SCENE_UNIT;

    for (const { obj, y } of this.originalWheelPositions) {
      obj.position.y = y;
    }
  }
}
