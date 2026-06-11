import { getSketch } from "./index";
import type p5Types from "p5";
import type { Mode, Params } from "./types";
import { SHADER_STYLES, isShaderMode } from "./types";
import { FlowEngine } from "../webgl/flowEngine";

let currentInstance: p5Types | null = null;
let engine: FlowEngine | null = null;
let engineContainer: HTMLDivElement | null = null;
let paused = false;

export async function loadSketch(
  mode: Mode,
  params: Params,
  colors: string[],
  bgColor: string,
  seed: number,
  containerEl: HTMLDivElement
): Promise<void> {
  if (isShaderMode(mode)) {
    // p5 -> shader: drop the p5 instance
    if (currentInstance) {
      currentInstance.remove();
      currentInstance = null;
    }
    // Reuse the live engine so param changes don't reset the animation
    if (!engine || engineContainer !== containerEl) {
      engine?.dispose();
      engine = new FlowEngine(containerEl);
      engineContainer = containerEl;
      engine.setPaused(paused);
    }
    engine.update({ style: SHADER_STYLES[mode]!, params, colors, bgColor, seed });
    return;
  }

  // shader -> p5: drop the engine
  if (engine) {
    engine.dispose();
    engine = null;
    engineContainer = null;
  }
  if (currentInstance) {
    currentInstance.remove();
    currentInstance = null;
  }

  const sketchFn = getSketch(mode, params, colors, bgColor);

  const p5 = (await import("p5")).default;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (p5 as any).disableFriendlyErrors = true;

  currentInstance = new p5(sketchFn, containerEl);
  if (paused) currentInstance.noLoop();
}

export function removeSketch(): void {
  if (currentInstance) {
    currentInstance.remove();
    currentInstance = null;
  }
  if (engine) {
    engine.dispose();
    engine = null;
    engineContainer = null;
  }
}

export function setPaused(value: boolean): void {
  paused = value;
  engine?.setPaused(value);
  if (currentInstance) {
    if (value) currentInstance.noLoop();
    else currentInstance.loop();
  }
}

export function savePNG(): void {
  const d = new Date();
  const ts = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}${String(d.getSeconds()).padStart(2, "0")}`;
  if (engine) {
    engine.savePNG(`geo-bg-${ts}.png`);
  } else if (currentInstance) {
    currentInstance.saveCanvas(`geo-bg-${ts}`, "png");
  }
}
