import { VEHICLE, formatUSD } from '../data/config.js';

export class PriceBar {
  /**
   * @param {object} opts
   * @param {import('../state/ConfiguratorStore.js').ConfiguratorStore} opts.store
   */
  constructor({ store }) {
    this.store = store;
    this.totalEl = document.getElementById('ford-price-total');
    this.fabTotalEl = document.getElementById('ford-price-fab-total');
    this.breakdownEl = document.getElementById('ford-price-breakdown');
    this.toggleBtn = document.getElementById('ford-price-toggle');
    this.barEl = document.getElementById('ford-price-bar');
    this.fabEl = document.getElementById('ford-price-fab');
    this.collapseBtn = document.getElementById('ford-price-collapse');
    this.open = false;
    this.barOpen = false;

    this.toggleBtn?.addEventListener('click', () => {
      this.open = !this.open;
      this.breakdownEl?.classList.toggle('hidden', !this.open);
      this.toggleBtn?.setAttribute('aria-expanded', this.open ? 'true' : 'false');
    });

    this.fabEl?.addEventListener('click', () => this.setBarOpen(true));
    this.collapseBtn?.addEventListener('click', () => this.setBarOpen(false));

    store.subscribe((snap) => this.render(snap));
    this.render(store.snapshot());
    this._syncBar();
  }

  /**
   * @param {boolean} open
   */
  setBarOpen(open) {
    this.barOpen = open;
    if (!open) {
      this.open = false;
      this.breakdownEl?.classList.add('hidden');
      this.toggleBtn?.setAttribute('aria-expanded', 'false');
    }
    this._syncBar();
  }

  _syncBar() {
    this.barEl?.classList.toggle('collapsed', !this.barOpen);
    this.barEl?.setAttribute('aria-hidden', this.barOpen ? 'false' : 'true');
    this.fabEl?.classList.toggle('hidden', this.barOpen);
    this.fabEl?.setAttribute('aria-expanded', this.barOpen ? 'true' : 'false');
  }

  render(snap) {
    const total = formatUSD(snap.total);
    if (this.totalEl) this.totalEl.textContent = total;
    if (this.fabTotalEl) this.fabTotalEl.textContent = total;
    if (!this.breakdownEl) return;

    const rows = [
      `<div class="ford-bd-row"><span>${VEHICLE.name} (base)</span><span>${formatUSD(snap.basePrice)}</span></div>`,
    ];
    if (snap.colorPrice > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>${snap.color.label}</span><span>${formatUSD(snap.colorPrice)}</span></div>`
      );
    }
    if (snap.finishPrice > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>${snap.finish.label} finish</span><span>${formatUSD(snap.finishPrice)}</span></div>`
      );
    }
    if (snap.caliper.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Calipers · ${snap.caliper.label}</span><span>${formatUSD(snap.caliper.price)}</span></div>`
      );
    }
    if (snap.rim.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Alloys · ${snap.rim.label}</span><span>${formatUSD(snap.rim.price)}</span></div>`
      );
    }
    if (snap.tire.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Tyres · ${snap.tire.label}</span><span>${formatUSD(snap.tire.price)}</span></div>`
      );
    }
    if (snap.trim.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>${snap.trim.label}</span><span>${formatUSD(snap.trim.price)}</span></div>`
      );
    }
    if (snap.carbonPrice > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Carbon accents</span><span>${formatUSD(snap.carbonPrice)}</span></div>`
      );
    }
    if (snap.suspension.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Suspension · ${snap.suspension.label}</span><span>${formatUSD(snap.suspension.price)}</span></div>`
      );
    }
    if (snap.lift.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Lift · ${snap.lift.label}</span><span>${formatUSD(snap.lift.price)}</span></div>`
      );
    }
    if (snap.leather.price > 0) {
      rows.push(
        `<div class="ford-bd-row"><span>Leather · ${snap.leather.label}</span><span>${formatUSD(snap.leather.price)}</span></div>`
      );
    }
    for (const a of snap.bodyToggles) {
      if (a.price > 0) {
        rows.push(
          `<div class="ford-bd-row"><span>${a.label}</span><span>${formatUSD(a.price)}</span></div>`
        );
      }
    }
    rows.push(
      `<div class="ford-bd-row total"><span>Total</span><span>${formatUSD(snap.total)}</span></div>`
    );
    this.breakdownEl.innerHTML = rows.join('');
  }
}
