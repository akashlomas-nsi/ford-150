import {
  VISUALIZER_ELEMENT,
  VISUALIZER_EVENTS,
} from '@ford/visualizer-contract';

/**
 * Loads the visualizer embed and returns a VehicleVisualizerPort instance.
 */
export class VisualizerHost {
  /**
   * @param {HTMLElement} container
   * @param {{ entryUrl?: string }} [options]
   */
  constructor(container, options = {}) {
    this.container = container;
    this.entryUrl = options.entryUrl ?? import.meta.env.VITE_VISUALIZER_ENTRY ?? '';
    /** @type {import('@ford/visualizer-contract').VehicleVisualizerPort | null} */
    this.port = null;
    /** @type {HTMLElement | null} */
    this.element = null;
  }

  async mount() {
    if (this.entryUrl) {
      await import(/* @vite-ignore */ this.entryUrl);
    } else {
      await import('../../visualizer/src/embed.js');
    }

    const el = document.createElement(VISUALIZER_ELEMENT);
    el.className = 'ford-visualizer-el';
    this.container.replaceChildren(el);
    this.element = el;
    this.port = /** @type {import('@ford/visualizer-contract').VehicleVisualizerPort} */ (el);
    return this.port;
  }

  /**
   * @param {string} event
   * @param {(detail: unknown) => void} handler
   */
  on(event, handler) {
    if (!this.port) throw new Error('VisualizerHost not mounted');
    return this.port.on(event, handler);
  }

  /**
   * @param {{ modelUrl: string }} options
   */
  init(options) {
    if (!this.port) throw new Error('VisualizerHost not mounted');
    return this.port.init(options);
  }

  /** @param {import('@ford/visualizer-contract').VisualConfig} config */
  setConfig(config) {
    this.port?.setConfig(config);
  }

  /** @param {string} key @param {number} [duration] */
  focus(key, duration) {
    this.port?.focus(key, duration);
  }

  /** @param {boolean} enabled */
  setCabinLights(enabled) {
    this.port?.setCabinLights(enabled);
  }

  dispose() {
    this.port?.dispose();
    this.port = null;
    this.element = null;
    this.container.replaceChildren();
  }
}

export { VISUALIZER_EVENTS };
