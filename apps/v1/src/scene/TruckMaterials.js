import * as THREE from 'three';
import { BODY_TOGGLES, getFinish } from '../data/config.js';

const BLACKOUT = new THREE.Color(0x121212);
const CHROME = new THREE.Color(0xd0d4d8);
const CARBON = new THREE.Color(0x1c1c1e);

/**
 * Apply paint, finish, wheels, trim, interior, and body toggles to PartMap.
 */
export class TruckMaterials {
  /**
   * @param {{ root: import('three').Object3D, partMap: ReturnType<import('./PartMap.js').buildPartMap> }} truck
   */
  constructor(truck) {
    this.root = truck.root;
    this.map = truck.partMap;
  }

  _restore(mat) {
    const o = this.map.originals.get(mat);
    if (!o) return;
    if (mat.color) mat.color.copy(o.color);
    mat.roughness = o.roughness;
    mat.metalness = o.metalness;
    if ('map' in mat) {
      mat.map = o.map;
      mat.needsUpdate = true;
    }
  }

  _restoreAll(list) {
    for (const m of list) this._restore(m);
  }

  _solidColor(mat, color, { roughness, metalness } = {}) {
    if (mat.map) {
      mat.map = null;
      mat.needsUpdate = true;
    }
    if (mat.color && color) mat.color.copy(color);
    if (roughness != null) mat.roughness = roughness;
    if (metalness != null) mat.metalness = metalness;
  }

  applyColorway(hex, finish) {
    const color = new THREE.Color(hex.startsWith('#') ? hex : `#${hex}`);

    for (const m of this.map.paintMats) {
      this._restore(m);
      this._solidColor(m, color, {
        roughness: finish.roughness,
        metalness: finish.metalness,
      });
    }

    for (const m of this.map.matteBodyMats) {
      this._restore(m);
      this._solidColor(m, color.clone().multiplyScalar(0.55), {
        roughness: Math.min(1, finish.roughness + 0.15),
        metalness: finish.metalness * 0.6,
      });
    }
  }

  applyTrim(trimMode, carbonOn) {
    this._restoreAll([
      ...this.map.trimMats,
      ...this.map.logoMats,
      ...this.map.grilleMats,
      ...this.map.carbonMats,
    ]);

    if (trimMode === 'blackout') {
      for (const m of [...this.map.trimMats, ...this.map.logoMats, ...this.map.grilleMats]) {
        this._solidColor(m, BLACKOUT, { metalness: 0.55, roughness: 0.45 });
      }
    } else if (trimMode === 'chrome') {
      for (const m of [...this.map.trimMats, ...this.map.logoMats, ...this.map.grilleMats]) {
        this._solidColor(m, CHROME, { metalness: 0.95, roughness: 0.18 });
      }
    }

    if (carbonOn) {
      for (const m of this.map.carbonMats) {
        this._solidColor(m, CARBON, { roughness: 0.35, metalness: 0.75 });
      }
      if (trimMode === 'stock') {
        for (const m of this.map.trimMats) {
          m.metalness = Math.max(m.metalness ?? 0, 0.65);
          m.roughness = Math.min(m.roughness ?? 0.5, 0.4);
        }
      }
    }
  }

  applyCalipers(caliper) {
    this._restoreAll(this.map.brakeMats);
    if (!caliper.hex) return;
    const color = new THREE.Color(caliper.hex);
    for (const m of this.map.brakeMats) {
      this._solidColor(m, color, { metalness: 0.35, roughness: 0.45 });
    }
  }

  applyRims(rim) {
    this._restoreAll([...this.map.rimMats, ...this.map.hubMats]);
    if (!rim.hex) return;
    const color = new THREE.Color(rim.hex);
    for (const m of this.map.rimMats) {
      this._solidColor(m, color, {
        metalness: rim.metalness ?? 0.7,
        roughness: rim.roughness ?? 0.35,
      });
    }
    // Hubs follow rim, slightly darker
    for (const m of this.map.hubMats) {
      this._solidColor(m, color.clone().multiplyScalar(0.7), {
        metalness: rim.metalness ?? 0.65,
        roughness: (rim.roughness ?? 0.35) + 0.1,
      });
    }
  }

  applyTires(tire) {
    this._restoreAll(this.map.tireMats);
    if (!tire.hex) return;
    const color = new THREE.Color(tire.hex);
    for (const m of this.map.tireMats) {
      this._solidColor(m, color, { metalness: 0, roughness: 0.95 });
    }
  }

  applyLeather(leather) {
    this._restoreAll(this.map.leatherMats);
    if (!leather.hex) return;
    const color = new THREE.Color(leather.hex);
    for (const m of this.map.leatherMats) {
      this._solidColor(m, color, { metalness: 0.05, roughness: 0.75 });
    }
  }

  applySuspension(suspension) {
    this._restoreAll(this.map.suspensionMats);
    if (!suspension.hex) return;
    const color = new THREE.Color(suspension.hex);
    for (const m of this.map.suspensionMats) {
      this._solidColor(m, color, { metalness: 0.5, roughness: 0.4 });
    }
  }

  applyBodyToggles(optionIds) {
    const selected = new Set(optionIds);
    for (const toggle of BODY_TOGGLES) {
      const objs = this.map.parts[toggle.part];
      if (!objs?.length) continue;
      const hide = selected.has(toggle.id);
      for (const obj of objs) obj.visible = !hide;
    }
  }

  /**
   * @param {ReturnType<import('../state/ConfiguratorStore.js').ConfiguratorStore['snapshot']>} snapshot
   */
  applySnapshot(snapshot) {
    const finish = snapshot.finish ?? getFinish(snapshot.finishId);
    this.applyColorway(snapshot.color.hex, finish);
    this.applyTrim(snapshot.trimMode, snapshot.carbonOn);
    this.applyCalipers(snapshot.caliper);
    this.applyRims(snapshot.rim);
    this.applyTires(snapshot.tire);
    this.applyLeather(snapshot.leather);
    this.applySuspension(snapshot.suspension);
    this.applyBodyToggles(snapshot.bodyOptionIds);
  }
}
