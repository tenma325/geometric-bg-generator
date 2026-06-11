import { useGeneratorStore } from "../../stores/useGeneratorStore";
import { MODES, PRESET_PALETTES } from "../../sketches/types";
import type { Mode, Params } from "../../sketches/types";
import styles from "./Sidebar.module.css";

interface Props {
  onRandom: () => void;
}

export default function Sidebar({ onRandom }: Props) {
  const { mode, params, colors, bgColor, setMode, setParam, setColors, setBgColor } =
    useGeneratorStore();

  const paramKeys: (keyof Params)[] = ["speed", "density", "complexity", "intensity", "warp"];

  const paramLabels: Record<keyof Params, string> = {
    speed: "Speed",
    density: "Density",
    complexity: "Complexity",
    intensity: "Intensity",
    warp: "Warp",
  };

  function handlePaletteClick(idx: number) {
    const palette = PRESET_PALETTES[idx];
    setColors(palette.colors);
    if (palette.bg) setBgColor(palette.bg);
  }

  function handleCustomColor(e: React.ChangeEvent<HTMLInputElement>) {
    const newColor = e.target.value;
    setColors([colors[0], newColor]);
  }

  return (
    <aside className={styles.sidebar}>
      {/* Logo */}
      <div className={styles.logo}>GEO.BG</div>

      {/* Mode */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>MODE</div>
        <div className={styles.modeList}>
          {MODES.map((m) => (
            <button
              key={m.id}
              className={`${styles.modeBtn} ${mode === m.id ? styles.modeActive : ""}`}
              onClick={() => setMode(m.id as Mode)}
            >
              <span className={styles.modeDot} />
              {m.label}
            </button>
          ))}
        </div>
      </section>

      {/* Colors */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>COLORS</div>
        <div className={styles.paletteRow}>
          {PRESET_PALETTES.map((pal, i) => (
            <button
              key={i}
              className={`${styles.colorSwatch} ${
                JSON.stringify(colors) === JSON.stringify(pal.colors) ? styles.colorActive : ""
              }`}
              style={{ background: pal.colors[0] }}
              onClick={() => handlePaletteClick(i)}
              title={pal.name}
            />
          ))}
          <label className={styles.colorCustom} title="Custom color">
            <input type="color" onChange={handleCustomColor} />
            <span>+</span>
          </label>
        </div>
      </section>

      {/* Parameters */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>PARAMETERS</div>
        <div className={styles.paramList}>
          {paramKeys.map((key) => (
            <div key={key} className={styles.paramRow}>
              <span className={styles.paramLabel}>{paramLabels[key]}</span>
              <input
                type="range"
                min="0"
                max="100"
                value={params[key]}
                onChange={(e) => setParam(key, Number(e.target.value))}
                className={styles.slider}
              />
              <span className={styles.paramValue}>{params[key]}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Background Color */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>BACKGROUND</div>
        <div className={styles.bgRow}>
          <input
            type="color"
            value={bgColor}
            onChange={(e) => setBgColor(e.target.value)}
            className={styles.bgPicker}
          />
          <span className={styles.bgValue}>{bgColor}</span>
        </div>
      </section>

      {/* Random Button */}
      <button className={styles.randomBtn} onClick={onRandom}>
        <span>🎲</span> Random Generate
      </button>

      {/* Keyboard hint */}
      <div className={styles.hint}>
        <span>R</span> random &nbsp;
        <span>1–9</span> modes &nbsp;
        <span>S</span> save &nbsp;
        <span>Space</span> pause
      </div>
    </aside>
  );
}