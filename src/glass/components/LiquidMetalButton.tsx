import {
  useEffect,
  useRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";
import { bindMagnetic, bindRipple } from "../interactions";

type Common = {
  children: ReactNode;
  /** idle | loading | success — estados visuais reais, controlados por quem usa. */
  state?: "idle" | "loading" | "success";
  magnetic?: boolean;
  magneticStrength?: number;
  className?: string;
};
type AsLink = Common & { href: string } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children">;
type AsButton = Common & { href?: undefined } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    "children"
  >;

/** Botão de metal líquido cromado, com reflexo móvel, ímã discreto e onda no clique. */
export function LiquidMetalButton(props: AsLink | AsButton) {
  const {
    children,
    state = "idle",
    magnetic = true,
    magneticStrength = 0.16,
    className = "",
    ...rest
  } = props;
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const offs = [bindRipple(el)];
    if (magnetic) offs.push(bindMagnetic(el, magneticStrength));
    return () => offs.forEach((o) => o());
  }, [magnetic, magneticStrength]);
  const cls = `ag-metal inline-flex items-center justify-center gap-2 rounded-full px-7 py-3.5 font-semibold tracking-wider ${className}`;
  const content = (
    <>
      {state === "loading" && <span className="ag-spinner" aria-hidden="true" />}
      <span className="ag-metal-label">{children}</span>
      {state === "success" && <span aria-hidden="true">✓</span>}
    </>
  );
  if ("href" in rest && rest.href) {
    const a = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        ref={ref as Ref<HTMLAnchorElement>}
        className={cls}
        data-state={state}
        aria-busy={state === "loading" || undefined}
        {...a}
      >
        {content}
      </a>
    );
  }
  const b = rest as ButtonHTMLAttributes<HTMLButtonElement>;
  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type="button"
      className={cls}
      data-state={state}
      aria-busy={state === "loading" || undefined}
      disabled={state === "loading" || b.disabled}
      {...b}
    >
      {content}
    </button>
  );
}
