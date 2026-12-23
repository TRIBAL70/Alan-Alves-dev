import { ChevronLeft, ChevronRight, Eye, Maximize2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { quantumTransition } from "@/components/motion/quantum-transition";
import { GlassModal } from "@/glass/components/GlassModal";
import { MagneticLiquidButton, NeonGlassButton } from "@/glass/components/PremiumButton";
import { FILTERS, PROJECTS, type Project } from "./projects";
import "./portfolio.css";

const newTab = { target: "_blank", rel: "noopener noreferrer" } as const;
const colors = (p: Project) => ({ "--pj": p.accent, "--pj-deep": p.deep }) as CSSProperties;

/** Arte própria da Doce Essência, servida pelo site do projeto. */
function DoceEssenciaCover() {
  return (
    <>
      <img
        src="https://doce-essencia.alan-alves.com/assets/cinematic/backgrounds/hero.webp"
        alt=""
        loading="lazy"
        decoding="async"
        className="pj-doce-bg"
        onError={(e) => (e.currentTarget.style.display = "none")}
      />
      <span className="pj-doce">
        <img
          src="https://doce-essencia.alan-alves.com/assets/brand/logo-emblema.webp"
          alt=""
          width={64}
          height={64}
          loading="lazy"
          decoding="async"
          onError={(e) => (e.currentTarget.style.display = "none")}
        />
        <strong>Doce Essência</strong>
        <small>JARDIM ABISSAL</small>
      </span>
    </>
  );
}

/** Maquete neutra para projetos que ainda não têm imagem publicada. */
function Wireframe() {
  return (
    <span className="pj-wire" aria-hidden="true">
      <i />
      <b />
      <b />
      <em />
      <em />
      <em />
    </span>
  );
}

function Cover({ project: p }: { project: Project }) {
  const media = p.image ? (
    <>
      <img
        src={p.image.src}
        alt={p.image.alt}
        width={p.image.width}
        height={p.image.height}
        loading="lazy"
        decoding="async"
      />
      {p.live && (
        <>
          <span aria-hidden="true" className="vip-pole-glow" />
          <span className="vip-live">
            <span aria-hidden="true" className="vip-live-dot" />
            AO VIVO
          </span>
        </>
      )}
    </>
  ) : p.id === "doce-essencia" ? (
    <DoceEssenciaCover />
  ) : (
    <Wireframe />
  );
  const isSite = !p.preview.href.startsWith("https://wa.me/");
  if (!isSite) return <div className="pj-cover">{media}</div>;
  return (
    <a
      href={p.preview.href}
      {...newTab}
      className={`pj-cover${p.live ? " vip-preview group" : ""}`}
      aria-label={`Abrir o site ${p.name}`}
    >
      {media}
    </a>
  );
}

function Actions({ project: p }: { project: Project }) {
  return (
    <div className="pj-actions">
      <NeonGlassButton
        size="sm"
        href={p.details.href}
        {...newTab}
        aria-label={p.details.label ?? `Detalhes do projeto ${p.name} pelo WhatsApp`}
      >
        Detalhes
      </NeonGlassButton>
      <MagneticLiquidButton
        size="sm"
        href={p.preview.href}
        {...newTab}
        icon={<Eye aria-hidden="true" />}
        aria-label={p.preview.label ?? `${p.preview.text} do projeto ${p.name}`}
      >
        {p.preview.text}
      </MagneticLiquidButton>
    </div>
  );
}

/**
 * UNIVERSO DE PROJETOS — trilho com rolagem nativa (toque, teclado e leitor de tela
 * continuam funcionando) e profundidade 3D calculada a partir da posição de cada cartão.
 */
export function PortfolioExperience() {
  const [filter, setFilter] = useState<string>("Todos");
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<Project | null>(null);
  const rail = useRef<HTMLUListElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const shown = useMemo(
    () => PROJECTS.filter((p) => filter === "Todos" || p.category === filter.toUpperCase()),
    [filter],
  );
  const current = shown[Math.min(active, shown.length - 1)] ?? PROJECTS[0]!;

  const layout = useCallback(() => {
    const el = rail.current;
    if (!el) return;
    const cards = Array.from(el.children).filter(
      (c): c is HTMLElement => !(c as HTMLElement).hidden,
    );
    const max = el.scrollWidth - el.clientWidth;
    const progress = max > 1 ? Math.max(0, Math.min(1, el.scrollLeft / max)) : 0;
    // O foco caminha da esquerda para a direita, então o primeiro e o último também ficam de frente.
    const width = cards[0]?.offsetWidth ?? 1;
    const focus = el.scrollLeft + width / 2 + progress * (el.clientWidth - width);
    let best = 0;
    let bestGap = Infinity;
    const gaps = cards.map((card, i) => {
      const gap = card.offsetLeft + card.offsetWidth / 2 - focus;
      if (Math.abs(gap) < bestGap) {
        bestGap = Math.abs(gap);
        best = i;
      }
      return gap;
    });
    cards.forEach((card, i) => {
      const d = max > 1 ? Math.max(-1.6, Math.min(1.6, gaps[i]! / el.clientWidth)) : 0;
      card.style.setProperty("--d", d.toFixed(3));
      card.style.setProperty("--ad", Math.abs(d).toFixed(3));
      card.style.zIndex = String(20 - Math.round(Math.abs(d) * 10));
    });
    setActive(best);
    const control = bar.current;
    if (control) {
      control.hidden = max <= 1;
      control.style.setProperty("--progress", `${progress * 100}%`);
    }
    if (slider.current) {
      slider.current.value = String(Math.round(progress * 1000));
      slider.current.setAttribute("aria-valuetext", `Projeto ${best + 1} de ${cards.length}`);
    }
  }, []);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    let raf = 0;
    const queue = () => {
      if (!raf)
        raf = requestAnimationFrame(() => {
          raf = 0;
          layout();
        });
    };
    layout();
    el.addEventListener("scroll", queue, { passive: true });
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(queue) : null;
    ro?.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", queue);
      ro?.disconnect();
    };
  }, [layout, filter]);

  const choose = (next: string) => {
    if (next === filter) return;
    quantumTransition(() => {
      setFilter(next);
      setActive(0);
      if (rail.current) rail.current.scrollLeft = 0;
    });
  };
  const go = (step: number) => {
    const el = rail.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const next = Math.max(0, Math.min(shown.length - 1, active + step));
    el.scrollTo({ left: (max * next) / Math.max(1, shown.length - 1), behavior: "smooth" });
  };

  return (
    <section id="projetos" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20">
      <div className="mb-10">
        <p className="flex items-center gap-3 text-xs tracking-[0.25em] text-neon-cyan">
          <span className="rounded-md border border-neon-purple px-2 py-0.5">05</span> PORTFÓLIO
        </p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Projetos selecionados</h2>
      </div>
      <div className="pj-filters" role="group" aria-label="Filtrar projetos por tipo">
        {FILTERS.map((f) => (
          <button key={f} type="button" aria-pressed={f === filter} onClick={() => choose(f)}>
            {f}
          </button>
        ))}
      </div>
      <div className="pj-stage" style={colors(current)}>
        <span className="pj-aura" aria-hidden="true" />
        <ul
          ref={rail}
          className="pj-rail"
          tabIndex={0}
          aria-label="Projetos do portfólio; use as setas para explorar"
        >
          {PROJECTS.map((p) => (
            <li
              key={p.id}
              hidden={!shown.includes(p)}
              className="pj-slot"
              data-active={p === current || undefined}
              style={colors(p)}
            >
              <article
                className="glass pj-card"
                data-project={p.id}
                style={{ viewTransitionName: `pj-${p.id}` } as CSSProperties}
              >
                <Cover project={p} />
                {p.image && (
                  <button
                    type="button"
                    className="pj-zoom"
                    aria-label={`Ampliar imagem do projeto ${p.name}`}
                    onClick={() => setZoom(p)}
                  >
                    <Maximize2 size={16} aria-hidden="true" />
                  </button>
                )}
                <div className="pj-body">
                  <p className="pj-category">{p.category}</p>
                  <h3>{p.name}</h3>
                  {p.description && <p className="pj-description">{p.description}</p>}
                  <ul className="pj-tags" aria-label="Recursos">
                    {p.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                  <Actions project={p} />
                </div>
              </article>
            </li>
          ))}
        </ul>
      </div>
      <div ref={bar} className="portfolio-navigation">
        <div className="portfolio-telemetry">
          <span>EXPLORE OS PROJETOS</span>
          <span className="pj-count">
            {String(Math.min(active, shown.length - 1) + 1).padStart(2, "0")} /{" "}
            {String(shown.length).padStart(2, "0")}
          </span>
        </div>
        <div className="pj-control">
          <button
            type="button"
            aria-label="Projeto anterior"
            disabled={active === 0}
            onClick={() => go(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </button>
          <div className="portfolio-energy">
            <span className="portfolio-charge" />
            <input
              ref={slider}
              type="range"
              min={0}
              max={1000}
              defaultValue={0}
              aria-label="Rolar projetos horizontalmente"
              onChange={(e) => {
                const el = rail.current;
                if (el)
                  el.scrollLeft = ((el.scrollWidth - el.clientWidth) * +e.target.value) / 1000;
              }}
            />
          </div>
          <button
            type="button"
            aria-label="Próximo projeto"
            disabled={active >= shown.length - 1}
            onClick={() => go(1)}
          >
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </div>
      <GlassModal
        open={!!zoom}
        onOpenChange={(open) => !open && setZoom(null)}
        title={zoom?.name ?? ""}
        description={zoom?.tags.join(" · ") ?? ""}
        className="pj-modal"
      >
        {zoom?.image && (
          <div className="pj-zoomed" style={colors(zoom)}>
            <img
              src={zoom.image.full}
              alt={zoom.image.alt}
              width={zoom.image.width}
              height={zoom.image.height}
            />
            <Actions project={zoom} />
          </div>
        )}
      </GlassModal>
    </section>
  );
}
