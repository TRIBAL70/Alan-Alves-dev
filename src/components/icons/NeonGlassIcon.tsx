import type { AnchorHTMLAttributes, ButtonHTMLAttributes, CSSProperties } from "react";
import { ICONS, type NeonIconName, type NeonTone } from "./glyphs";
import "./neon-glass-icon.css";

interface IconProps {
  name: NeonIconName;
  /** Lado do bloco de vidro, em pixels. */
  size?: number;
  tone?: NeonTone;
  /** 0 a 1,5: força da luz da borda e da projeção. */
  intensity?: number;
  /** Mantém a iluminação de destaque ligada (ex.: item ativo do menu). */
  active?: boolean;
  /** Texto para leitores de tela. Sem ele o ícone é tratado como decorativo. */
  label?: string;
  className?: string;
}

/**
 * ALAN NEON GLASS ICON — bloco de vidro com luz própria e projeção inferior.
 * Reage ao hover, foco e clique do link, botão ou `.group` que o contém.
 */
export function NeonGlassIcon({
  name,
  size = 48,
  tone,
  intensity = 1,
  active = false,
  label,
  className = "",
}: IconProps) {
  const { Glyph, tone: defaultTone } = ICONS[name];
  const style = { "--ngi-size": `${size}px`, "--ngi-power": intensity } as CSSProperties;
  return (
    <span
      className={`ngi ${className}`.trim()}
      data-tone={tone ?? defaultTone}
      data-active={active || undefined}
      style={style}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      <span className="ngi-body">
        <Glyph className="ngi-glyph" />
      </span>
    </span>
  );
}

type ButtonBase = Omit<IconProps, "label" | "className"> & { label: string; className?: string };
type AsLink = ButtonBase & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    keyof ButtonBase
  >;
type AsButton = ButtonBase & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    keyof ButtonBase
  >;

/** Holographic Icon Button: o ícone de vidro como link ou botão, com nome acessível. */
export function NeonGlassIconButton({
  name,
  size = 48,
  tone,
  intensity,
  active,
  label,
  className = "",
  ...rest
}: AsLink | AsButton) {
  const icon = (
    <NeonGlassIcon
      name={name}
      size={size}
      {...(tone && { tone })}
      {...(intensity !== undefined && { intensity })}
      {...(active !== undefined && { active })}
    />
  );
  const cls = `ngi-button ${className}`.trim();
  if ("href" in rest && rest.href) {
    return (
      <a aria-label={label} className={cls} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>
        {icon}
      </a>
    );
  }
  return (
    <button
      type="button"
      aria-label={label}
      className={cls}
      {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {icon}
    </button>
  );
}
