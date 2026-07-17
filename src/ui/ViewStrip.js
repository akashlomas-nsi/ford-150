import { VIEW_PRESETS } from '../data/config.js';

/**
 * Manual camera views — only moves camera when user clicks.
 */
export class ViewStrip {
  /**
   * @param {object} opts
   * @param {import('../scene/FocusCamera.js').FocusCamera} opts.focus
   * @param {(viewId: string) => void} [opts.onView]
   */
  constructor({ focus, onView }) {
    this.focus = focus;
    this.onView = onView;
    this.el = document.getElementById('ford-view-strip');
    this.render();
  }

  render() {
    if (!this.el) return;
    this.el.innerHTML = VIEW_PRESETS.map(
      (v) => `
      <button type="button" class="ford-view-btn" data-view="${v.id}">
        ${v.label}
      </button>`
    ).join('');

    this.el.querySelectorAll('[data-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const viewId = btn.dataset.view;
        this.focus.focus(viewId, 1.0);
        this.onView?.(viewId);
      });
    });
  }
}
