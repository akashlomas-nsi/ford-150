# Vehicle Visualizer Contract (v1)

Catalog-agnostic **input** and **event** contract between a platform host and a pluggable 3D visualizer.

Platform owns pricing, stock, catalog UI, and selection state.  
Visualizer owns GLB load, Three.js (or another engine), and applying visual changes.

## Plug-and-play

1. Implement [`VehicleVisualizerPort`](./index.js) (or register `<vehicle-visualizer>` that exposes the same methods).
2. Deploy an ESM entry that registers the custom element.
3. Point the host `VITE_VISUALIZER_ENTRY` (or equivalent) at that entry URL.
4. Host must not import Three.js / engine code; visualizer must not import platform catalog/pricing.

### Replace procedure

Ship a new embed that registers the same element tag (`vehicle-visualizer`) and Port methods. Update the host entry URL. No host UI changes if payloads stay on protocol version 1.

### Future: iframe adapter

An iframe + `postMessage` adapter can implement the same Port for untrusted or non-JS engines. Not required for the default in-page Custom Element embed.

## Port methods (platform → visualizer)

| Method | Payload | Notes |
| --- | --- | --- |
| `init({ modelUrl })` | Absolute or same-origin GLB URL | Resolves when load finishes (or rejects) |
| `setConfig(config)` | [`VisualConfig`](#visualconfig) | No price fields |
| `focus(key, duration?)` | `FocusKey` | `default \| front \| hood \| cabin \| wheels \| bed \| rear` |
| `setCabinLights(enabled)` | `boolean` | Interior dome lights |
| `dispose()` | — | Tear down renderer / listeners |
| `on(event, handler)` | — | Returns unsubscribe |

## VisualConfig

```ts
{
  paint: { hex: string, finish: { roughness: number, metalness: number } },
  trim: { mode: string, carbonOn: boolean },
  caliper: { hex: string | null },
  rim: { hex: string | null, metalness?: number, roughness?: number },
  tire: { hex: string | null },
  leather: { hex: string | null },
  suspension: { hex: string | null },
  liftInches: number,
  bodyOptionIds: string[]   // opaque option ids; visualizer maps to mesh groups
}
```

## Events (visualizer → platform)

| Event | Detail |
| --- | --- |
| `progress` | `{ ratio: number }` (0–1) |
| `ready` | `{ capabilities?: { lift: boolean } }` |
| `configApplied` | `{ requestId?: string }` |
| `error` | `{ code: string, message: string }` |
| `viewChanged` | reserved |

Custom element also dispatches DOM events: `vehicle-visualizer:progress`, `:ready`, `:configApplied`, `:error`, `:viewChanged`.

## Versioning

- `PROTOCOL_VERSION` in `index.js` is currently `1`.
- Breaking payload or method changes require a new major version and a new embed URL or dual registration strategy.
