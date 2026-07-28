/**
 * Reusable color/option swatch list for calipers, rims, tyres, leather, suspension.
 */
export class SwatchStrip {
  /**
   * @param {object} opts
   * @param {HTMLElement|null} opts.el
   * @param {Array<{ id: string, label: string, hex?: string|null, price?: number }>} opts.items
   * @param {() => string} opts.getSelectedId
   * @param {(id: string) => void} opts.onSelect
   * @param {() => void} [opts.onAfterSelect]
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ el, items, getSelectedId, onSelect, onAfterSelect, store }) {
    this.el = el;
    this.items = items;
    this.getSelectedId = getSelectedId;
    this.onSelect = onSelect;
    this.onAfterSelect = onAfterSelect;
    this.render();
    store.subscribe(() => this.sync());
  }

  render() {
    if (!this.el) return;
    this.el.innerHTML = this.items
      .map((c) => {
        const swatch = c.hex
          ? `style="--swatch:${c.hex}"`
          : 'style="--swatch:#666" data-stock="1"';
        return `
      <button
        type="button"
        class="ford-swatch ford-swatch-compact"
        data-id="${c.id}"
        role="option"
        title="${c.label}${c.price ? ` (+$${c.price.toLocaleString('en-US')})` : ''}"
        aria-label="${c.label}"
        ${swatch}
      >
        <span class="ford-swatch-dot"></span>
        <span class="ford-swatch-label">${c.label}</span>
      </button>`;
      })
      .join('');

    this.el.querySelectorAll('[data-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.onSelect(btn.dataset.id);
        this.onAfterSelect?.();
        this.sync();
      });
    });
    this.sync();
  }

  sync() {
    const selected = this.getSelectedId();
    this.el?.querySelectorAll('[data-id]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === selected);
      btn.setAttribute('aria-selected', btn.dataset.id === selected ? 'true' : 'false');
    });
  }
}
