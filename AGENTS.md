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

- `src/sketches/index.ts` — All 5 sketch factory functions + `getSketch` dispatcher
- `src/stores/useGeneratorStore.ts` — Zustand store (mode, params, colors, bgColor, paused)
- `src/components/Sidebar/` — Left sidebar UI
- `src/App.tsx` — Layout + canvas mount + keyboard shortcuts

## Deployment

Push to `main` → GitHub Actions deploys to GitHub Pages automatically.