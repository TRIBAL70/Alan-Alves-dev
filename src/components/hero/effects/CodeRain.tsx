import { useEffect, useRef } from "react";

type Props = {
  /** Anima apenas quando verdadeiro; parado, o último quadro permanece visível. */
  running: boolean;
  /** Densidade máxima de pixels do canvas (perfil de qualidade). */
  maxDpr?: number;
};

type Column = { x: number; y: number; speed: number; len: number; on: boolean };

/**
 * Chuva de código binário (0/1) do cenário original, desenhada em um canvas leve
 * atrás de todo o conteúdo. A 20 quadros por segundo e com colunas esparsas, mantém
 * a atmosfera do vídeo sem competir com os textos (o gradiente de leitura fica por cima).
 */
export function CodeRain({ running, maxDpr = 1.25 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const STEP = 18;
    let w = 0;
    let h = 0;
    let cols: Column[] = [];
    let raf = 0;
    let last = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.font = '600 13px "JetBrains Mono", "Fira Code", ui-monospace, monospace';
      ctx.textAlign = "center";
      cols = Array.from({ length: Math.ceil(w / STEP) }, (_, i) => ({
        x: i * STEP + STEP / 2,
        y: Math.random() * h,
        speed: 0.55 + Math.random() * 0.9,
        len: 6 + Math.floor(Math.random() * 10),
        on: Math.random() < 0.42,
      }));
      drawFrame(true);
    };

    const drawFrame = (still = false) => {
      // Esmaece o quadro anterior até a transparência (o canvas não pinta fundo).
      ctx.globalCompositeOperation = "destination-out";
      ctx.fillStyle = `rgb(0 0 0 / ${still ? 1 : 0.16})`;
      ctx.fillRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";
      for (const c of cols) {
        if (!c.on) continue;
        if (still) {
          for (let k = 0; k < c.len; k++) {
            ctx.fillStyle = `rgb(140 220 255 / ${0.08 + (k / c.len) * 0.5})`;
            ctx.fillText(Math.random() < 0.5 ? "0" : "1", c.x, c.y - (c.len - k) * 16);
          }
          continue;
        }
        ctx.fillStyle = "rgb(200 242 255 / 0.9)";
        ctx.fillText(Math.random() < 0.5 ? "0" : "1", c.x, c.y);
        c.y += 16 * c.speed;
        if (c.y - c.len * 16 > h) {
          c.y = -Math.random() * h * 0.4;
          c.on = Math.random() < 0.42;
          c.speed = 0.55 + Math.random() * 0.9;
        }
      }
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 50) return;
      last = now;
      drawFrame();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (running) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [running, maxDpr]);

  return <canvas ref={ref} className="tx-rain" aria-hidden="true" />;
}
