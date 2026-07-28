/**
 * Map platform store snapshot → catalog-agnostic VisualConfig (no prices).
 * @param {ReturnType<import('./state/ConfiguratorStore.js').ConfiguratorStore['snapshot']>} snap
 * @returns {import('@ford/visualizer-contract').VisualConfig}
 */
export function toVisualConfig(snap) {
  return {
    paint: {
      hex: snap.color.hex,
      finish: {
        roughness: snap.finish.roughness,
        metalness: snap.finish.metalness,
      },
    },
    trim: {
      mode: snap.trimMode,
      carbonOn: !!snap.carbonOn,
    },
    caliper: { hex: snap.caliper.hex ?? null },
    rim: {
      hex: snap.rim.hex ?? null,
      metalness: snap.rim.metalness ?? undefined,
      roughness: snap.rim.roughness ?? undefined,
    },
    tire: { hex: snap.tire.hex ?? null },
    leather: { hex: snap.leather.hex ?? null },
    suspension: { hex: snap.suspension.hex ?? null },
    liftInches: snap.liftInches ?? 0,
    bodyOptionIds: [...(snap.bodyOptionIds ?? [])],
  };
}
