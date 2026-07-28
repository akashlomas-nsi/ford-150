import { TRIM_MODES, formatUSD } from '../data/config.js';

export class TrimPanel {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ store }) {
    this.store = store;
    this.modeEl = document.getElementById('ford-trim-modes');
    this.carbonEl = document.getElementById('ford-carbon-toggle');
    this._renderModes();
    this._bindCarbon();
    store.subscribe(() => this.sync());
    this.sync();
  }

  _renderModes() {
    if (!this.modeEl) return;
    this.modeEl.innerHTML = TRIM_MODES.map(
      (t) => `
      <button type="button" class="ford-finish" data-trim="${t.id}" role="option">
        <span class="ford-finish-label">${t.label}</span>
        <span class="ford-finish-price">${t.price ? formatUSD(t.price) : 'Included'}</span>
      </button>`
    ).join('');

    this.modeEl.querySelectorAll('[data-trim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.setTrimMode(btn.dataset.trim);
        this.store.applyToUrl();
      });
    });
  }

  _bindCarbon() {
    if (!this.carbonEl) return;
    this.carbonEl.addEventListener('click', () => {
      this.store.setCarbon(!this.store.carbonOn);
      this.store.applyToUrl();
    });
  }

  sync() {
    const snap = this.store.snapshot();
    this.modeEl?.querySelectorAll('[data-trim]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.trim === snap.trimMode);
    });
    this.carbonEl?.classList.toggle('selected', snap.carbonOn);
    const check = this.carbonEl?.querySelector('.ford-acc-check');
    if (check) check.textContent = snap.carbonOn ? '✓' : '';
  }
}
