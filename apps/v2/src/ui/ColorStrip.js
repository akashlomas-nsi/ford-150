import { COLORWAYS } from '../data/config.js';

export class ColorStrip {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ store }) {
    this.store = store;
    this.el = document.getElementById('ford-color-strip');
    this.render();
    store.subscribe(() => this.sync());
  }

  render() {
    if (!this.el) return;
    this.el.innerHTML = COLORWAYS.map(
      (c) => `
      <button
        type="button"
        class="ford-swatch"
        data-color="${c.id}"
        role="option"
        title="${c.label}${c.price ? ` (+$${c.price.toLocaleString('en-US')})` : ''}"
        aria-label="${c.label}"
        style="--swatch:${c.hex}"
      >
        <span class="ford-swatch-dot"></span>
        <span class="ford-swatch-label">${c.label}</span>
      </button>`
    ).join('');

    this.el.querySelectorAll('[data-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.setColor(btn.dataset.color);
        this.store.applyToUrl();
      });
    });
    this.sync();
  }

  sync() {
    const snap = this.store.snapshot();
    this.el?.querySelectorAll('[data-color]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.color === snap.colorId);
      btn.setAttribute('aria-selected', btn.dataset.color === snap.colorId ? 'true' : 'false');
    });
  }
}
