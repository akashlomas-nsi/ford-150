import { PANEL_TABS } from '../data/config.js';

/**
 * Top-level panel tabs: Paint / Wheels / Trim / Body / Interior / Views
 */
export class PanelTabs {
  /**
   * @param {object} [opts]
   * @param {(tabId: string) => void} [opts.onChange]
   * @param {string} [opts.initial]
   */
  constructor({ onChange, initial = 'paint' } = {}) {
    this.onChange = onChange;
    this.active = initial;
    this.el = document.getElementById('ford-panel-tabs');
    this.render();
  }

  render() {
    if (!this.el) return;
    this.el.innerHTML = PANEL_TABS.map(
      (t) => `
      <button type="button" class="ford-panel-tab${t.id === this.active ? ' active' : ''}" data-tab="${t.id}" role="tab">
        ${t.label}
      </button>`
    ).join('');

    this.el.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.active = btn.dataset.tab;
        this.el.querySelectorAll('.ford-panel-tab').forEach((t) => {
          t.classList.toggle('active', t.dataset.tab === this.active);
        });
        document.querySelectorAll('[data-panel]').forEach((section) => {
          section.classList.toggle('hidden', section.dataset.panel !== this.active);
        });
        this.onChange?.(this.active);
      });
    });

    document.querySelectorAll('[data-panel]').forEach((section) => {
      section.classList.toggle('hidden', section.dataset.panel !== this.active);
    });
  }
}
