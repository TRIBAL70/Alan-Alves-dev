import { useEffect, useRef } from "react";

type Props = {
  running: boolean;
  /** Multiplicador de partículas do perfil de qualidade (0–1). */
  density: number;
  maxDpr?: number;
};

type Spark = { x: number; y: number; z: number; vy: number; drift: number; ph: number };
type Puff = { x: number; y: number; r: number; sp: number; ph: number; a: number };

function sprite(rgb: string) {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  if (!g) return c;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, `rgb(${rgb} / 1)`);
  grd.addColorStop(0.35, `rgb(${rgb} / 0.4)`);
  grd.addColorStop(1, `rgb(${rgb} / 0)`);
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  return c;
}

/**
 * Partículas (Sparkles) que sobem ao redor do TRIBAL e fumaça cinematográfica contida
 * na base da plataforma. Tudo em um único canvas, em modo "screen" sobre o palco:
 * não recebe cliques e não altera o layout.
 */
export function StageFx({ running, density, maxDpr = 1.5 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || density <= 0) return;

    const spark = sprite("190 245 255");
    const smoke = sprite("40 140 230");
    let w = 0;
    let h = 0;
    let sparks: Spark[] = [];
    let puffs: Puff[] = [];
    let raf = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round((w < 500 ? 34 : 60) * density);
      sparks = Array.from({ length: n }, () => ({
        x: w * (0.2 + Math.random() * 0.6),
        y: Math.random() * h,
        z: Math.random(),
        vy: 0.12 + Math.random() * 0.35,
        drift: (Math.random() - 0.5) * 0.25,
        ph: Math.random() * 6.28,
      }));
      puffs = Array.from({ length: Math.round(7 * Math.max(0.5, density)) }, (_, i) => ({
        x: w * (0.15 + (i / 7) * 0.7),
        y: h * (0.86 + Math.random() * 0.1),
        r: w * (0.16 + Math.random() * 0.12),
        sp: 0.00018 + Math.random() * 0.00018,
        ph: Math.random() * 1000,
        a: 0.05 + Math.random() * 0.05,
      }));
      draw(performance.now(), false);
    };

    const draw = (t: number, move = true) => {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of puffs) {
        const k = t * p.sp + p.ph;
        const x = p.x + Math.sin(k * 2.1) * w * 0.05;
        const y = p.y + Math.cos(k * 1.7) * h * 0.012;
        const r = p.r * (1 + Math.sin(k * 3) * 0.12);
        ctx.globalAlpha = p.a;
        ctx.drawImage(smoke, x - r * 1.6, y - r * 0.55, r * 3.2, r * 1.1);
      }
      for (const s of sparks) {
        if (move) {
          s.y -= s.vy * (0.6 + s.z);
          s.x += s.drift;
          if (s.y < -8) {
            s.y = h + 8;
            s.x = w * (0.2 + Math.random() * 0.6);
          }
        }
        const twinkle = (Math.sin(t * 0.003 + s.ph) + 1) / 2;
        // Mais visíveis no meio do palco, sumindo perto do topo.
        const fade = Math.min(1, s.y / (h * 0.35));
        ctx.globalAlpha = twinkle * (0.25 + s.z * 0.65) * fade;
        const size = 2 + s.z * 5;
        ctx.drawImage(spark, s.x - size, s.y - size, size * 2, size * 2);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    };

    const loop = (t: number) => {
      draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    if (running) raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [running, density, maxDpr]);

  return <canvas ref={ref} className="tx-stagefx" aria-hidden="true" />;
}
