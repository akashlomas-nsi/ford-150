/** F-150 Raptor R demo catalog — GLB asset, fictional USD prices */

export const VEHICLE = {
  id: 'f150-raptor-r',
  name: 'F-150 Raptor R',
  basePrice: 109145,
  modelUrl: '/models/2024_ford_f-150_raptor_r.glb',
};

export const COLORWAYS = [
  { id: 'code-orange', label: 'Code Orange', hex: '#e85d04', price: 0 },
  { id: 'shelter-green', label: 'Shelter Green', hex: '#3d4a3a', price: 0 },
  { id: 'antimatter', label: 'Antimatter Blue', hex: '#1a2744', price: 995 },
  { id: 'avalanche', label: 'Avalanche Grey', hex: '#8a8e94', price: 0 },
  { id: 'shadow', label: 'Shadow Black', hex: '#1a1a1c', price: 0 },
  { id: 'oxford', label: 'Oxford White', hex: '#f2f0ea', price: 0 },
];

export const FINISHES = [
  { id: 'gloss', label: 'Gloss', roughness: 0.28, metalness: 0.35, price: 0 },
  { id: 'satin', label: 'Satin', roughness: 0.55, metalness: 0.25, price: 1200 },
  { id: 'matte', label: 'Matte', roughness: 0.88, metalness: 0.12, price: 2500 },
];

export const PANEL_TABS = [
  { id: 'paint', label: 'Paint' },
  { id: 'wheels', label: 'Wheels' },
  { id: 'trim', label: 'Trim' },
  { id: 'body', label: 'Body' },
  { id: 'interior', label: 'Interior' },
  { id: 'views', label: 'Views' },
];

export const CALIPER_COLORS = [
  { id: 'stock', label: 'Stock', hex: null, price: 0 },
  { id: 'orange', label: 'Code Orange', hex: '#e85d04', price: 895 },
  { id: 'red', label: 'Race Red', hex: '#b91c1c', price: 895 },
  { id: 'yellow', label: 'Safety Yellow', hex: '#ca8a04', price: 895 },
  { id: 'black', label: 'Black', hex: '#1a1a1c', price: 495 },
];

export const RIM_COLORS = [
  { id: 'stock', label: 'Stock', hex: null, metalness: null, roughness: null, price: 0 },
  { id: 'gunmetal', label: 'Gunmetal', hex: '#4a4e54', metalness: 0.7, roughness: 0.4, price: 1200 },
  { id: 'black', label: 'Gloss Black', hex: '#111111', metalness: 0.55, roughness: 0.35, price: 1200 },
  { id: 'silver', label: 'Polished Silver', hex: '#c8ccd0', metalness: 0.9, roughness: 0.22, price: 1500 },
  { id: 'bronze', label: 'Bronze', hex: '#8b6914', metalness: 0.65, roughness: 0.4, price: 1500 },
];

export const TIRE_SHADES = [
  { id: 'stock', label: 'Stock', hex: null, price: 0 },
  { id: 'black', label: 'Jet Black', hex: '#0a0a0a', price: 0 },
  { id: 'charcoal', label: 'Charcoal', hex: '#2a2a2c', price: 0 },
  { id: 'grey', label: 'Smoke Grey', hex: '#4a4a4e', price: 350 },
];

export const LEATHER_COLORS = [
  { id: 'stock', label: 'Stock', hex: null, price: 0 },
  { id: 'black', label: 'Ebony', hex: '#1a1a1c', price: 0 },
  { id: 'tan', label: 'Desert Tan', hex: '#8b6914', price: 1500 },
  { id: 'red', label: 'Hot Pepper', hex: '#6b1a1a', price: 1800 },
  { id: 'grey', label: 'Stone Grey', hex: '#5a5c60', price: 1200 },
];

export const SUSPENSION_COLORS = [
  { id: 'stock', label: 'Stock', hex: null, price: 0 },
  { id: 'orange', label: 'Raptor Orange', hex: '#e85d04', price: 650 },
  { id: 'black', label: 'Black', hex: '#1a1a1c', price: 450 },
  { id: 'silver', label: 'Silver', hex: '#b0b4b8', price: 450 },
];

/** Ride height — body/chassis up, wheels stay on ground */
export const LIFT_OPTIONS = [
  { id: 'stock', label: 'Stock', inches: 0, price: 0 },
  { id: 'lift-3', label: '3 Inch Lift', inches: 3, price: 2495 },
  { id: 'lift-5', label: '5 Inch Lift', inches: 5, price: 3995 },
];

