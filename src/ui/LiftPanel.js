import { LIFT_OPTIONS, formatUSD } from '../data/config.js';

export class LiftPanel {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ store }) {
    this.store = store;
    this.el = document.getElementById('ford-lift-strip');
    this._render();
    store.subscribe(() => this.sync());
    this.sync();
  }

  _render() {
    if (!this.el) return;
    this.el.innerHTML = LIFT_OPTIONS.map(
      (t) => `
      <button type="button" class="ford-finish" data-lift="${t.id}" role="option">
        <span class="ford-finish-label">${t.label}</span>
        <span class="ford-finish-price">${t.price ? formatUSD(t.price) : 'Included'}</span>
      </button>`
    ).join('');

    this.el.querySelectorAll('[data-lift]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.setLift(btn.dataset.lift);
        this.store.applyToUrl();
      });
    });
  }

  sync() {
    const snap = this.store.snapshot();
    this.el?.querySelectorAll('[data-lift]').forEach((btn) => {
      const on = btn.dataset.lift === snap.liftId;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }
}
