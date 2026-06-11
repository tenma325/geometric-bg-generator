# GEO.BG — Geometric Background Generator

> Generate infinite geometric animations: fluid grids, contours, voxel spheres, metaballs, and geometric flows. One click to infinite variations.

![Preview](https://img.shields.io/badge/status-live-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **5 Animation Modes:**
  - **Fluid Grid** — Fluid simulation with pixel grid overlay (X post #1 inspired)
  - **Contour** — 3D contour lines / topographic map effect (X post #2)
  - **Voxel Sphere** — Pixelated 3D sphere with gradient texture (X post #3)
  - **Metaballs** — Blobs that merge and separate (X post #2)
  - **Geometric Flow** — Delaunay triangulation with flowing vertices (original)

- **Full Controls:** Speed, Density, Complexity, Intensity sliders
- **Color Palettes:** 6 presets + custom color picker
- **Background Color:** Fully customizable
- **Random Generate:** One click for infinite variations
- **Export:** PNG download (press `S`), keyboard shortcuts
- **Keyboard Shortcuts:**

| Key | Action |
|-----|--------|
| `R` | Random Generate |
| `1–5` | Switch mode |
| `Space` | Pause/Resume |
| `S` | Download PNG |
| `F` | Toggle fullscreen |

## Quick Start

```bash
git clone https://github.com/YOUR_USERNAME/geometric-bg-generator.git
cd geometric-bg-generator
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173)

## Build & Deploy

```bash
npm run build
npm run preview
```

Push to `main` branch → auto-deploys to GitHub Pages.

## Tech Stack

- React 19 + Vite 6 + TypeScript
- p5.js (instance mode)
- Zustand (state)
- CSS Modules + CSS Variables
- GitHub Pages (deploy)

## License

MIT