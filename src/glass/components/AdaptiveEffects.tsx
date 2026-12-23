import { useEffect } from "react";
import { startFpsGuard, useQuality } from "../quality";

/** Tempo de amostragem: medir para sempre gastaria bateria à toa. */
const SAMPLE_MS = 14_000;

/**
 * Modo AUTO de verdade: mede o FPS depois que a página assenta e rebaixa um nível
 * se o aparelho não sustentar a animação. Recomeça quando a aba volta a ficar visível.
 */
export function AdaptiveEffects() {
  const { preference, level, reducedMotion } = useQuality();
  useEffect(() => {
    if (preference !== "auto" || level === "eco" || reducedMotion) return;
    let stop = () => {};
    let begin = 0;
    let end = 0;
    const halt = () => {
      window.clearTimeout(begin);
      window.clearTimeout(end);
      stop();
      stop = () => {};
    };
    const start = () => {
      halt();
      if (document.hidden) return;
      begin = window.setTimeout(() => {
        stop = startFpsGuard();
        end = window.setTimeout(halt, SAMPLE_MS);
      }, 2500);
    };
    start();
    document.addEventListener("visibilitychange", start);
    return () => {
      halt();
      document.removeEventListener("visibilitychange", start);
    };
  }, [preference, level, reducedMotion]);
  return null;
}
