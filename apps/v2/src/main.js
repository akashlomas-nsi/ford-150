import './styles/app.css';
import {
  CALIPER_COLORS,
  LEATHER_COLORS,
  RIM_COLORS,
  SUSPENSION_COLORS,
  TIRE_SHADES,
  VEHICLE,
} from './data/config.js';
import { ConfiguratorStore } from './state/ConfiguratorStore.js';
import { LoadingScreen } from './ui/LoadingScreen.js';
import { PanelTabs } from './ui/PanelTabs.js';
import { PanelCollapse } from './ui/PanelCollapse.js';
import { ColorStrip } from './ui/ColorStrip.js';
import { FinishStrip } from './ui/FinishStrip.js';
import { SwatchStrip } from './ui/SwatchStrip.js';
import { TrimPanel } from './ui/TrimPanel.js';
import { LiftPanel } from './ui/LiftPanel.js';
import { BodyTogglePanel } from './ui/BodyTogglePanel.js';
import { ViewStrip } from './ui/ViewStrip.js';
import { PriceBar } from './ui/PriceBar.js';
import { ReviewPanel } from './ui/ReviewPanel.js';
import { VisualizerHost, VISUALIZER_EVENTS } from './VisualizerHost.js';
import { toVisualConfig } from './toVisualConfig.js';

