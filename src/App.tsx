import { useEffect, useRef } from "react";
import { useGeneratorStore } from "./stores/useGeneratorStore";
import { loadSketch, removeSketch, savePNG } from "./sketches/sketchManager";
import { MODES } from "./sketches/types";
import Sidebar from "./components/Sidebar/Sidebar";
import styles from "./App.module.css";

export default function App() {
  const canvasRef = useRef<HTMLDivElement>(null);
  const {
    mode,
    params,
    colors,
    bgColor,
    paused,
    fullscreen,
    randomize,
    togglePause,
    toggleFullscreen,
  } = useGeneratorStore();

  // Load/reload sketch on mode/params/colors/bgColor change
  useEffect(() => {
    if (!canvasRef.current) return;
    loadSketch(mode, params, colors, bgColor, canvasRef.current).catch(console.error);
    return () => removeSketch();
  }, [mode, params, colors, bgColor]);

  // Keyboard shortcuts
  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement) return;
      const key = e.key.toUpperCase();

      if (key === "R") {
        e.preventDefault();
        randomize();
      } else if (key === " ") {
        e.preventDefault();
        togglePause();
      } else if (key === "S") {
        e.preventDefault();
        savePNG();
      } else if (key === "F") {
        e.preventDefault();
        toggleFullscreen();
      } else if (key >= "1" && key <= "5") {
        e.preventDefault();
        const idx = parseInt(key) - 1;
        if (MODES[idx]) {
          useGeneratorStore.getState().setMode(MODES[idx].id);
        }
      }
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [randomize, togglePause, toggleFullscreen]);

  return (
    <div className={`${styles.app} ${fullscreen ? styles.fullscreen : ""}`}>
      <Sidebar onRandom={randomize} />
      <div className={styles.canvasArea}>
        <div ref={canvasRef} className={styles.canvas} />
        {/* Pause overlay */}
        {paused && (
          <div className={styles.pauseOverlay}>
            <span>PAUSED</span>
            <button onClick={togglePause}>Resume</button>
          </div>
        )}
      </div>
    </div>
  );
}