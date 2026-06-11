import { VERT_SRC, FRAG_SRC } from "./shaders";
import type { Params } from "../sketches/types";

export interface FlowConfig {
  style: number; // 0 silk, 1 halftone, 2 pixel dither, 3 mosaic
  params: Params;
  colors: string[];
  bgColor: string;
  seed: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const UNIFORM_NAMES = [
  "uRes", "uTime", "uSeed", "uZoom", "uWarp", "uContrast",
  "uCell", "uStyle", "uColors", "uColorCount", "uBg",
] as const;

// Cell size range (CSS px) per style: [density=0, density=100]
const CELL_RANGE: Record<number, [number, number]> = {
  0: [8, 8],   // silk: unused
  1: [16, 5],  // halftone
  2: [22, 6],  // pixel dither
  3: [56, 18], // mosaic
};

export class FlowEngine {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private uniforms = {} as Record<(typeof UNIFORM_NAMES)[number], WebGLUniformLocation | null>;
  private raf = 0;
  private phase = 0;
  private lastMs = 0;
  private paused = false;
  private speedFactor = 0.2;
  private dpr = Math.min(window.devicePixelRatio || 1, 2);
  private onResize: () => void;

  constructor(private container: HTMLDivElement) {
    this.canvas = document.createElement("canvas");
    this.canvas.style.cssText = "width:100%;height:100%;display:block;";
    container.appendChild(this.canvas);

    const gl = this.canvas.getContext("webgl2", { antialias: false });
    if (!gl) {
      container.removeChild(this.canvas);
      throw new Error("WebGL2 is not available");
    }
    this.gl = gl;

    const program = gl.createProgram()!;
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT_SRC],
      [gl.FRAGMENT_SHADER, FRAG_SRC],
    ] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        throw new Error(`Shader compile error: ${gl.getShaderInfoLog(sh)}`);
      }
      gl.attachShader(program, sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(`Program link error: ${gl.getProgramInfoLog(program)}`);
    }
    gl.useProgram(program);
    for (const name of UNIFORM_NAMES) {
      this.uniforms[name] = gl.getUniformLocation(program, name);
    }

    this.onResize = () => this.resize();
    window.addEventListener("resize", this.onResize);
    this.resize();

    this.lastMs = performance.now();
    const loop = (ms: number) => {
      this.raf = requestAnimationFrame(loop);
      const dt = Math.min((ms - this.lastMs) / 1000, 0.1);
      this.lastMs = ms;
      if (!this.paused) {
        this.phase += dt * this.speedFactor;
        this.render();
      }
    };
    this.raf = requestAnimationFrame(loop);
  }

  update(config: FlowConfig): void {
    const { gl, uniforms: u } = this;
    const p = config.params;
    const map = (v: number, lo: number, hi: number) => lerp(lo, hi, v / 100);

    this.speedFactor = map(p.speed, 0.04, 0.9);
    gl.uniform1f(u.uZoom, map(p.complexity, 0.6, 3.0));
    gl.uniform1f(u.uWarp, map(p.warp, 0.4, 3.2));
    gl.uniform1f(u.uContrast, map(p.intensity, 0.9, 2.6));
    const [cellLo, cellHi] = CELL_RANGE[config.style];
    gl.uniform1f(u.uCell, Math.max(2, map(p.density, cellLo, cellHi)) * this.dpr);
    gl.uniform1i(u.uStyle, config.style);
    gl.uniform1f(u.uSeed, config.seed);

    const colors = config.colors.length >= 2 ? config.colors : [config.colors[0], config.colors[0]];
    const count = Math.min(colors.length, 6);
    const flat = new Float32Array(18);
    for (let i = 0; i < count; i++) flat.set(hexToRgb(colors[i]), i * 3);
    gl.uniform3fv(u.uColors, flat);
    gl.uniform1i(u.uColorCount, count);
    gl.uniform3f(u.uBg, ...hexToRgb(config.bgColor));

    if (this.paused) this.render(); // reflect changes while frozen
  }

  setPaused(paused: boolean): void {
    this.paused = paused;
  }

  savePNG(filename: string): void {
    this.render(); // ensure the buffer holds a fresh frame (no preserveDrawingBuffer)
    this.canvas.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = filename;
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.canvas.remove();
  }

  private resize(): void {
    const w = Math.max(1, Math.floor(this.container.clientWidth * this.dpr));
    const h = Math.max(1, Math.floor(this.container.clientHeight * this.dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w;
      this.canvas.height = h;
      this.gl.viewport(0, 0, w, h);
      this.gl.uniform2f(this.uniforms.uRes, w, h);
    }
  }

  private render(): void {
    const { gl } = this;
    gl.uniform1f(this.uniforms.uTime, this.phase);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
