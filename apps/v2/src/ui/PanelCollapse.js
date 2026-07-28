/**
 * Desktop collapsible side panel. Mobile keeps the existing bottom-sheet + Options FAB.
 */
export class PanelCollapse {
  constructor() {
    this.panel = document.getElementById('ford-panel');
    this.collapseBtn = document.getElementById('ford-panel-collapse');
    this.expandBtn = document.getElementById('ford-panel-expand');
    this.collapsed = true;

    this.collapseBtn?.addEventListener('click', () => this.setCollapsed(true));
    this.expandBtn?.addEventListener('click', () => this.setCollapsed(false));
    this._sync();
  }

  /**
   * @param {boolean} collapsed
   */
  setCollapsed(collapsed) {
    this.collapsed = collapsed;
    this._sync();
  }

  _sync() {
    this.panel?.classList.toggle('collapsed', this.collapsed);
    this.expandBtn?.classList.toggle('hidden', !this.collapsed);
    this.collapseBtn?.setAttribute('aria-expanded', this.collapsed ? 'false' : 'true');
    this.expandBtn?.setAttribute('aria-expanded', this.collapsed ? 'false' : 'true');
  }
}
