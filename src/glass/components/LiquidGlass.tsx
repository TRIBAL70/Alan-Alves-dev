import { useEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { bindSpecular } from "../interactions";

export type GlassVariant = "crystal" | "frosted" | "dark" | "metallic" | "holographic";

export interface LiquidGlassProps {
  as?: ElementType;
  variant?: GlassVariant;
  /** 0–1: força dos reflexos especulares. */
  reflect?: number | undefined;
  /** Desfoque do fundo em px. */
  blur?: number | undefined;
  /** 0–1: opacidade do material. */
  alpha?: number | undefined;
  /** Habilita refração por filtro SVG (só tem efeito em ULTRA/CINEMATIC no Chromium). */
  refraction?: boolean;
  /** Reflexo segue o cursor. */
  interactive?: boolean;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  children?: ReactNode;
  [key: string]: unknown;
}

/** Material de vidro líquido em cinco variantes. */
export function LiquidGlass({
  as: Tag = "div",
  variant = "dark",
  reflect,
  blur,
  alpha,
  refraction = false,
  interactive = true,
  className = "",
  style,
  children,
  ...rest
}: LiquidGlassProps) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!interactive || !ref.current) return;
    return bindSpecular(ref.current);
  }, [interactive]);
  const vars: Record<string, string | number> = {};
  if (reflect !== undefined) vars["--ag-reflect"] = reflect;
  if (blur !== undefined) vars["--ag-glass-blur"] = `${blur}px`;
  if (alpha !== undefined) vars["--ag-glass-alpha"] = alpha;
  return (
    <Tag
      ref={ref}
      className={`ag-glass ag-glass--${variant}${refraction ? " ag-refract" : ""} ${className}`.trim()}
      style={{ ...vars, ...style }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

export const RefractiveGlass = (p: Omit<LiquidGlassProps, "variant" | "refraction">) => (
  <LiquidGlass {...p} variant="crystal" refraction />
);
export const FrostedGlass = (p: Omit<LiquidGlassProps, "variant">) => (
  <LiquidGlass {...p} variant="frosted" />
);
export const DarkLiquidGlass = (p: Omit<LiquidGlassProps, "variant">) => (
  <LiquidGlass {...p} variant="dark" />
);
export const MetallicGlass = (p: Omit<LiquidGlassProps, "variant">) => (
  <LiquidGlass {...p} variant="metallic" />
);
/** Painel holográfico: grade de leitura e borda ciano. */
export const HolographicPanel = (p: Omit<LiquidGlassProps, "variant">) => (
  <LiquidGlass {...p} variant="holographic" />
);
