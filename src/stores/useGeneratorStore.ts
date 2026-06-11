import { create } from "zustand";
import type { Mode, Params } from "../sketches/types";
import { MODES, PRESET_PALETTES } from "../sketches/types";

// Allow deep-linking a mode via URL hash, e.g. /#pixelFlow
function initialMode(): Mode {
  const h = window.location.hash.replace("#", "");
  return MODES.some((m) => m.id === h) ? (h as Mode) : "halftoneFlow";
}

interface GeneratorState {
  mode: Mode;
  params: Params;
  colors: string[];
  bgColor: string;
  seed: number;
  paused: boolean;
  fullscreen: boolean;

  setMode: (mode: Mode) => void;
  setParam: (key: keyof Params, value: number) => void;
  setColors: (colors: string[]) => void;
  randomize: () => void;
  togglePause: () => void;
  toggleFullscreen: () => void;
  setBgColor: (color: string) => void;
}

export const useGeneratorStore = create<GeneratorState>((set) => ({
  mode: initialMode(),
  params: { speed: 40, density: 65, complexity: 35, intensity: 70, warp: 60 },
  colors: PRESET_PALETTES[0].colors,
  bgColor: PRESET_PALETTES[0].bg ?? "#050510",
  seed: 0,
  paused: false,
  fullscreen: false,

  setMode: (mode) => set({ mode }),

  setParam: (key, value) =>
    set((state) => ({ params: { ...state.params, [key]: value } })),

  setColors: (colors) => set({ colors }),

  randomize: () =>
    set(() => {
      const palette = PRESET_PALETTES[Math.floor(Math.random() * PRESET_PALETTES.length)];
      return {
        params: {
          speed: 20 + Math.floor(Math.random() * 60),
          density: Math.floor(Math.random() * 100),
          complexity: Math.floor(Math.random() * 100),
          intensity: 30 + Math.floor(Math.random() * 70),
          warp: Math.floor(Math.random() * 100),
        },
        colors: palette.colors,
        ...(palette.bg ? { bgColor: palette.bg } : {}),
        seed: Math.random() * 100,
      };
    }),

  togglePause: () => set((state) => ({ paused: !state.paused })),

  toggleFullscreen: () => set((state) => ({ fullscreen: !state.fullscreen })),

  setBgColor: (bgColor) => set({ bgColor }),
}));
