import type p5Types from "p5";
import type { Params } from "./types";

export type SketchFactory = (
  params: Params,
  colors: string[],
  bgColor: string
) => (p: p5Types) => void;

// ── helpers ──────────────────────────────────────────────────────────────────

function lerpColorArray(p: p5Types, t: number, colors: string[]): [number, number, number] {
  if (colors.length === 1) {
    const c = p.color(colors[0]);
    return [p.red(c), p.green(c), p.blue(c)];
  }
  const tScaled = t * (colors.length - 1);
  const idx = Math.min(Math.floor(tScaled), colors.length - 2);
  const localT = tScaled - idx;
  const c1 = p.color(colors[idx]);
  const c2 = p.color(colors[idx + 1]);
  return [
    p.lerp(p.red(c1), p.red(c2), localT),
    p.lerp(p.green(c1), p.green(c2), localT),
    p.lerp(p.blue(c1), p.blue(c2), localT),
  ];
}

function mapParam(v: number, lo = 0, hi = 1): number {
  return lo + (v / 100) * (hi - lo);
}

// ── 1. Fluid Grid ─────────────────────────────────────────────────────────────

export function fluidGrid(
  params: Params,
  colors: string[],
  bgColor: string
): (p: p5Types) => void {
  return (p: p5Types) => {
    const CELL_BASE = 8;

    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.pixelDensity(1);
      p.colorMode(p.RGB, 255, 255, 255, 255);
    };

    p.draw = () => {
      const t = p.millis() * 0.0001 * mapParam(params.speed, 0.2, 2);
      const cellSize = Math.max(2, Math.floor(CELL_BASE + mapParam(params.density, 12, 2)));
      const freq = mapParam(params.complexity, 0.003, 0.015);
      const intensity = mapParam(params.intensity, 0.4, 1);

      p.background(p.color(bgColor));

      const bg = p.color(bgColor);
      p.blendMode(p.BLEND);
      p.noStroke();

      for (let x = 0; x < p.width; x += cellSize) {
        for (let y = 0; y < p.height; y += cellSize) {
          const n = p.noise(x * freq, y * freq, t * 4);
          const alpha = Math.floor(n * 255 * intensity);
          if (alpha < 8) continue;

          const [r, g, b] = lerpColorArray(p, n, colors);
          p.fill(r, g, b, alpha);
          p.rect(x, y, cellSize - 1, cellSize - 1);
        }
      }

      // Pixel grid overlay
      p.stroke(20, 20, 40, 120);
      p.strokeWeight(0.5);
      for (let x = 0; x < p.width; x += cellSize) {
        p.line(x, 0, x, p.height);
      }
      for (let y = 0; y < p.height; y += cellSize) {
        p.line(0, y, p.width, y);
      }
    };

    p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);
  };
}

// ── 2. Contour ────────────────────────────────────────────────────────────────

export function contour(
  params: Params,
  colors: string[],
  bgColor: string
): (p: p5Types) => void {
  return (p: p5Types) => {
    let t = 0;

    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.pixelDensity(1);
      p.colorMode(p.RGB, 255, 255, 255, 255);
    };

    p.draw = () => {
      const speed = mapParam(params.speed, 0.3, 3);
      t += 0.002 * speed;

      // Unused variable: suppress TypeScript error

      const levels = Math.floor(mapParam(params.density, 5, 25));
      const freq = mapParam(params.complexity, 0.004, 0.018);
      const intensity = mapParam(params.intensity, 0.5, 1);
      const cx = p.width / 2;
      const cy = p.height / 2;

      p.noFill();
      p.blendMode(p.ADD);

      for (let i = 0; i < levels; i++) {
        const t_level = i / levels;
        const threshold = 0.5 + 0.3 * Math.sin(t * 2 + i * 0.4);
        const [r, g, b] = lerpColorArray(p, t_level, colors);

        p.stroke(r, g, b, Math.floor(200 * intensity * (0.4 + t_level * 0.6)));
        p.strokeWeight(mapParam(params.complexity, 0.8, 2.5));

        p.beginShape();
        const steps = Math.floor(mapParam(params.density, 60, 200));
        for (let s = 0; s <= steps; s++) {
          const angle = (s / steps) * Math.PI * 2;
          const radius = Math.min(p.width, p.height) * 0.38;
          const nx = cx + Math.cos(angle) * radius;
          const ny = cy + Math.sin(angle) * radius;
          const n = p.noise(nx * freq + t * 2, ny * freq + t * 2, t * 3);
          const r2 = radius * (0.5 + (n - threshold) * 0.8 * (1 - t_level * 0.5));
          p.vertex(cx + Math.cos(angle) * r2, cy + Math.sin(angle) * r2);
        }
        p.endShape(p.CLOSE);
      }

      p.blendMode(p.BLEND);
    };

    p.windowResized = () => p.resizeCanvas(p.windowWidth, p.windowHeight);
  };
}

// ── 3. Voxel Sphere ───────────────────────────────────────────────────────────

