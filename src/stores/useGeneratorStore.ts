import { create } from "zustand";
import type { Mode, Params } from "../sketches/types";
import { PRESET_PALETTES } from "../sketches/types";

interface GeneratorState {
  mode: Mode;
  params: Params;
  colors: string[];
  bgColor: string;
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
  mode: "fluidGrid",
  params: { speed: 50, density: 50, complexity: 50, intensity: 70 },
  colors: PRESET_PALETTES[0].colors,
  bgColor: "#050510",
  paused: false,
  fullscreen: false,

  setMode: (mode) => set({ mode }),

  setParam: (key, value) =>
    set((state) => ({ params: { ...state.params, [key]: value } })),

  setColors: (colors) => set({ colors }),

  randomize: () =>
    set((state) => {
      const palette = PRESET_PALETTES[Math.floor(Math.random() * PRESET_PALETTES.length)];
      return {
        params: {
          speed: Math.floor(Math.random() * 100),
          density: Math.floor(Math.random() * 100),
          complexity: Math.floor(Math.random() * 100),
          intensity: Math.floor(Math.random() * 100),
        },
        colors: palette.colors,
      };
    }),

  togglePause: () => set((state) => ({ paused: !state.paused })),

  toggleFullscreen: () => set((state) => ({ fullscreen: !state.fullscreen })),

  setBgColor: (bgColor) => set({ bgColor }),
}));