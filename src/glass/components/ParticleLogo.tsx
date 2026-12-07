import { useEffect, useRef, type RefObject } from "react";
import { useQuality } from "../quality";

export interface ParticleLogoProps {
  /** Imagem com fundo transparente (ou escuro) cujo desenho será formado. */
  src: string | null;
  /** Elemento <img> real que receberá o logotipo; usado para alinhar as partículas. */
  targetRef: RefObject<HTMLImageElement | null>;
  /** Quantidade máxima de partículas no nível CINEMATIC. */
  maxParticles?: number;
  /** Duração da reunião (ms). */
  duration?: number;
  color?: string;
  /** Chamado quando o desenho está formado (ou imediatamente, se o efeito não roda). */
  onFormed: () => void;
  className?: string;
  /** Ignora a qualidade global (laboratório). Movimento reduzido continua respeitado. */
  force?: boolean;
}

type P = {
  x: number;
  y: number;
  z: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  d: number;
  r: number;
  g: number;
  b: number;
  s: number;
};

/**
 * ParticleLogo — milhares de partículas luminosas convergem e formam o
 * logotipo; em seguida o canvas some e a arte original assume.
 */
export function ParticleLogo({
  src,
  targetRef,
  maxParticles = 4200,
  duration = 1900,
  color,
  onFormed,
  className = "",
  force = false,
}: ParticleLogoProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const { profile, reducedMotion } = useQuality();
  const done = useRef(false);
  const finish = useRef(onFormed);
  finish.current = onFormed;

  useEffect(() => {
    const complete = () => {
      if (done.current) return;
      done.current = true;
      finish.current();
    };
    if (!src) return;
    const density = force ? 1 : profile.particles;
    if (reducedMotion || density <= 0) {
      complete();
      return;
    }
    const canvas = ref.current;
    const target = targetRef.current;
    if (!canvas || !target) {
      complete();
      return;
    }
    let raf = 0;
    let cancelled = false;
    const safety = window.setTimeout(complete, duration + 2500);
    const img = new Image();
    img.decoding = "async";
    img.onerror = complete;
    img.onload = () => {
      if (cancelled) return;
      const dpr = Math.min(window.devicePixelRatio || 1, force ? 2 : profile.maxDpr);
      const cr = canvas.getBoundingClientRect();
      const tr = target.getBoundingClientRect();
      if (!cr.width || !tr.width) return complete();
      canvas.width = Math.round(cr.width * dpr);
      canvas.height = Math.round(cr.height * dpr);
      const ctx = canvas.getContext("2d");
      if (!ctx) return complete();
      // Área ocupada pelo desenho (object-fit: contain dentro do <img>)
      const ir = img.naturalWidth / img.naturalHeight;
      let w = tr.width,
        h = tr.width / ir;
      if (h > tr.height) {
        h = tr.height;
        w = h * ir;
      }
      const ox = (tr.left - cr.left + (tr.width - w) / 2) * dpr;
      const oy = (tr.top - cr.top + (tr.height - h) / 2) * dpr;
      const sw = Math.max(1, Math.round(w * dpr)),
        sh = Math.max(1, Math.round(h * dpr));
      const off = document.createElement("canvas");
      off.width = sw;
      off.height = sh;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (!octx) return complete();
      octx.drawImage(img, 0, 0, sw, sh);
      const data = octx.getImageData(0, 0, sw, sh).data;
      const want = Math.round(maxParticles * density);
      // Passo adaptativo para chegar perto da quantidade desejada
      // Considera apenas pixels visíveis E claros (funciona com fundo transparente ou preto).
      const at = (i: number) => data[i] ?? 0;
      const on = (k: number) =>
        (at(k + 3) / 255) * (Math.max(at(k), at(k + 1), at(k + 2)) / 255) > 0.3;
      let lit = 0;
      for (let i = 0; i < data.length; i += 16) if (on(i)) lit++;
      const step = Math.max(2, Math.round(Math.sqrt((lit * 4) / Math.max(1, want))));
      const ps: P[] = [];
      const fixed = color
        ? (color.replace("#", "").match(/\w\w/g) ?? []).map((c) => parseInt(c, 16))
        : null;
      for (let y = 0; y < sh; y += step) {
        for (let x = 0; x < sw; x += step) {
          const k = (y * sw + x) * 4;
          if (!on(k)) continue;
          const ang = Math.random() * Math.PI * 2;
          const rad = (0.55 + Math.random() * 0.8) * Math.max(canvas.width, canvas.height) * 0.6;
          ps.push({
            x: 0,
            y: 0,
            z: Math.random(),
            sx: canvas.width / 2 + Math.cos(ang) * rad,
            sy: canvas.height / 2 + Math.sin(ang) * rad * 0.6,
            tx: ox + x,
            ty: oy + y,
            d: Math.random() * 0.35 + (x / sw) * 0.25,
            r: fixed?.[0] ?? at(k),
            g: fixed?.[1] ?? at(k + 1),
            b: fixed?.[2] ?? at(k + 2),
            s: (Math.random() * 1.1 + 0.7) * dpr,
          });
        }
      }
      if (!ps.length) return complete();
      const t0 = performance.now();
      const ease = (t: number) => 1 - Math.pow(1 - t, 4);
      const frame = (now: number) => {
        if (cancelled) return;
        const t = (now - t0) / duration;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = "lighter";
        for (const p of ps) {
          const lt = Math.min(1, Math.max(0, (t - p.d * 0.6) / 0.75));
          const e = ease(lt);
          // Trajetória curva em espiral, com profundidade (z) variando tamanho e brilho
          const swirl = (1 - e) * (p.z - 0.5) * 120 * dpr;
          p.x = p.sx + (p.tx - p.sx) * e + swirl;
          p.y = p.sy + (p.ty - p.sy) * e - swirl * 0.4;
          const a = Math.min(1, lt * 1.6) * (0.55 + 0.45 * p.z);
          const size = p.s * (1 + (1 - e) * 1.8 * p.z);
          ctx.fillStyle = `rgba(${p.r},${p.g},${p.b},${a})`;
          ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
        }
        if (t < 1.05) raf = requestAnimationFrame(frame);
        else {
          complete();
          canvas.style.transition = "opacity .7s ease";
          canvas.style.opacity = "0";
        }
      };
      raf = requestAnimationFrame(frame);
    };
    img.src = src;
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(safety);
    };
    // A animação de entrada roda uma única vez por montagem.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  return <canvas ref={ref} className={`ag-particle-logo ${className}`} aria-hidden="true" />;
}
