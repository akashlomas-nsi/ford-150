# F-150 Raptor R Configurator

Unofficial 3D vehicle configurator playground built with **Vite**, **Three.js**, and **GSAP**. Not affiliated with Ford Motor Company.

## Versions (side by side)

| Route | Implementation |
| --- | --- |
| [`/`](http://localhost:5173/) | Chooser |
| [`/v1/`](http://localhost:5173/v1/) | **Monolith** — UI + store + Three.js in one app (original) |
| [`/v2/`](http://localhost:5173/v2/) | **MFE** — platform host + pluggable visualizer via Port contract |

```bash
npm install
npm run dev
```

Then open `/`, `/v1/`, or `/v2/`.

**Scripts:** `npm run dev` · `npm run build` · `npm run preview`

## Architecture (v2)

Platform owns catalog, pricing, panels, URL share.  
Visualizer owns GLB ingest and Three.js rendering.

Communication is only through [`packages/visualizer-contract`](packages/visualizer-contract) (`VehicleVisualizerPort`, `VisualConfig`, events). See [API.md](packages/visualizer-contract/API.md) for the plug-and-play integration guide.

Default embed: in-page `<vehicle-visualizer>` custom element ([`apps/visualizer/src/embed.js`](apps/visualizer/src/embed.js)).  
Optional: set `VITE_VISUALIZER_ENTRY` in `apps/v2/.env` to load a remote ESM entry instead.  
iframe adapter is a documented future Port implementation (not shipped).

## Project layout

```
index.html                 # version chooser
v1/index.html              # monolith entry
v2/index.html              # MFE platform entry
public/models/             # shared GLB
apps/
  v1/src/                  # monolith source
  v2/src/                  # platform host (no Three.js imports)
  visualizer/src/          # visualizer MFE (scene + embed)
packages/
  visualizer-contract/     # Port + API docs
```

## Features (both versions)

- Loads `public/models/2024_ford_f-150_raptor_r.glb`
- Paint colorways + gloss / satin / matte finish
- Wheels: calipers, alloys, tyres
- Trim: stock / blackout / chrome, carbon, suspension color
- Body part show/hide
- Interior leather color
- Manual camera presets (Views); free orbit always available
- Live (assumed) USD total, review modal, shareable URL config
- Save / Resume / Clear draft via `localStorage` (survives hours or days in the same browser)

## Technology stack

| Layer | Choice |
| --- | --- |
| Language | JavaScript (ES modules) |
| Bundler / dev server | [Vite](https://vite.dev/) `^8.1.1` (MPA) |
| 3D | [Three.js](https://threejs.org/) `^0.185.1` (v1 + visualizer only) |
| Animation | [GSAP](https://gsap.com/) `^3.15.0` (camera focus) |
| UI | Vanilla DOM + CSS |
| State | Custom `ConfiguratorStore` with URL sync |

---

Developed by [Net Solutions](https://www.netsolutions.com/)

- Website: [netsolutions.com](https://www.netsolutions.com/)
- About: [netsolutions.com/about](https://www.netsolutions.com/about/)
