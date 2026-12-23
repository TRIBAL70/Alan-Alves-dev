import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PortalCanvas } from "@/components/effects/PortalCanvas";
import { NeonGlassIcon } from "@/components/icons/NeonGlassIcon";
import { WhatsAppGlyph, type NeonIconName } from "@/components/icons/glyphs";
import { useQuality } from "@/glass/quality";
import "./digital-portal.css";

const CONTACT =
  "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";
const SERVICES: Array<{ label: string; icon: NeonIconName }> = [
  { label: "Sites", icon: "sites" },
  { label: "SaaS", icon: "saas" },
  { label: "IA", icon: "ia" },
  { label: "Apps", icon: "apps" },
  { label: "CRM", icon: "crm" },
  { label: "Automação", icon: "automacoes" },
];
/** Arquivo original aprovado. As versões AVIF são a mesma arte, apenas recodificada. */
export const PORTAL_ART = "/assets/alan-digital-portal.png";

export function DigitalPortal() {
  const root = useRef<HTMLElement>(null);
  const artwork = useRef<HTMLImageElement>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [art, setArt] = useState<"pending" | "ready" | "error">("pending");
  const [paused, setPaused] = useState(false);
  const [visible, setVisible] = useState(false);
  const { level, profile, reducedMotion } = useQuality();

  useEffect(() => {
    const img = artwork.current;
    // A imagem pode ter terminado (ou falhado) antes da hidratação.
    if (img?.complete && img.getAttribute("src")) {
      if (img.naturalWidth > 0) setArt("ready");
      else if (img.currentSrc) setArt("error");
    }
    let onScreen = true;
    const sync = () => setVisible(onScreen && !document.hidden);
    sync();
    const html = document.documentElement;
    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            ([entry]) => {
              onScreen = !!entry?.isIntersecting;
              // No celular, os botões flutuantes esperam o cabeçalho sair para não cobri-lo.
              html.toggleAttribute("data-hero-visible", (entry?.intersectionRatio ?? 0) > 0.3);
              sync();
            },
            { threshold: [0, 0.1, 0.3, 0.5] },
          )
        : null;
    if (root.current) observer?.observe(root.current);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer?.disconnect();
      html.removeAttribute("data-hero-visible");
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  const motion = visible && !paused && !reducedMotion;

  // Cursor Reactive Energy: só com mouse e fora do modo Eco.
  useEffect(() => {
    const node = root.current;
    if (!node || !motion || !profile.pointerFx) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = node.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        pointer.current = { x: x * 2 - 1, y: y * 2 - 1 };
        node.style.setProperty("--dp-mx", `${e.clientX - r.left}px`);
        node.style.setProperty("--dp-my", `${e.clientY - r.top}px`);
        node.dataset["pointer"] = "on";
      });
    };
    const leave = () => {
      cancelAnimationFrame(frame);
      pointer.current = { x: 0, y: 0 };
      delete node.dataset["pointer"];
    };
    node.addEventListener("pointermove", move, { passive: true });
    node.addEventListener("pointerleave", leave);
    return () => {
      leave();
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, [motion, profile.pointerFx]);

  return (
    <section
      ref={root}
      id="inicio"
      className="dp-hero"
      data-ready={art === "ready"}
      data-art={art}
      data-motion={motion}
      aria-label="Alan Alves Dev — Digital Portal"
    >
      <div className="dp-stage" aria-hidden="true">
        <div className="dp-scene">
          <picture>
            <source
              media="(max-width: 1023px)"
              type="image/avif"
              srcSet="/assets/alan-digital-portal-m.avif"
            />
            <source type="image/avif" srcSet="/assets/alan-digital-portal.avif" />
            <img
              ref={artwork}
              className="dp-art"
              src={PORTAL_ART}
              width={1672}
              height={941}
              alt=""
              fetchPriority="high"
              onLoad={() => setArt("ready")}
              onError={() => setArt("error")}
            />
          </picture>
          <div className="dp-fallback">
            <span>AA</span>
          </div>
          <div className="dp-fx">
            {art === "ready" && level !== "eco" && !reducedMotion && (
              <PortalCanvas
                active={motion}
                density={profile.particles}
                maxDpr={profile.maxDpr}
                fps={level === "standard" ? 30 : 60}
                pointer={pointer}
              />
            )}
            <span className="dp-stars" />
            <span className="dp-stars dp-stars--b" />
            <span className="dp-fog dp-fog--a" />
            <span className="dp-fog dp-fog--b" />
            <span className="dp-sweep dp-sweep--mono" />
            <span className="dp-sweep dp-sweep--title" />
            <span className="dp-sweep dp-sweep--dev" />
          </div>
        </div>
        <span className="dp-spotlight" />
      </div>
      <div className="dp-copy">
        <p className="dp-kicker dp-real-text">Desenvolvedor • Designer • Experiências digitais</p>
        <h1 className="dp-title dp-real-text">
          ALAN ALVES <span>DEV</span>
        </h1>
        <p className="dp-lead dp-real-text">
          Não criamos apenas sites.
          <br />
          Transformamos ideias em experiências digitais.
        </p>
        <div className="dp-actions">
          <Link to="/" hash="projetos" className="dp-button dp-primary">
            <span>
              <ArrowRight aria-hidden="true" />
              Ver Projetos
            </span>
          </Link>
          <a
            href={CONTACT}
            target="_blank"
            rel="noopener noreferrer"
            className="dp-button dp-secondary"
          >
            <span>
              <WhatsAppGlyph />
              Falar no WhatsApp
            </span>
          </a>
        </div>
        <div className="dp-services" role="group" aria-label="Especialidades">
          {SERVICES.map(({ label, icon }) => (
            <Link key={label} to="/" hash="servicos" className="dp-service">
              <span>
                <NeonGlassIcon name={icon} size={40} />
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
      <div className="dp-controls">
        <Link className="dp-scroll" to="/" hash="projetos" aria-label="Explorar projetos">
          <ChevronDown aria-hidden="true" />
        </Link>
        {!reducedMotion && (
          <button
            className="dp-pause"
            type="button"
            aria-label={paused ? "Reproduzir animação" : "Pausar animação"}
            aria-pressed={paused}
            onClick={() => setPaused((p) => !p)}
          >
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        )}
      </div>
    </section>
  );
}
