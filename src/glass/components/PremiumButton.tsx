import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { WhatsAppGlyph } from "@/components/icons/glyphs";
import { bindMagnetic, bindRipple, bindSpecular } from "../interactions";
import "./premium-button.css";

export type PremiumVariant = "liquid" | "glass" | "electric" | "metal" | "whatsapp";

interface Common {
  variant?: PremiumVariant;
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
  /** Use apenas quando existir uma espera real. */
  loading?: boolean;
  /** Atração pelo cursor. Só age com mouse e sem movimento reduzido. */
  magnetic?: boolean;
  className?: string;
  children: ReactNode;
}
type LinkProps = Common & { href: string } & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    keyof Common
  >;
type ButtonProps = Common & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    keyof Common
  >;
export type PremiumButtonProps = LinkProps | ButtonProps;

/** Botão premium: link quando recebe `href`, botão nos demais casos. */
export function PremiumButton(props: PremiumButtonProps) {
  const {
    variant = "liquid",
    size = "md",
    icon,
    loading = false,
    magnetic = false,
    className = "",
    children,
    ...rest
  } = props;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const offs = [bindRipple(el), bindSpecular(el)];
    if (magnetic) offs.push(bindMagnetic(el, 0.14, 40));
    return () => offs.forEach((off) => off());
  }, [magnetic]);

  const shared = {
    className: `pbtn pbtn--${variant} pbtn--${size} ${className}`.trim(),
    "aria-busy": loading || undefined,
  };
  const content = (
    <span className="pbtn-label">
      {loading ? <span className="ag-spinner" aria-hidden="true" /> : icon}
      {children}
    </span>
  );
  if ("href" in rest && rest.href) {
    return (
      <a
        {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...shared}
        ref={ref as Ref<HTMLAnchorElement>}
      >
        {content}
      </a>
    );
  }
  const button = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      type="button"
      {...button}
      {...shared}
      disabled={loading || button.disabled}
      ref={ref as Ref<HTMLButtonElement>}
    >
      {content}
    </button>
  );
}

type Preset = Omit<LinkProps, "variant"> | Omit<ButtonProps, "variant">;
export const MagneticLiquidButton = (p: Preset) => (
  <PremiumButton magnetic {...(p as PremiumButtonProps)} variant="liquid" />
);
export const NeonGlassButton = (p: Preset) => (
  <PremiumButton {...(p as PremiumButtonProps)} variant="glass" />
);
export const ElectricBorderButton = (p: Preset) => (
  <PremiumButton {...(p as PremiumButtonProps)} variant="electric" />
);
export const MetallicCTA = (p: Preset) => (
  <PremiumButton {...(p as PremiumButtonProps)} variant="metal" />
);
export const WhatsAppButton = (p: Preset) => (
  <PremiumButton icon={<WhatsAppGlyph />} {...(p as PremiumButtonProps)} variant="whatsapp" />
);
