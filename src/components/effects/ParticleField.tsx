import { useCallback, useMemo, useRef } from "react";
import { useQuality } from "@/glass/quality";
import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";

interface Props {
  /** Partículas na qualidade máxima; o nível gráfico reduz o total. */
  count?: number;
  /** 0 a 1,5: brilho geral. */
  intensity?: number;
  speed?: number;
  /** Cor em "r, g, b". */
  rgb?: string;
  className?: string;
}

/** Poeira digital em suspensão, com ligações entre pontos próximos. Decorativa. */
export function ParticleField({
  count = 46,
  intensity = 1,
  speed = 1,
  rgb = "120, 226, 255",
  className = "",
}: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { profile, reducedMotion, level } = useQuality();
  const total = Math.round(count * profile.particles);
  const seeds = useMemo(
    () =>
      Array.from({ length: total }, () => ({
        x: Math.random(),
        y: Math.random(),
        z: 0.35 + Math.random() * 0.65,
        phase: Math.random() * 6.28,
      })),
    [total],
  );
  const draw = useCallback(
    ({ ctx, width, height, time }: CanvasFrame) => {
      ctx.clearRect(0, 0, width, height);
      const pts = seeds.map((p) => ({
        x: ((p.x + time * 0.008 * speed * p.z) % 1) * width,
        y: (p.y + Math.sin(time * 0.3 * speed + p.phase) * 0.025) * height,
        z: p.z,
        a: 0.35 + 0.35 * Math.sin(time * speed + p.phase),
      }));
      ctx.lineWidth = 0.7;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j]!;
          const gap = Math.hypot(a.x - b.x, a.y - b.y);
          if (gap > 110) continue;
          ctx.strokeStyle = `rgba(${rgb}, ${(1 - gap / 110) * 0.22 * intensity})`;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${rgb}, ${a.a * intensity})`;
        ctx.beginPath();
        ctx.arc(a.x, a.y, a.z * 1.7, 0, 6.3);
        ctx.fill();
      }
    },
    [seeds, intensity, speed, rgb],
  );
  useCanvasLoop(ref, draw, {
    active: total > 0 && !reducedMotion,
    maxDpr: profile.maxDpr,
    fps: level === "standard" ? 30 : 60,
  });
  return (
    <canvas
      ref={ref}
      className={className}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    />
  );
}