/** Mutually exclusive exterior trim treatment */
export const TRIM_MODES = [
  { id: 'stock', label: 'Stock trim', price: 0 },
  { id: 'blackout', label: 'Blackout', price: 1895 },
  { id: 'chrome', label: 'Bright chrome', price: 1295 },
];

export const BODY_TOGGLES = [
  { id: 'hide-skirts', label: 'Delete side skirts', part: 'sideSkirts', price: 0 },
  { id: 'hide-mirrors', label: 'Race mirror delete', part: 'mirrors', price: 450 },
  { id: 'hide-exhaust', label: 'Hide dual tips', part: 'exhaust', price: 0 },
  { id: 'open-bed', label: 'Open bed / hide tonneau', part: 'trunk', price: 0 },
  { id: 'hide-rear-bumper', label: 'Rear bumper delete', part: 'bumperB', price: 650 },
  { id: 'hide-front-bumper', label: 'Front bumper delete', part: 'bumperF', price: 750 },
  { id: 'hide-fender-f', label: 'Front fender delete', part: 'fenderF', price: 400 },
  { id: 'hide-fender-b', label: 'Rear fender delete', part: 'fenderB', price: 400 },
  { id: 'hide-light-f', label: 'Hide front lights', part: 'lightF', price: 0 },
  { id: 'hide-light-b', label: 'Hide rear lights', part: 'lightB', price: 0 },
  { id: 'engine-bay', label: 'Show engine bay', part: 'hood', price: 0 },
];

export const VIEW_PRESETS = [
  { id: 'default', label: 'Reset view' },
  { id: 'front', label: 'Front' },
  { id: 'hood', label: 'Hood' },
  { id: 'cabin', label: 'Cabin' },
  { id: 'wheels', label: 'Wheels' },
  { id: 'bed', label: 'Bed' },
  { id: 'rear', label: 'Rear' },
];

/** Fallback focus presets — overwritten from model bounds after load */
export const FOCUS_PRESETS = {
  // ~85% size vs original, nudged ~10% screen-right (clear of left sidebar)
  default: { position: [7.65, 2.95, 7.15], target: [0.95, 1.05, -0.35], distance: 10.6 },
  front: { position: [5.5, 1.9, 6.15], target: [0.85, 1.05, 1.9], distance: 7.3 },
  hood: { position: [4.05, 2.5, 4.15], target: [0.7, 1.35, 1.0], distance: 5.7 },
  cabin: { position: [6.05, 2.3, 3.05], target: [0.75, 1.3, -0.05], distance: 6.3 },
  wheels: { position: [5.75, 1.1, 2.85], target: [1.8, 0.56, 1.25], distance: 4.7 },
  bed: { position: [-3.95, 2.6, 5.75], target: [0.7, 1.2, -1.65], distance: 7.2 },
  rear: { position: [-5.1, 2.1, -4.7], target: [0.65, 1.05, -2.8], distance: 7.2 },
};

export function getColorway(id) {
  return COLORWAYS.find((c) => c.id === id) ?? COLORWAYS[0];
}

export function getFinish(id) {
  return FINISHES.find((f) => f.id === id) ?? FINISHES[0];
}

export function getCaliper(id) {
  return CALIPER_COLORS.find((c) => c.id === id) ?? CALIPER_COLORS[0];
}

export function getRim(id) {
  return RIM_COLORS.find((c) => c.id === id) ?? RIM_COLORS[0];
}

export function getTire(id) {
  return TIRE_SHADES.find((c) => c.id === id) ?? TIRE_SHADES[0];
}

export function getLeather(id) {
  return LEATHER_COLORS.find((c) => c.id === id) ?? LEATHER_COLORS[0];
}

export function getSuspension(id) {
  return SUSPENSION_COLORS.find((c) => c.id === id) ?? SUSPENSION_COLORS[0];
}

export function getLift(id) {
  return LIFT_OPTIONS.find((c) => c.id === id) ?? LIFT_OPTIONS[0];
}

export function getTrimMode(id) {
  return TRIM_MODES.find((c) => c.id === id) ?? TRIM_MODES[0];
}

export function getBodyToggle(id) {
  return BODY_TOGGLES.find((a) => a.id === id);
}

export function formatUSD(n) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n);
}
