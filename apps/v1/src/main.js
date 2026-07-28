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
import { TruckScene } from './scene/TruckScene.js';
import { FocusCamera } from './scene/FocusCamera.js';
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

async function boot() {
  const loading = new LoadingScreen();
  loading.setProgress(0.05);

  const canvas = document.getElementById('ford-canvas');
  if (!(canvas instanceof HTMLCanvasElement)) {
    throw new Error('Missing #ford-canvas');
  }

  const nameEl = document.getElementById('ford-model-name');
  if (nameEl) nameEl.textContent = VEHICLE.name;

  const scene = new TruckScene(canvas);
  loading.setProgress(0.1);

  await scene.load((ratio) => {
    loading.setProgress(0.1 + ratio * 0.75);
  });

  const focus = new FocusCamera(scene);
  const store = new ConfiguratorStore();
  store.restoreFromUrl();

  loading.setProgress(0.92);

  const applyVisuals = () => {
    const snap = store.snapshot();
    scene.materials?.applySnapshot(snap);
    scene.applyLift?.(snap.liftInches);
  };
  applyVisuals();
  store.subscribe(() => applyVisuals());

  new PanelCollapse();

  const setCabinLit = (enabled) => {
    scene.setCabinLightsEnabled(enabled);
  };

  new PanelTabs({
    onChange: (tabId) => {
      if (tabId === 'interior') {
        focus.focus('cabin', 1.0);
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

  // Camera only moves when user picks a Views preset
  new ViewStrip({
    focus,
    onView: (viewId) => {
      setCabinLit(viewId === 'cabin');
    },
  });

  new PriceBar({ store });

  new ReviewPanel({
    store,
    onReset: () => {
      applyVisuals();
      // Camera stays put — user controls Views manually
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

  scene.start();
  loading.setProgress(1);
  await loading.hide();
}

boot().catch((err) => {
  console.error(err);
  const loadingEl = document.getElementById('ford-loading');
  if (loadingEl) {
    loadingEl.classList.remove('fade-out');
    const sub = loadingEl.querySelector('.ford-loading-sub');
    if (sub) sub.textContent = 'Failed to load model — check console';
  }
});
