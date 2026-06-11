# AGENTS.md — Geometric Background Generator

## Hard Constraints

- p5.js renders ONLY inside `<canvas>` element — never block main thread
- All colors via CSS variables — no raw hex in component files
- Use p5 instance mode (no global pollution)
- No `console.log` in p5 `draw()` loop
- Always `pixelDensity(1)` in setup
- Always `p5.disableFriendlyErrors = true` before setup
- Store p5 instance reference — call `instance.remove()` on unmount to prevent memory leaks
- TypeScript strict mode — no `any`

## Development

```bash
npm install
npm run dev    # http://localhost:5173
npm run build  # production build
```

## Key Architecture

- `src/webgl/flowEngine.ts` — WebGL2 engine for the 4 shader modes (fullscreen triangle, uniform updates without recompiling, pause, PNG export)
- `src/webgl/shaders.ts` — GLSL: domain-warped fbm field + 4 render styles (silk / halftone / pixel dither / mosaic)
- `src/sketches/index.ts` — The 5 p5 sketch factory functions + `getSketch` dispatcher
- `src/sketches/sketchManager.ts` — Routes a mode to the WebGL engine or a p5 instance; owns pause + PNG export
- `src/stores/useGeneratorStore.ts` — Zustand store (mode, params, colors, bgColor, seed, paused)
- `src/components/Sidebar/` — Left sidebar UI
- `src/App.tsx` — Layout + canvas mount + keyboard shortcuts

Shader-mode rule: param/color changes must update uniforms on the live engine (no
engine re-creation) so the animation never resets while dragging sliders.

## Deployment

Push to `main` → GitHub Actions deploys to GitHub Pages automatically.