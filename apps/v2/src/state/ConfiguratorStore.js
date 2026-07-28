import {
  BODY_TOGGLES,
  CALIPER_COLORS,
  COLORWAYS,
  FINISHES,
  LEATHER_COLORS,
  LIFT_OPTIONS,
  RIM_COLORS,
  SUSPENSION_COLORS,
  TIRE_SHADES,
  TRIM_MODES,
  VEHICLE,
  getBodyToggle,
  getCaliper,
  getColorway,
  getFinish,
  getLeather,
  getLift,
  getRim,
  getSuspension,
  getTire,
  getTrimMode,
} from '../data/config.js';

/** localStorage key for v2 saved builds */
export const DRAFT_STORAGE_KEY = 'ford150:draft:v2';

/**
 * Configurator selection state with URL serialize / restore.
 */
export class ConfiguratorStore {
  constructor() {
    this.colorId = COLORWAYS[0].id;
    this.finishId = FINISHES[0].id;
    this.caliperId = CALIPER_COLORS[0].id;
    this.rimId = RIM_COLORS[0].id;
    this.tireId = TIRE_SHADES[0].id;
    this.leatherId = LEATHER_COLORS[0].id;
    this.suspensionId = SUSPENSION_COLORS[0].id;
    this.liftId = LIFT_OPTIONS[0].id;
    this.trimMode = TRIM_MODES[0].id;
    this.carbonOn = false;
    /** @type {Set<string>} */
    this.bodyOptions = new Set();
    this._listeners = new Set();
  }

  subscribe(fn) {
    this._listeners.add(fn);
    return () => this._listeners.delete(fn);
  }

  _emit() {
    for (const fn of this._listeners) fn(this.snapshot());
  }

  snapshot() {
    const color = getColorway(this.colorId);
    const finish = getFinish(this.finishId);
    const caliper = getCaliper(this.caliperId);
    const rim = getRim(this.rimId);
    const tire = getTire(this.tireId);
    const leather = getLeather(this.leatherId);
    const suspension = getSuspension(this.suspensionId);
    const lift = getLift(this.liftId);
    const trim = getTrimMode(this.trimMode);
    const bodyToggles = [...this.bodyOptions]
      .map((id) => getBodyToggle(id))
      .filter(Boolean);

    const colorPrice = color.price ?? 0;
    const finishPrice = finish.price ?? 0;
    const caliperPrice = caliper.price ?? 0;
    const rimPrice = rim.price ?? 0;
    const tirePrice = tire.price ?? 0;
    const leatherPrice = leather.price ?? 0;
    const suspensionPrice = suspension.price ?? 0;
    const liftPrice = lift.price ?? 0;
    const trimPrice = trim.price ?? 0;
    const carbonPrice = this.carbonOn ? 2450 : 0;
    const bodyTotal = bodyToggles.reduce((s, a) => s + a.price, 0);
    const optionsTotal =
      caliperPrice +
      rimPrice +
      tirePrice +
      leatherPrice +
      suspensionPrice +
      liftPrice +
      trimPrice +
      carbonPrice +
      bodyTotal;

    return {
      colorId: this.colorId,
      color,
      finishId: this.finishId,
      finish,
      caliperId: this.caliperId,
      caliper,
      rimId: this.rimId,
      rim,
      tireId: this.tireId,
      tire,
      leatherId: this.leatherId,
      leather,
      suspensionId: this.suspensionId,
      suspension,
      liftId: this.liftId,
      lift,
      liftInches: lift.inches,
      trimMode: this.trimMode,
      trim,
      carbonOn: this.carbonOn,
      carbonPrice,
      bodyToggles,
      bodyOptionIds: [...this.bodyOptions],
      basePrice: VEHICLE.basePrice,
      colorPrice,
      finishPrice,
      optionsTotal,
      total: VEHICLE.basePrice + colorPrice + finishPrice + optionsTotal,
    };
  }

  setColor(id) {
    if (!getColorway(id)) return;
    this.colorId = id;
    this._emit();
  }

  setFinish(id) {
    if (!getFinish(id)) return;
    this.finishId = id;
    this._emit();
  }

  setCaliper(id) {
    if (!getCaliper(id)) return;
    this.caliperId = id;
    this._emit();
  }

  setRim(id) {
    if (!getRim(id)) return;
    this.rimId = id;
    this._emit();
  }

  setTire(id) {
    if (!getTire(id)) return;
    this.tireId = id;
    this._emit();
  }

  setLeather(id) {
    if (!getLeather(id)) return;
    this.leatherId = id;
    this._emit();
  }

  setSuspension(id) {
    if (!getSuspension(id)) return;
    this.suspensionId = id;
    this._emit();
  }

  setLift(id) {
    if (!getLift(id)) return;
    this.liftId = id;
    this._emit();
  }

  setTrimMode(id) {
    if (!getTrimMode(id)) return;
    this.trimMode = id;
    this._emit();
  }

  setCarbon(on) {
    this.carbonOn = !!on;
    this._emit();
  }

