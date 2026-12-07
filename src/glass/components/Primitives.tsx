import { useEffect, useRef, type CSSProperties, type ReactNode, type Ref } from "react";
import { bindMagnetic, bindSpotlight, bindTilt, observeReveal } from "../interactions";

type Box = { className?: string; style?: CSSProperties; children?: ReactNode };

/** Cartão holográfico com inclinação 3D (desktop) e brilho por toque (celular). */
export function HolographicCard({
  maxTilt = 8,
  glare = true,
  className = "",
  style,
  children,
}: Box & { maxTilt?: number; glare?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(
    () => (ref.current ? bindTilt(ref.current, { max: maxTilt, glare }) : undefined),
    [maxTilt, glare],
  );
  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Borda de energia que circula (conic-gradient animado). */
export function NeonBorder({
  color,
  speed,
  className = "",
  style,
  children,
}: Box & { color?: string; speed?: number }) {
  const vars: Record<string, string | number> = {};
  if (color) vars["--ag-neon"] = color;
  if (speed) vars["--ag-speed"] = speed;
  return (
    <div className={`ag-neon-border ${className}`} style={{ ...vars, ...style }}>
      {children}
    </div>
  );
}

/** Luz que acompanha o cursor dentro do cartão. */
export function SpotlightCard({ className = "", style, children }: Box) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => (ref.current ? bindSpotlight(ref.current) : undefined), []);
  return (
    <div ref={ref} className={`relative ${className}`} style={style}>
      {children}
    </div>
  );
}

/** Pulso de energia (anéis concêntricos). */
export function EnergyPulse({
  size = 12,
  color = "#00ff88",
  className = "",
}: {
  size?: number;
  color?: string;
  className?: string;
}) {
  return (
    <span
      className={`ag-energy-pulse inline-block rounded-full ${className}`}
      style={{
        width: size,
        height: size,
        background: color,
        boxShadow: `0 0 12px ${color}`,
        ["--ag-neon" as string]: color,
      }}
      aria-hidden="true"
    />
  );
}

/** Revelação cinematográfica ao entrar na tela. mode="light" ilumina o texto progressivamente. */
export function CinematicReveal({
  mode = "rise",
  as: Tag = "div",
  className = "",
  style,
  children,
}: Box & { mode?: "rise" | "light"; as?: "div" | "p" | "span" | "h2" }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (mode === "rise") return observeReveal([el]);
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        el.classList.add("ag-in");
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [mode]);
  const T = Tag as "div";
  return (
    <T
      ref={ref as Ref<HTMLDivElement>}
      className={`${mode === "light" ? "ag-text-reveal" : ""} ${className}`}
      style={style}
    >
      {children}
    </T>
  );
}

/** Envolve qualquer elemento clicável com atração magnética discreta. */
export function MagneticButton({
  strength = 0.2,
  className = "",
  style,
  children,
}: Box & { strength?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => (ref.current ? bindMagnetic(ref.current, strength) : undefined), [strength]);
  return (
    <span ref={ref} className={`inline-block ${className}`} style={style}>
      {children}
    </span>
  );
}