async function boot() {
  const loading = new LoadingScreen();
  loading.setProgress(0.05);

  const hostEl = document.getElementById('ford-visualizer-host');
  if (!(hostEl instanceof HTMLElement)) {
    throw new Error('Missing #ford-visualizer-host');
  }

  const nameEl = document.getElementById('ford-model-name');
  if (nameEl) nameEl.textContent = VEHICLE.name;

  const host = new VisualizerHost(hostEl);
  await host.mount();
  loading.setProgress(0.1);

  host.on(VISUALIZER_EVENTS.progress, (detail) => {
    const ratio = detail && typeof detail === 'object' && 'ratio' in detail ? Number(detail.ratio) : 0;
    loading.setProgress(0.1 + Math.min(1, Math.max(0, ratio)) * 0.75);
  });

  host.on(VISUALIZER_EVENTS.error, (detail) => {
    console.error('[v2 visualizer]', detail);
    const loadingEl = document.getElementById('ford-loading');
    if (loadingEl) {
      loadingEl.classList.remove('fade-out');
      const sub = loadingEl.querySelector('.ford-loading-sub');
      if (sub) {
        const msg =
          detail && typeof detail === 'object' && 'message' in detail
            ? String(detail.message)
            : 'Visualizer error';
        sub.textContent = msg;
      }
    }
  });

  let liftReady = true;
  host.on(VISUALIZER_EVENTS.ready, (detail) => {
    if (detail && typeof detail === 'object' && detail.capabilities) {
      liftReady = detail.capabilities.lift !== false;
    }
  });

  await host.init({ modelUrl: VEHICLE.modelUrl });

  const store = new ConfiguratorStore();
  store.restoreFromUrl();

  loading.setProgress(0.92);

  const applyVisuals = () => {
    host.setConfig(toVisualConfig(store.snapshot()));
  };
  applyVisuals();
  store.subscribe(() => applyVisuals());

  if (!liftReady) {
    console.warn('[v2] Lift unavailable for this model');
  }

  new PanelCollapse();

  const setCabinLit = (enabled) => {
    host.setCabinLights(enabled);
  };

  new PanelTabs({
    onChange: (tabId) => {
      if (tabId === 'interior') {
        host.focus('cabin', 1.0);
        setCabinLit(true);
      } else if (tabId !== 'views') {
        setCabinLit(false);
      }
    },
  });

  new ColorStrip({ store });
  new FinishStrip({ store });

  new SwatchStrip({
    el: document.getElementById('ford-caliper-strip'),
    items: CALIPER_COLORS,
    store,
    getSelectedId: () => store.caliperId,
    onSelect: (id) => {
      store.setCaliper(id);
      store.applyToUrl();
    },
  });

  new SwatchStrip({
    el: document.getElementById('ford-rim-strip'),
    items: RIM_COLORS,
    store,
    getSelectedId: () => store.rimId,
    onSelect: (id) => {
      store.setRim(id);
      store.applyToUrl();
    },
  });

  new SwatchStrip({
    el: document.getElementById('ford-tire-strip'),
    items: TIRE_SHADES,
    store,
    getSelectedId: () => store.tireId,
    onSelect: (id) => {
      store.setTire(id);
      store.applyToUrl();
    },
  });

  new TrimPanel({ store });

  new SwatchStrip({
    el: document.getElementById('ford-suspension-strip'),
    items: SUSPENSION_COLORS,
    store,
    getSelectedId: () => store.suspensionId,
    onSelect: (id) => {
      store.setSuspension(id);
      store.applyToUrl();
    },
  });

  new LiftPanel({ store });

  new BodyTogglePanel({ store });

  new SwatchStrip({
    el: document.getElementById('ford-leather-strip'),
    items: LEATHER_COLORS,
    store,
    getSelectedId: () => store.leatherId,
    onSelect: (id) => {
      store.setLeather(id);
      store.applyToUrl();
    },
  });

  new ViewStrip({
    focus: {
      focus: (viewId, duration) => host.focus(viewId, duration),
    },
    onView: (viewId) => {
      setCabinLit(viewId === 'cabin');
    },
  });

  new PriceBar({ store });

  new ReviewPanel({
    store,
    onReset: () => {
      applyVisuals();
    },
  });

  const saveBtn = document.getElementById('ford-save');
  const resumeBtn = document.getElementById('ford-resume');
  const clearDraftBtn = document.getElementById('ford-clear-draft');

  const syncDraftButtons = () => {
    const has = store.hasDraft();
    if (resumeBtn) resumeBtn.disabled = !has;
    if (clearDraftBtn) clearDraftBtn.disabled = !has;
  };
  syncDraftButtons();

  const flashBtn = (btn, message, ms = 1600) => {
    if (!btn) return;
    const prev = btn.textContent;
    btn.textContent = message;
    setTimeout(() => {
      btn.textContent = prev;
    }, ms);
  };

  saveBtn?.addEventListener('click', () => {
    try {
      store.saveDraft();
      syncDraftButtons();
      flashBtn(saveBtn, 'Saved!');
    } catch {
      flashBtn(saveBtn, 'Save failed');
    }
  });

  resumeBtn?.addEventListener('click', () => {
    if (!store.loadDraft()) {
      flashBtn(resumeBtn, 'Nothing saved');
      syncDraftButtons();
      return;
    }
    flashBtn(resumeBtn, 'Restored!');
  });

  clearDraftBtn?.addEventListener('click', () => {
    store.clearDraft();
    syncDraftButtons();
    flashBtn(clearDraftBtn, 'Cleared!');
  });

  document.getElementById('ford-share')?.addEventListener('click', async () => {
    const btn = document.getElementById('ford-share');
    try {
      await store.copyShareUrl();
      flashBtn(btn, 'Copied!');
    } catch {
      store.applyToUrl();
      if (btn) btn.textContent = 'Link updated';
    }
  });

  const panel = document.getElementById('ford-panel');
  document.getElementById('ford-mobile-panel-btn')?.addEventListener('click', () => {
    panel?.classList.toggle('open');
  });

  loading.setProgress(1);
  await loading.hide();
}

boot().catch((err) => {
  console.error(err);
  const loadingEl = document.getElementById('ford-loading');
  if (loadingEl) {
    loadingEl.classList.remove('fade-out');
    const sub = loadingEl.querySelector('.ford-loading-sub');
    if (sub) sub.textContent = 'Failed to load visualizer — check console';
  }
});