  toggleBodyOption(id) {
    if (!getBodyToggle(id)) return;
    if (this.bodyOptions.has(id)) this.bodyOptions.delete(id);
    else this.bodyOptions.add(id);
    this._emit();
  }

  isBodyOptionSelected(id) {
    return this.bodyOptions.has(id);
  }

  reset() {
    this.colorId = COLORWAYS[0].id;
    this.finishId = FINISHES[0].id;
    this.caliperId = CALIPER_COLORS[0].id;
    this.rimId = RIM_COLORS[0].id;
    this.tireId = TIRE_SHADES[0].id;
    this.leatherId = LEATHER_COLORS[0].id;
    this.suspensionId = SUSPENSION_COLORS[0].id;
    this.liftId = LIFT_OPTIONS[0].id;
    this.trimMode = TRIM_MODES[0].id;
    this.carbonOn = false;
    this.bodyOptions.clear();
    this._emit();
  }

  serialize() {
    const params = new URLSearchParams();
    params.set('color', this.colorId);
    params.set('finish', this.finishId);
    if (this.caliperId !== 'stock') params.set('caliper', this.caliperId);
    if (this.rimId !== 'stock') params.set('rim', this.rimId);
    if (this.tireId !== 'stock') params.set('tire', this.tireId);
    if (this.leatherId !== 'stock') params.set('leather', this.leatherId);
    if (this.suspensionId !== 'stock') params.set('susp', this.suspensionId);
    if (this.liftId !== 'stock') params.set('lift', this.liftId);
    if (this.trimMode !== 'stock') params.set('trim', this.trimMode);
    if (this.carbonOn) params.set('carbon', '1');
    if (this.bodyOptions.size) {
      params.set('body', [...this.bodyOptions].join(','));
    }
    return params.toString();
  }

  applyToUrl() {
    const qs = this.serialize();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    window.history.replaceState(null, '', url);
  }

  restoreFromUrl(search = window.location.search) {
    const params = new URLSearchParams(search);
    const color = params.get('color');
    if (color && getColorway(color)) this.colorId = color;

    const finish = params.get('finish');
    if (finish && getFinish(finish)) this.finishId = finish;

    const caliper = params.get('caliper');
    if (caliper && getCaliper(caliper)) this.caliperId = caliper;

    const rim = params.get('rim');
    if (rim && getRim(rim)) this.rimId = rim;

    const tire = params.get('tire');
    if (tire && getTire(tire)) this.tireId = tire;

    const leather = params.get('leather');
    if (leather && getLeather(leather)) this.leatherId = leather;

    const susp = params.get('susp');
    if (susp && getSuspension(susp)) this.suspensionId = susp;

    const lift = params.get('lift');
    if (lift && getLift(lift)) this.liftId = lift;

    const trim = params.get('trim');
    if (trim && getTrimMode(trim)) this.trimMode = trim;

    this.carbonOn = params.get('carbon') === '1';

    // Legacy opts= support from older share links
    const legacyOpts = params.get('opts');
    this.bodyOptions.clear();
    if (legacyOpts) {
      for (const id of legacyOpts.split(',')) {
        if (id === 'blackout') this.trimMode = 'blackout';
        else if (id === 'carbon') this.carbonOn = true;
        else if (id === 'orange-calipers') this.caliperId = 'orange';
        else if (getBodyToggle(id)) this.bodyOptions.add(id);
      }
    }

    const body = params.get('body');
    if (body) {
      for (const id of body.split(',')) {
        if (getBodyToggle(id)) this.bodyOptions.add(id);
      }
    }

    this._emit();
  }

  async copyShareUrl() {
    this.applyToUrl();
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    return url;
  }

  /** @param {string} [key] */
  hasDraft(key = DRAFT_STORAGE_KEY) {
    try {
      return Boolean(localStorage.getItem(key));
    } catch {
      return false;
    }
  }

  /** Persist current selections for later resume. @param {string} [key] */
  saveDraft(key = DRAFT_STORAGE_KEY) {
    const payload = JSON.stringify({
      savedAt: Date.now(),
      query: this.serialize(),
    });
    localStorage.setItem(key, payload);
  }

  /**
   * Restore a previously saved draft into the store.
   * @param {string} [key]
   * @returns {boolean} whether a draft was loaded
   */
  loadDraft(key = DRAFT_STORAGE_KEY) {
    let raw;
    try {
      raw = localStorage.getItem(key);
    } catch {
      return false;
    }
    if (!raw) return false;

    let query = raw;
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.query === 'string') query = parsed.query;
    } catch {
      // Legacy: plain query string
    }

    this.restoreFromUrl(query.startsWith('?') ? query : `?${query}`);
    this.applyToUrl();
    return true;
  }

  /** Remove the saved draft. @param {string} [key] */
  clearDraft(key = DRAFT_STORAGE_KEY) {
    try {
      localStorage.removeItem(key);
    } catch {
      /* ignore quota / private mode */
    }
  }
}
