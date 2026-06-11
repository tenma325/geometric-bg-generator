export type Mode =
  // WebGL shader modes (flow field)
  | "halftoneFlow"
  | "pixelFlow"
  | "mosaicFlow"
  | "silkFlow"
  // p5 modes
  | "fluidGrid"
  | "contour"
  | "voxelSphere"
  | "metaballs"
  | "geoFlow";

export const SHADER_STYLES: Partial<Record<Mode, number>> = {
  silkFlow: 0,
  halftoneFlow: 1,
  pixelFlow: 2,
  mosaicFlow: 3,
};

export function isShaderMode(mode: Mode): boolean {
  return mode in SHADER_STYLES;
}

export interface Params {
  speed: number;
  density: number;
  complexity: number;
  intensity: number;
  warp: number;
}

export interface SketchConfig {
  mode: Mode;
  params: Params;
  colors: string[];
  bgColor: string;
  paused: boolean;
}

export const PRESET_PALETTES: { name: string; colors: string[]; bg?: string }[] = [
  { name: "Holo", colors: ["#2b4bd8", "#9fb7ff", "#fff3ea", "#ffb37a", "#ff5fa8"], bg: "#07070d" },
  { name: "Viridis", colors: ["#1a1240", "#3b528b", "#21918c", "#5ec962", "#fde725"], bg: "#0a0a1a" },
  { name: "Primaries", colors: ["#1c1c1c", "#2b50d8", "#e8442e", "#f5a623"], bg: "#e8e4da" },
  { name: "Indigo", colors: ["#1c2f7d", "#3956b5", "#9db4e8", "#f2f5fd"], bg: "#16276b" },
  { name: "Dusk", colors: ["#2a2438", "#54466b", "#7d88c4", "#e8a8b8", "#f7d4d4"], bg: "#16131f" },
  { name: "Neon Purple", colors: ["#667eea", "#764ba2", "#f093fb"] },
  { name: "Cyber Cyan", colors: ["#0ff", "#0077ff", "#00ffcc"] },
  { name: "Lava", colors: ["#ff4400", "#ff8800", "#ffcc00"] },
  { name: "Toxic", colors: ["#43e97b", "#00ff88", "#aaff00"] },
  { name: "Aurora", colors: ["#00d2ff", "#3a7bd5", "#667eea"] },
  { name: "Sunset", colors: ["#fa709a", "#fee140", "#fa709a"] },
];

export const MODES: { id: Mode; label: string }[] = [
  { id: "halftoneFlow", label: "Halftone Flow" },
  { id: "pixelFlow", label: "Pixel Dither" },
  { id: "mosaicFlow", label: "Mosaic Flow" },
  { id: "silkFlow", label: "Liquid Silk" },
  { id: "fluidGrid", label: "Fluid Grid" },
  { id: "contour", label: "Contour" },
  { id: "voxelSphere", label: "Voxel Sphere" },
  { id: "metaballs", label: "Metaballs" },
  { id: "geoFlow", label: "Geometric Flow" },
];
