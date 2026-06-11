# GEO.BG — Geometric Background Generator

> Generate infinite geometric & fluid animations: dithered flow fields, halftone liquids, pixel mosaics, and more. One click to infinite variations.

![Preview](https://img.shields.io/badge/status-live-brightgreen)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **9 Animation Modes:**

  **WebGL flow-field modes** (GPU fragment shader, domain-warped fbm noise):
  - **Halftone Flow** — liquid marble field rendered as a halftone dot grid, dot size follows the flow
  - **Pixel Dither** — palette-quantized pixels with Bayer ordered dithering at the band edges
  - **Mosaic Flow** — large quantized tiles with grid lines and center pins
  - **Liquid Silk** — the raw marble field, smooth and unquantized

  **p5.js modes:**
  - **Fluid Grid** — noise field with pixel grid overlay
  - **Contour** — topographic contour lines
  - **Voxel Sphere** — pixelated 3D sphere
  - **Metaballs** — blobs that merge and separate
  - **Geometric Flow** — triangulated mesh with flowing vertices

- **Controls:** Speed, Density, Complexity, Intensity, Warp sliders
- **Color Palettes:** 11 presets (with matching backgrounds) + custom color picker
- **Random Generate:** params + palette + noise seed, infinite variations
- **Deep links:** open a mode directly via URL hash, e.g. `/#pixelFlow`
- **Export:** PNG download (press `S`)

| Key | Action |
|-----|--------|
| `R` | Random Generate |
| `1–9` | Switch mode |
| `Space` | Pause/Resume |
| `S` | Download PNG |
| `F` | Toggle fullscreen |

## Quick Start

```bash
git clone https://github.com/tenma325/geometric-bg-generator.git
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
- WebGL2 fragment shader (flow-field modes, no extra deps)
- p5.js (instance mode, classic modes)
- Zustand (state)
- CSS Modules + CSS Variables
- GitHub Pages (deploy)

## How the flow-field shader works

One fullscreen pass in `src/webgl/shaders.ts`:

1. **Field** — simplex fbm with two rounds of domain warping (`p → fbm(p + warp·fbm(p + warp·fbm(p)))`), animated over time. This produces the marbled, liquid look.
2. **Tone** — contrast around the midpoint, then a sharpening curve that carves flat dark gaps and bright cores. The smooth value drives color, the sharpened value drives shape.
3. **Style** — the same field is rendered as halftone dots, Bayer-dithered pixels, mosaic tiles, or raw gradient.

## License

MIT
