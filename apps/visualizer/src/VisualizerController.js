import { TruckScene } from './scene/TruckScene.js';
import { FocusCamera } from './scene/FocusCamera.js';
import { VISUALIZER_EVENTS } from '@ford/visualizer-contract';

/**
 * Implements VehicleVisualizerPort against TruckScene.
 */
export class VisualizerController {
  /**
   * @param {HTMLCanvasElement} canvas
   */
  constructor(canvas) {
    this.canvas = canvas;
    this.scene = new TruckScene(canvas);
    this.focusCamera = new FocusCamera(this.scene);
    /** @type {Map<string, Set<(detail: unknown) => void>>} */
    this._listeners = new Map();
    this._started = false;
  }

  /**
   * @param {string} event
   * @param {unknown} detail
   */
  _emit(event, detail) {
    const set = this._listeners.get(event);
    if (set) {
      for (const fn of set) fn(detail);
    }
  }

  /**
   * @param {string} event
   * @param {(detail: unknown) => void} handler
   */
  on(event, handler) {
    if (!this._listeners.has(event)) this._listeners.set(event, new Set());
    this._listeners.get(event).add(handler);
    return () => this._listeners.get(event)?.delete(handler);
  }

  /**
   * @param {{ modelUrl: string }} options
   */
  async init(options) {
    const modelUrl = options?.modelUrl;
    if (!modelUrl) {
      const err = { code: 'invalid_init', message: 'modelUrl is required' };
      this._emit(VISUALIZER_EVENTS.error, err);
      throw new Error(err.message);
    }

    try {
      await this.scene.load(modelUrl, (ratio) => {
        this._emit(VISUALIZER_EVENTS.progress, { ratio });
      });

      if (!this._started) {
        this.scene.start();
        this._started = true;
      }

      this._emit(VISUALIZER_EVENTS.ready, {
        capabilities: { lift: !!this.scene.lift?.ready },
      });
    } catch (e) {
      const err = {
        code: 'load_failed',
        message: e instanceof Error ? e.message : String(e),
      };
      this._emit(VISUALIZER_EVENTS.error, err);
      throw e;
    }
  }

  /**
   * @param {import('@ford/visualizer-contract').VisualConfig} config
   */
  setConfig(config) {
    try {
      this.scene.materials?.applyVisualConfig(config);
      this.scene.applyLift?.(config.liftInches);
      this._emit(VISUALIZER_EVENTS.configApplied, {});
    } catch (e) {
      this._emit(VISUALIZER_EVENTS.error, {
        code: 'config_failed',
        message: e instanceof Error ? e.message : String(e),
      });
    }
  }

  /**
   * @param {string} key
   * @param {number} [duration]
   */
  focus(key, duration = 1.1) {
    this.focusCamera.focus(key, duration);
  }

  /**
   * @param {boolean} enabled
   */
  setCabinLights(enabled) {
    this.scene.setCabinLightsEnabled(enabled);
  }

  dispose() {
    this.scene.dispose();
    this._listeners.clear();
    this._started = false;
  }
}