export function voxelSphere(
  params: Params,
  colors: string[],
  bgColor: string
): (p: p5Types) => void {
  return (p: p5Types) => {
    let rotY = 0;
    let rotX = 0;

    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight, p.WEBGL);
      p.pixelDensity(1);
      p.colorMode(p.RGB, 255, 255, 255, 255);
    };

    p.draw = () => {
      const speed = mapParam(params.speed, 0.003, 0.025);
      rotY += speed;
      rotX += speed * 0.3;

      p.background(p.color(bgColor));

      const intensity = mapParam(params.intensity, 0.6, 1);
      const freq = mapParam(params.complexity, 0.6, 2.5);
      const segments = Math.floor(mapParam(params.density, 8, 40));
      const r = Math.min(p.width, p.height) * 0.35;

      p.rotateY(rotY);
      p.rotateX(rotX);

      // Glow pass
      p.blendMode(p.ADD);
      for (let pass = 0; pass < 3; pass++) {
        const passR = r * (1 + pass * 0.04);
        const passAlpha = 30 * intensity * (1 - pass * 0.3);
        p.noStroke();
        p.fill(100, 80, 255, passAlpha);
        p.sphere(passR, segments, segments);
      }

      p.blendMode(p.BLEND);
      p.noStroke();

      const latS = segments;
      const lonS = segments;
      for (let lat = 0; lat <= latS; lat++) {
        const theta = (lat / latS) * Math.PI;
        for (let lon = 0; lon <= lonS; lon++) {
          const phi = (lon / lonS) * Math.PI * 2;

          const n = p.noise(
            Math.sin(theta) * Math.cos(phi) * freq + rotY,
            Math.cos(theta) * freq,
            Math.sin(theta) * Math.sin(phi) * freq
          );
          const d = r * (0.92 + (n - 0.5) * 0.16 * mapParam(params.complexity, 0.3, 1));

          const x = d * Math.sin(theta) * Math.cos(phi);
          const y = -d * Math.cos(theta);
          const z = d * Math.sin(theta) * Math.sin(phi);

          const t_color = (lat / latS + lon / lonS + rotY * 0.1) % 1;
          const [r_c, g_c, b_c] = lerpColorArray(p, t_color, colors);
          p.fill(r_c * intensity, g_c * intensity, b_c * intensity);
          p.push();
          p.translate(x, y, z);
          const dotR = mapParam(params.density, 4, 10);
          p.sphere(dotR, 4, 4);
          p.pop();
        }
      }
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      p.translate(-p.width / 2, -p.height / 2);
    };
  };
}

// ── 4. Metaballs ─────────────────────────────────────────────────────────────

interface Metaball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
}

export function metaballs(
  params: Params,
  colors: string[],
  bgColor: string
): (p: p5Types) => void {
  return (p: p5Types) => {
    let balls: Metaball[] = [];
    let t = 0;
    const GRID = 6; // will be overridden by density

    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.pixelDensity(1);
      p.colorMode(p.RGB, 255, 255, 255, 255);
      initBalls();
    };

    function initBalls(): void {
      balls = [];
      const count = Math.floor(mapParam(params.density, 4, 16));
      for (let i = 0; i < count; i++) {
        balls.push({
          x: Math.random() * p.width,
          y: Math.random() * p.height,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          radius: mapParam(params.density, 60, 120),
        });
      }
    }

    p.draw = () => {
      const speed = mapParam(params.speed, 0.5, 4);
      t += 0.005 * speed;

      p.background(p.color(bgColor));

      const intensity = mapParam(params.intensity, 0.5, 1);
      const threshold = mapParam(params.complexity, 1.2, 2.8);
      const gridSize = Math.max(4, Math.floor(mapParam(params.density, 16, 4)));

      // Update balls
      const freq = mapParam(params.complexity, 0.003, 0.01);
      for (const ball of balls) {
        const nvx = p.noise(ball.x * freq, ball.y * freq, t * 2) - 0.5;
        const nvy = p.noise(ball.y * freq, ball.x * freq, t * 2 + 100) - 0.5;
        ball.vx += nvx * 0.3 * speed;
        ball.vy += nvy * 0.3 * speed;
        ball.vx *= 0.92;
        ball.vy *= 0.92;
        ball.x += ball.vx * speed;
        ball.y += ball.vy * speed;
        if (ball.x < 0) ball.x = p.width;
        if (ball.x > p.width) ball.x = 0;
        if (ball.y < 0) ball.y = p.height;
        if (ball.y > p.height) ball.y = 0;
      }

      // Draw metaballs via threshold field
      p.loadPixels();
      for (let x = 0; x < p.width; x += gridSize) {
        for (let y = 0; y < p.height; y += gridSize) {
          let field = 0;
          for (const ball of balls) {
            const dx = x - ball.x;
            const dy = y - ball.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 1) field += ball.radius * 0.1;
            else field += (ball.radius * ball.radius) / d2;
          }

          if (field > threshold) {
            const t_field = Math.min(1, (field - threshold) / (threshold * 0.8));
            const [r, g, b] = lerpColorArray(p, t_field, colors);
            const alpha = Math.floor(t_field * 220 * intensity);
            p.fill(r, g, b, alpha);
            p.noStroke();
            p.rect(x, y, gridSize, gridSize);
          }
        }
      }
      p.updatePixels();

      // Grid overlay
      p.stroke(20, 20, 50, 60);
      p.strokeWeight(0.5);
      for (let x = 0; x < p.width; x += gridSize) {
        p.line(x, 0, x, p.height);
      }
      for (let y = 0; y < p.height; y += gridSize) {
        p.line(0, y, p.width, y);
      }
    };

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
    };
  };
}

