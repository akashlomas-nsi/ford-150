/** @typedef {'default'|'front'|'hood'|'cabin'|'wheels'|'bed'|'rear'} FocusKey */

/**
 * @typedef {object} VisualFinish
 * @property {number} roughness
 * @property {number} metalness
 */

/**
 * @typedef {object} VisualSwatch
 * @property {string|null} hex
 * @property {number} [metalness]
 * @property {number} [roughness]
 */

/**
 * Catalog-agnostic visual configuration (no prices).
 * @typedef {object} VisualConfig
 * @property {{ hex: string, finish: VisualFinish }} paint
 * @property {{ mode: string, carbonOn: boolean }} trim
 * @property {VisualSwatch} caliper
 * @property {VisualSwatch} rim
 * @property {VisualSwatch} tire
 * @property {VisualSwatch} leather
 * @property {VisualSwatch} suspension
 * @property {number} liftInches
 * @property {string[]} bodyOptionIds
 */

/**
 * @typedef {object} VisualizerReadyDetail
 * @property {{ lift?: boolean }} [capabilities]
 */

/**
 * @typedef {object} VehicleVisualizerPort
 * @property {(options: { modelUrl: string }) => Promise<void>} init
 * @property {(config: VisualConfig) => void} setConfig
 * @property {(key: FocusKey, duration?: number) => void} focus
 * @property {(enabled: boolean) => void} setCabinLights
 * @property {() => void} dispose
 * @property {(event: string, handler: (detail: unknown) => void) => () => void} on
 */

export const PROTOCOL = 'ford-visualizer';
export const PROTOCOL_VERSION = 1;

export const VISUALIZER_ELEMENT = 'vehicle-visualizer';

export const VISUALIZER_EVENTS = Object.freeze({
  progress: 'progress',
  ready: 'ready',
  configApplied: 'configApplied',
  error: 'error',
  /** Reserved — orbit / camera may emit later */
  viewChanged: 'viewChanged',
});

/** DOM CustomEvent names mirrored by the custom element */
export const VISUALIZER_DOM_EVENTS = Object.freeze({
  progress: 'vehicle-visualizer:progress',
  ready: 'vehicle-visualizer:ready',
  configApplied: 'vehicle-visualizer:configApplied',
  error: 'vehicle-visualizer:error',
  viewChanged: 'vehicle-visualizer:viewChanged',
});

export const FOCUS_KEYS = Object.freeze([
  'default',
  'front',
  'hood',
  'cabin',
  'wheels',
  'bed',
  'rear',
]);
