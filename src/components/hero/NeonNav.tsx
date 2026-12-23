import { NeonGlassIcon } from "@/components/icons/NeonGlassIcon";
import { WhatsAppGlyph, type NeonIconName } from "@/components/icons/glyphs";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { WhatsAppButton } from "@/glass/components/PremiumButton";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { QualityInline } from "@/glass/components/QualitySwitcher";
// Approved 3D wordmark; the existing navigation and hero remain unchanged.
const icon = "/assets/alan-alves-dev-header-3d.svg?v=1";
const NAV: ReadonlyArray<{ hash: string; label: string; icon: NeonIconName }> = [
  { hash: "inicio", label: "Início", icon: "inicio" },
  { hash: "sobre", label: "Sobre", icon: "sobre" },
  { hash: "servicos", label: "Serviços", icon: "servicos" },
  { hash: "robo", label: "Robô de IA", icon: "robo" },
  { hash: "projetos", label: "Projetos", icon: "projetos" },
  { hash: "processo", label: "Processo", icon: "processo" },
  { hash: "depoimentos", label: "Depoimentos", icon: "depoimentos" },
  { hash: "contato", label: "Contato", icon: "contato" },
];
const CONTACT_URL =
  "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";

type ItemProps = {
  hash: string;
  className: string;
  onClick?: () => void;
  children: React.ReactNode;
  itemRef?: (el: HTMLAnchorElement | null) => void;
  current?: boolean;
};
function NavItem({ hash, className, onClick, children, itemRef, current }: ItemProps) {
  // Sem includeHash, o roteador marcaria todos os links da página como "página atual".
  const shared = {
    ref: itemRef,
    className,
    onClick,
    "data-current": current || undefined,
    activeOptions: { includeHash: true },
    activeProps: { "aria-current": undefined },
    "aria-current": current ? ("location" as const) : undefined,
  };
  if (hash === "robo")
    return (
      <Link to="/robo-whatsapp" {...shared}>
        {children}
      </Link>
    );
  return (
    <Link to="/" hash={hash} {...shared}>
      {children}
    </Link>
  );
}

// Indicador deslizante do item ativo (vidro líquido), medido no layout real.
function useIndicator(active: string) {
  const items = useRef(new Map<string, HTMLAnchorElement>());
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const measure = () => {
      const el = items.current.get(active);
      setBox(el && el.offsetParent ? { x: el.offsetLeft, w: el.offsetWidth } : null);
    };
    measure();
    window.addEventListener("resize", measure);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => window.removeEventListener("resize", measure);
  }, [active]);
  const register = (hash: string) => (el: HTMLAnchorElement | null) => {
    if (el) items.current.set(hash, el);
    else items.current.delete(hash);
  };
  return { box, register };
}

export function NeonNav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("inicio");
  const [open, setOpen] = useState(false);
  // O menu continua montado durante a animação de saída.
  const [closing, setClosing] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const close = () => {
    if (!open || closing) return;
    setClosing(true);
    window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
    }, 200);
  };
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      closeRef.current();
      toggle.current?.focus();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      const atEnd =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd && document.getElementById("contato")) return setActive("contato");
      let current = "";
      const line = window.innerHeight * 0.45;
      for (const n of NAV) {
        const el = document.getElementById(n.hash);
        if (el && el.getBoundingClientRect().top <= line) current = n.hash;
      }
      if (current) setActive(current);
    };
    let raf = 0;
    const queue = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          onScroll();
        });
    };
    onScroll();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  const href = CONTACT_URL;
  const { box, register } = useIndicator(active);

  return (
    <header
      data-scrolled={scrolled}
      className="aan-nav ag-nav fixed inset-x-0 top-0 z-50 font-aan-sans text-aan-white"
    >
      <div
        className={`ag-nav-shell${scrolled || open ? " ag-glass ag-glass--dark ag-refract" : ""}`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
          <Link
            to="/"
            hash="inicio"
            className="flex min-w-0 items-center lg:shrink-0"
            aria-label="Alan Alves Dev — início"
          >
            <img
              src={icon}
              alt="Alan Alves Dev"
              width={360}
              height={65}
              className="block h-auto w-[190px] max-w-full object-contain sm:w-[205px] lg:w-[170px] xl:w-[205px]"
              decoding="async"
            />
          </Link>
          <nav
            aria-label="Navegação principal"
            className="ag-nav-links hidden items-center gap-0.5 xl:gap-1.5 lg:flex"
          >
            <span
              className="ag-nav-indicator"
              aria-hidden="true"
              style={{
                width: box?.w ?? 0,
                transform: `translateX(${box?.x ?? 0}px)`,
                opacity: box ? 1 : 0,
              }}
            />
            {NAV.map((n) => (
              <NavItem
                key={n.hash}
                hash={n.hash}
                itemRef={register(n.hash)}
                current={active === n.hash}
                className={`ag-nav-link text-sm transition-colors hover:text-aan-cyan ${active === n.hash ? "text-aan-cyan" : "text-aan-white"}`}
              >
                {n.label}
              </NavItem>
            ))}
          </nav>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="aan-border aan-glow-hover group hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 font-aan-display text-xs font-bold tracking-wider text-aan-cyan sm:inline-flex lg:max-xl:size-10 lg:max-xl:justify-center lg:max-xl:p-0"
          >
            <span className="lg:max-xl:sr-only">VAMOS CONVERSAR</span>
            <WhatsAppGlyph className="hidden size-4 lg:max-xl:block" />
            <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:max-xl:hidden" />
          </a>
          <button
            ref={toggle}
            type="button"
            aria-label={open && !closing ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open && !closing}
            aria-controls="ag-nav-mobile"
            data-open={open && !closing}
            className="ag-burger lg:hidden"
            onClick={() => (open ? close() : setOpen(true))}
          >
            <span aria-hidden="true" />
            <span aria-hidden="true" />
            <span aria-hidden="true" />
          </button>
        </div>
        <ScrollProgress />
      </div>
      {open && (
        <nav
          id="ag-nav-mobile"
          aria-label="Menu no celular"
          data-closing={closing || undefined}
          className="ag-nav-mobile ag-glass ag-glass--dark lg:hidden"
        >
          <div className="ag-nav-grid">
            {NAV.map((n) => (
              <NavItem
                key={n.hash}
                hash={n.hash}
                onClick={close}
                current={active === n.hash}
                className="ag-nav-tile"
              >
                <NeonGlassIcon name={n.icon} size={38} active={active === n.hash} />
                {n.label}
              </NavItem>
            ))}
          </div>
          <WhatsAppButton
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={close}
            className="ag-nav-whats"
          >
            VAMOS CONVERSAR
          </WhatsAppButton>
          <QualityInline />
        </nav>
      )}
    </header>
  );
}