// ── 5. Geometric Flow ─────────────────────────────────────────────────────────

interface GeoNode {
  x: number;
  y: number;
  ox: number;
  oy: number;
  nx: number;
  ny: number;
}

export function geoFlow(
  params: Params,
  colors: string[],
  bgColor: string
): (p: p5Types) => void {
  return (p: p5Types) => {
    let nodes: GeoNode[] = [];
    let cols = 0;
    let rows = 0;
    const CELL = 32;
    let t = 0;

    p.setup = () => {
      p.createCanvas(p.windowWidth, p.windowHeight);
      p.colorMode(p.RGB, 255, 255, 255, 255);
      initGrid();
    };

    function initGrid(): void {
      cols = Math.ceil(p.width / CELL) + 2;
      rows = Math.ceil(p.height / CELL) + 2;
      nodes = [];
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const ox = c * CELL;
          const oy = r * CELL;
          nodes.push({ x: ox, y: oy, ox, oy, nx: ox, ny: oy });
        }
      }
    }

    p.draw = () => {
      const speed = mapParam(params.speed, 0.2, 2.5);
      t += 0.003 * speed;

      const bg = p.color(bgColor);
      bg.setAlpha(255);
      p.background(bg);

      const freq = mapParam(params.complexity, 0.004, 0.018);
      const intensity = mapParam(params.intensity, 0.4, 1);
      const freqX = mapParam(params.density, 0.006, 0.02);

      // Update node positions via noise
      for (const node of nodes) {
        const n = p.noise(node.ox * freqX + t * 2, node.oy * freqX + t * 3);
        const nx = p.noise(node.ox * freq + t, node.oy * freq, t + 50);
        const ny = p.noise(node.ox * freq, node.oy * freq, t + 150);
        const disp = mapParam(params.complexity, 8, 28);
        node.x = node.ox + (nx - 0.5) * disp * 2;
        node.y = node.oy + (ny - 0.5) * disp * 2;
        node.nx = n;
      }

      // Draw triangles (delaunay-ish: split each quad into 2 triangles)
      p.blendMode(p.ADD);
      for (let r = 0; r < rows - 1; r++) {
        for (let c = 0; c < cols - 1; c++) {
          const i0 = r * cols + c;
          const i1 = r * cols + c + 1;
          const i2 = (r + 1) * cols + c;
          const i3 = (r + 1) * cols + c + 1;

          drawTri(nodes[i0], nodes[i1], nodes[i2], colors, intensity, p);
          drawTri(nodes[i1], nodes[i3], nodes[i2], colors, intensity, p);
        }
      }

      // Grid dots
      p.blendMode(p.BLEND);
      p.noStroke();
      for (const node of nodes) {
        const [r, g, b] = lerpColorArray(p, node.nx, colors);
        p.fill(r * intensity, g * intensity, b * intensity, 150);
        p.circle(node.x, node.y, 2);
      }
    };

    function drawTri(
      a: GeoNode,
      b: GeoNode,
      c: GeoNode,
      colors: string[],
      intensity: number,
      p: p5Types
    ): void {
      const t_color = (a.nx + b.nx + c.nx) / 3;
      const [r, g, bv] = lerpColorArray(p, t_color, colors);
      p.fill(r * intensity, g * intensity, bv * intensity, 60);
      p.noStroke();
      p.triangle(a.x, a.y, b.x, b.y, c.x, c.y);

      // Edge lines
      p.stroke(r * intensity, g * intensity, bv * intensity, 80);
      p.strokeWeight(0.5);
      p.line(a.x, a.y, b.x, b.y);
      p.line(b.x, b.y, c.x, c.y);
      p.line(c.x, c.y, a.x, a.y);
    }

    p.windowResized = () => {
      p.resizeCanvas(p.windowWidth, p.windowHeight);
      initGrid();
    };
  };
}

// ── Dispatcher ─────────────────────────────────────────────────────────────────

import type { Mode } from "./types";

export function getSketch(
  mode: Mode,
  params: Params,
  colors: string[],
  bgColor: string
): (p: p5Types) => void {
  switch (mode) {
    case "fluidGrid":   return fluidGrid(params, colors, bgColor);
    case "contour":     return contour(params, colors, bgColor);
    case "voxelSphere": return voxelSphere(params, colors, bgColor);
    case "metaballs":   return metaballs(params, colors, bgColor);
    case "geoFlow":     return geoFlow(params, colors, bgColor);
    default:
      throw new Error(`Not a p5 mode: ${mode}`);
  }
}