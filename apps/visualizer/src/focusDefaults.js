/** Fallback focus presets — overwritten from model bounds after load */
export const FOCUS_PRESETS = {
  default: { position: [7.65, 2.95, 7.15], target: [0.95, 1.05, -0.35], distance: 10.6 },
  front: { position: [5.5, 1.9, 6.15], target: [0.85, 1.05, 1.9], distance: 7.3 },
  hood: { position: [4.05, 2.5, 4.15], target: [0.7, 1.35, 1.0], distance: 5.7 },
  cabin: { position: [6.05, 2.3, 3.05], target: [0.75, 1.3, -0.05], distance: 6.3 },
  wheels: { position: [5.75, 1.1, 2.85], target: [1.8, 0.56, 1.25], distance: 4.7 },
  bed: { position: [-3.95, 2.6, 5.75], target: [0.7, 1.2, -1.65], distance: 7.2 },
  rear: { position: [-5.1, 2.1, -4.7], target: [0.65, 1.05, -2.8], distance: 7.2 },
};
