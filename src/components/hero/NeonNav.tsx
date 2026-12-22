import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Menu, MessageCircle, Home, Layers3, FolderKanban, Mail } from "lucide-react";
import { GlassDock } from "@/components/GlassDock";
import { QualityInline } from "@/glass/components/QualitySwitcher";
// Approved 3D wordmark; the existing navigation and hero remain unchanged.
const icon = "/assets/alan-alves-dev-header-3d.svg?v=1";
const NAV = [
  { hash: "inicio", label: "Início" }, { hash: "sobre", label: "Sobre" },
  { hash: "servicos", label: "Serviços" }, { hash: "robo", label: "Robô de IA" },
  { hash: "projetos", label: "Projetos" }, { hash: "processo", label: "Processo" },
  { hash: "depoimentos", label: "Depoimentos" }, { hash: "contato", label: "Contato" },
] as const;
const QUICK = [
  { hash: "inicio", label: "Início", Icon: Home },
  { hash: "servicos", label: "Serviços", Icon: Layers3 },
  { hash: "projetos", label: "Projetos", Icon: FolderKanban },
  { hash: "contato", label: "Contato", Icon: Mail },
] as const;
const CONTACT_URL = "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";

type ItemProps = { hash: string; className: string; onClick?: () => void; children: React.ReactNode; itemRef?: (el: HTMLAnchorElement | null) => void; current?: boolean };
function NavItem({ hash, className, onClick, children, itemRef, current }: ItemProps) {
  const aria = current ? ("location" as const) : undefined;
  if (hash === "robo") return <Link ref={itemRef} to="/robo-whatsapp" className={className} onClick={onClick} aria-current={aria}>{children}</Link>;
  return <Link ref={itemRef} to="/" hash={hash} className={className} onClick={onClick} aria-current={aria}>{children}</Link>;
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
  const selection = useRef<{hash: string; expires: number} | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 20);
      if (selection.current) {
        const pending = selection.current;
        const target = document.getElementById(pending.hash);
        if (Date.now() < pending.expires && target && Math.abs(target.getBoundingClientRect().top - 80) > 100) return;
        selection.current = null;
      }
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atEnd && document.getElementById("contato")) return setActive("contato");
      let current = "";
      const line = window.innerHeight * 0.45;
      for (const n of NAV) {
        const el = document.getElementById(n.hash);
        if (el && el.getBoundingClientRect().top <= line) current = n.hash;
      }
      if (current) setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  const href = CONTACT_URL;
  const quickIndex = QUICK.findIndex((n) => n.hash === active);
  const dockIndex = open || quickIndex < 0 ? 4 : quickIndex;
  const DockIcon = QUICK[dockIndex]?.Icon ?? Menu;
  const { box, register } = useIndicator(active);

  return (
    <>
    <header data-scrolled={scrolled} className="aan-nav ag-nav fixed inset-x-0 top-0 z-50 font-aan-sans text-aan-white">
      <div className={`ag-nav-shell${scrolled || open ? " ag-glass ag-glass--dark ag-refract" : ""}`}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 lg:px-8">
        <Link to="/" hash="inicio" className="flex min-w-0 items-center lg:shrink-0" aria-label="Alan Alves Dev — início">
          <img src={icon} alt="Alan Alves Dev" width={360} height={65} className="block h-auto w-[190px] max-w-full object-contain sm:w-[205px] lg:w-[170px] xl:w-[205px]" decoding="async" />
        </Link>
        <nav aria-label="Navegação principal" className="ag-nav-links hidden items-center gap-0.5 xl:gap-1.5 lg:flex">
          <span className="ag-nav-indicator" aria-hidden="true" style={{ width: box?.w ?? 0, transform: `translateX(${box?.x ?? 0}px)`, opacity: box ? 1 : 0 }} />
          {NAV.map((n) => (
            <NavItem key={n.hash} hash={n.hash} itemRef={register(n.hash)} current={active === n.hash}
              className={`ag-nav-link text-sm transition-colors hover:text-aan-cyan ${active === n.hash ? "text-aan-cyan" : "text-aan-white"}`}>
              {n.label}
            </NavItem>
          ))}
        </nav>
        <a href={href} target="_blank" rel="noopener noreferrer"
          className="aan-border aan-glow-hover group hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 py-2 font-aan-display text-xs font-bold tracking-wider text-aan-cyan sm:inline-flex lg:max-xl:size-10 lg:max-xl:justify-center lg:max-xl:p-0">
          <span className="lg:max-xl:sr-only">VAMOS CONVERSAR</span>
          <MessageCircle className="hidden size-4 lg:max-xl:block" aria-hidden="true" />
          <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 lg:max-xl:hidden" />
        </a>
      </div>
      </div>
      {open && (
        <nav aria-label="Menu no celular" className="ag-nav-mobile ag-glass ag-glass--dark flex flex-col gap-1 lg:hidden">
          {NAV.map((n) => (
            <NavItem key={n.hash} hash={n.hash} onClick={() => setOpen(false)} current={active === n.hash}
              className={`rounded-xl px-3 py-2.5 ${active === n.hash ? "bg-[rgb(0_191_255/0.12)] text-aan-cyan" : ""}`}>{n.label}</NavItem>
          ))}
          <a href={href} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)} className="px-3 py-2.5 font-aan-display text-xs font-bold tracking-wider text-aan-cyan sm:hidden">
            VAMOS CONVERSAR
          </a>
          <QualityInline />
        </nav>
      )}
    </header>
    <div className="lg:hidden">
      <style>{`@media(max-width:1023px){body{padding-bottom:calc(120px + env(safe-area-inset-bottom,0px))}a[aria-label="Falar no WhatsApp"]{bottom:calc(104px + env(safe-area-inset-bottom,0px))}}`}</style>
      <GlassDock active={dockIndex} icon={<DockIcon aria-hidden="true" />} label="Navegação rápida do portfólio">
        {QUICK.map(({ hash, label, Icon }, index) => (
          <Link key={hash} to="/" hash={hash} data-dock-item="" data-dock-active={dockIndex === index}
            aria-label={label} title={label} aria-current={quickIndex === index ? "location" : undefined}
            onClick={() => { selection.current = {hash, expires:Date.now()+1100}; setActive(hash); setOpen(false); }}>
            <Icon aria-hidden="true" />
          </Link>
        ))}
        <button type="button" data-dock-item="" data-dock-active={dockIndex === 4} aria-label={open ? "Fechar menu" : "Abrir menu"} title="Mais" aria-expanded={open} onClick={() => setOpen(v=>!v)}>
          <Menu aria-hidden="true" />
        </button>
      </GlassDock>
    </div>
    </>
  );
}
