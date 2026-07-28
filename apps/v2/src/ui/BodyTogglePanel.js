import { BODY_TOGGLES, formatUSD } from '../data/config.js';

export class BodyTogglePanel {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ store }) {
    this.store = store;
    this.listEl = document.getElementById('ford-body-list');
    this.render();
    store.subscribe(() => this.render());
  }

  render() {
    if (!this.listEl) return;
    this.listEl.innerHTML = BODY_TOGGLES.map((a) => {
      const on = this.store.isBodyOptionSelected(a.id);
      return `
        <button type="button" class="ford-acc-item${on ? ' selected' : ''}" data-body="${a.id}">
          <span class="ford-acc-check" aria-hidden="true">${on ? '✓' : ''}</span>
          <span class="ford-acc-meta">
            <strong>${a.label}</strong>
            <span>${a.price ? formatUSD(a.price) : 'Included'}</span>
          </span>
        </button>`;
    }).join('');

    this.listEl.querySelectorAll('[data-body]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.store.toggleBodyOption(btn.dataset.body);
        this.store.applyToUrl();
      });
    });
  }
}
