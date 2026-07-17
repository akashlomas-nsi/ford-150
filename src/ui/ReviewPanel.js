import { VEHICLE, formatUSD } from '../data/config.js';

export class ReviewPanel {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   * @param {() => void} [opts.onReset]
   */
  constructor({ store, onReset }) {
    this.store = store;
    this.onReset = onReset;
    this.el = document.getElementById('ford-review');
    this.body = document.getElementById('ford-review-body');

    document.getElementById('ford-review-btn')?.addEventListener('click', () => this.open());
    document.getElementById('ford-review-close')?.addEventListener('click', () => this.close());
    document.getElementById('ford-review-reset')?.addEventListener('click', () => {
      this.store.reset();
      this.store.applyToUrl();
      this.onReset?.();
      this.render();
    });

    this.el?.addEventListener('click', (e) => {
      if (e.target === this.el) this.close();
    });
  }

  open() {
    this.render();
    this.el?.classList.remove('hidden');
  }

  close() {
    this.el?.classList.add('hidden');
  }

  render() {
    const snap = this.store.snapshot();
    if (!this.body) return;

    const lines = [];
    lines.push(`<div><dt>Paint</dt><dd>${snap.color.label}${snap.colorPrice ? ` · ${formatUSD(snap.colorPrice)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Finish</dt><dd>${snap.finish.label}${snap.finishPrice ? ` · ${formatUSD(snap.finishPrice)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Calipers</dt><dd>${snap.caliper.label}${snap.caliper.price ? ` · ${formatUSD(snap.caliper.price)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Alloys</dt><dd>${snap.rim.label}${snap.rim.price ? ` · ${formatUSD(snap.rim.price)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Tyres</dt><dd>${snap.tire.label}${snap.tire.price ? ` · ${formatUSD(snap.tire.price)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Trim</dt><dd>${snap.trim.label}${snap.trim.price ? ` · ${formatUSD(snap.trim.price)}` : ''}</dd></div>`);
    if (snap.carbonOn) {
      lines.push(`<div><dt>Carbon</dt><dd>Enhanced · ${formatUSD(snap.carbonPrice)}</dd></div>`);
    }
    lines.push(`<div><dt>Suspension</dt><dd>${snap.suspension.label}${snap.suspension.price ? ` · ${formatUSD(snap.suspension.price)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Lift</dt><dd>${snap.lift.label}${snap.lift.price ? ` · ${formatUSD(snap.lift.price)}` : ''}</dd></div>`);
    lines.push(`<div><dt>Leather</dt><dd>${snap.leather.label}${snap.leather.price ? ` · ${formatUSD(snap.leather.price)}` : ''}</dd></div>`);

    const bodyHtml =
      snap.bodyToggles.length === 0
        ? '<li class="muted">No body deletes</li>'
        : snap.bodyToggles
            .map((a) => `<li><span>${a.label}</span><span>${a.price ? formatUSD(a.price) : '—'}</span></li>`)
            .join('');

    this.body.innerHTML = `
      <p class="ford-review-model">${VEHICLE.name}</p>
      <dl class="ford-review-dl">${lines.join('')}</dl>
      <h3>Body</h3>
      <ul class="ford-review-list">${bodyHtml}</ul>
      <p class="ford-review-total"><span>Total</span><strong>${formatUSD(snap.total)}</strong></p>
    `;
  }
}
