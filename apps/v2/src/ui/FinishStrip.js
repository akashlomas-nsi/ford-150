import { FINISHES, formatUSD } from '../data/config.js';

export class FinishStrip {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ store }) {
    this.store = store;
    this.el = document.getElementById('ford-finish-strip');
    this.render();
    store.subscribe(() => this.sync());
  }

  render() {
    if (!this.el) return;
    this.el.innerHTML = FINISHES.map(
      (f) => `
      <button
        type="button"
        class="ford-finish"
        data-finish="${f.id}"
        role="option"
        title="${f.label}${f.price ? ` (${formatUSD(f.price)})` : ''}"
        aria-label="${f.label}"
      >
        <span class="ford-finish-label">${f.label}</span>
        <span class="ford-finish-price">${f.price ? formatUSD(f.price) : 'Included'}</span>
      </button>`
    ).join('');

    this.el.querySelectorAll('[data-finish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.setFinish(btn.dataset.finish);
        this.store.applyToUrl();
      });
    });
    this.sync();
  }

  sync() {
    const snap = this.store.snapshot();
    this.el?.querySelectorAll('[data-finish]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.finish === snap.finishId);
      btn.setAttribute('aria-selected', btn.dataset.finish === snap.finishId ? 'true' : 'false');
    });
  }
}
