export type Mode =
  | "fluidGrid"
  | "contour"
  | "voxelSphere"
  | "metaballs"
  | "geoFlow";

export interface Params {
  speed: number;
  density: number;
  complexity: number;
  intensity: number;
}

export interface SketchConfig {
  mode: Mode;
  params: Params;
  colors: string[];
  bgColor: string;
  paused: boolean;
}

export const PRESET_PALETTES: { name: string; colors: string[] }[] = [
  { name: "Neon Purple", colors: ["#667eea", "#764ba2", "#f093fb"] },
  { name: "Cyber Cyan", colors: ["#0ff", "#0077ff", "#00ffcc"] },
  { name: "Lava", colors: ["#ff4400", "#ff8800", "#ffcc00"] },
  { name: "Toxic", colors: ["#43e97b", "#00ff88", "#aaff00"] },
  { name: "Aurora", colors: ["#00d2ff", "#3a7bd5", "#667eea"] },
  { name: "Sunset", colors: ["#fa709a", "#fee140", "#fa709a"] },
];

export const MODES: { id: Mode; label: string }[] = [
  { id: "fluidGrid", label: "Fluid Grid" },
  { id: "contour", label: "Contour" },
  { id: "voxelSphere", label: "Voxel Sphere" },
  { id: "metaballs", label: "Metaballs" },
  { id: "geoFlow", label: "Geometric Flow" },
];