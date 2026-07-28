import {
  VISUALIZER_ELEMENT,
  VISUALIZER_EVENTS,
  VISUALIZER_DOM_EVENTS,
} from '@ford/visualizer-contract';
import { VisualizerController } from './VisualizerController.js';

/**
 * In-page visualizer plug surface. Implements VehicleVisualizerPort.
 */
export class VehicleVisualizerElement extends HTMLElement {
  constructor() {
    super();
    /** @type {VisualizerController | null} */
    this._controller = null;
    /** @type {Array<() => void>} */
    this._unsubs = [];
  }

  connectedCallback() {
    if (this._controller) return;

    this.style.display = 'block';
    this.style.width = '100%';
    this.style.height = '100%';
    this.style.position = 'relative';

    const canvas = document.createElement('canvas');
    canvas.style.display = 'block';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.touchAction = 'none';
    this.appendChild(canvas);

    this._controller = new VisualizerController(canvas);

    for (const [key, domName] of Object.entries(VISUALIZER_DOM_EVENTS)) {
      const eventKey = VISUALIZER_EVENTS[key] ?? key;
      const unsub = this._controller.on(eventKey, (detail) => {
        this.dispatchEvent(
          new CustomEvent(domName, {
            detail,
            bubbles: true,
            composed: true,
          })
        );
      });
      this._unsubs.push(unsub);
    }
  }

  disconnectedCallback() {
    for (const unsub of this._unsubs) unsub();
    this._unsubs = [];
    this._controller?.dispose();
    this._controller = null;
  }

  /** @param {{ modelUrl: string }} options */
  init(options) {
    return this._ensure().init(options);
  }

  /** @param {import('@ford/visualizer-contract').VisualConfig} config */
  setConfig(config) {
    this._ensure().setConfig(config);
  }

  /** @param {string} key @param {number} [duration] */
  focus(key, duration) {
    this._ensure().focus(key, duration);
  }

  /** @param {boolean} enabled */
  setCabinLights(enabled) {
    this._ensure().setCabinLights(enabled);
  }

  dispose() {
    this._controller?.dispose();
  }

  /**
   * @param {string} event
   * @param {(detail: unknown) => void} handler
   */
  on(event, handler) {
    return this._ensure().on(event, handler);
  }

  _ensure() {
    if (!this._controller) {
      throw new Error('vehicle-visualizer is not connected');
    }
    return this._controller;
  }
}

export function registerVehicleVisualizer() {
  if (!customElements.get(VISUALIZER_ELEMENT)) {
    customElements.define(VISUALIZER_ELEMENT, VehicleVisualizerElement);
  }
  return VISUALIZER_ELEMENT;
}

registerVehicleVisualizer();

export { VisualizerController };
