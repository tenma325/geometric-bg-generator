import { getSketch } from "./index";
import type p5Types from "p5";
import type { Mode, Params } from "./types";

let currentInstance: p5Types | null = null;
let container: HTMLDivElement | null = null;

export async function loadSketch(
  mode: Mode,
  params: Params,
  colors: string[],
  bgColor: string,
  containerEl: HTMLDivElement
): Promise<void> {
  // Destroy existing instance
  if (currentInstance) {
    currentInstance.remove();
    currentInstance = null;
  }

  container = containerEl;
  const sketchFn = getSketch(mode, params, colors, bgColor);

  const p5 = (await import("p5")).default;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  (p5 as any).disableFriendlyErrors = true;

  currentInstance = new p5(sketchFn, container);
}

export function removeSketch(): void {
  if (currentInstance) {
    currentInstance.remove();
    currentInstance = null;
  }
}

export function savePNG(): void {
  if (currentInstance) {
    const d = new Date();
    const ts = `${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}-${String(d.getHours()).padStart(2,'0')}${String(d.getMinutes()).padStart(2,'0')}${String(d.getSeconds()).padStart(2,'0')}`;
    currentInstance.saveCanvas(`geo-bg-${ts}`, "png");
  }
}