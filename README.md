# F-150 Raptor R Configurator

Unofficial 3D vehicle configurator playground built with **Vite**, **Three.js**, and **GSAP**. Not affiliated with Ford Motor Company.

## Technology stack

| Layer | Choice |
| --- | --- |
| Language | JavaScript (ES modules) |
| Bundler / dev server | [Vite](https://vite.dev/) `^8.1.1` |
| 3D | [Three.js](https://threejs.org/) `^0.185.1` (GLTFLoader, OrbitControls) |
| Animation | [GSAP](https://gsap.com/) `^3.15.0` (camera focus) |
| UI | Vanilla DOM + CSS (`src/styles/app.css`) |
| Assets | GLB model under `public/models/` |
| State | Custom `ConfiguratorStore` with URL sync |

**Scripts:** `npm run dev` · `npm run build` · `npm run preview`

## Features

- Loads `public/models/2024_ford_f-150_raptor_r.glb`
- Paint colorways + gloss / satin / matte finish
- Wheels: calipers, alloys, tyres
- Trim: stock / blackout / chrome, carbon, suspension color
- Body part show/hide
- Interior leather color
- Manual camera presets (Views) — orbit stays under your control
- Live (assumed) USD total, review modal, shareable URL config

## Project layout

```
index.html
public/models/          # GLB asset
src/
  main.js               # Boot + wire UI
  data/config.js        # Catalog, prices, presets
  state/                # ConfiguratorStore (URL sync)
  scene/                # Truck load, materials, camera
  ui/                   # Panels and strips
  styles/app.css
```

---

Developed by [Net Solutions](https://www.netsolutions.com/)

- Website: [netsolutions.com](https://www.netsolutions.com/)
- About: [netsolutions.com/about](https://www.netsolutions.com/about/)

