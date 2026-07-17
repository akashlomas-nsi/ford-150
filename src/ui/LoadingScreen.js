export class LoadingScreen {
  constructor() {
    this.el = document.getElementById('ford-loading');
    this.fill = document.getElementById('ford-loading-fill');
  }

  setProgress(t) {
    if (this.fill) this.fill.style.width = `${Math.round(Math.min(1, Math.max(0, t)) * 100)}%`;
  }

  async hide() {
    this.setProgress(1);
    if (!this.el) return;
    this.el.classList.add('fade-out');
    await new Promise((r) => setTimeout(r, 450));
    this.el.classList.add('hidden');
  }
}
