import { useEffect, type RefObject } from "react";

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D;
  /** Tamanho em pixels CSS. */
  width: number;
  height: number;
  /** Tempo de animação em segundos (não avança enquanto está pausado). */
  time: number;
  /** Intervalo desde o último quadro, limitado para evitar saltos. */
  delta: number;
}

interface Options {
  active: boolean;
  maxDpr: number;
  /** Limite de quadros por segundo (30 em aparelhos modestos). */
  fps?: number;
}

/**
 * Laço de animação para Canvas 2D: DPR limitado, redimensionamento, pausa fora
 * da tela e com a aba oculta, e limpeza completa ao desmontar.
 */
export function useCanvasLoop(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  draw: (frame: CanvasFrame) => void,
  { active, maxDpr, fps = 60 }: Options,
) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = 0;
    let time = 0;
    let onScreen = true;
    let width = 0;
    let height = 0;
    const interval = 1000 / fps;

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const elapsed = now - last;
      if (elapsed < interval - 2) return;
      last = now;
      const delta = Math.min(elapsed / 1000, 0.05);
      time += delta;
      draw({ ctx, width, height, time, delta });
    };
    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };
    resize();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([entry]) => {
            onScreen = !!entry?.isIntersecting;
            sync();
          })
        : null;
    io?.observe(canvas);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [canvasRef, draw, active, maxDpr, fps]);
}
