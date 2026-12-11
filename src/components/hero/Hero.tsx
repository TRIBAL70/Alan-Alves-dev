import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Instagram, Linkedin, Pause, Play } from "lucide-react";
import "./tribal-hero.css";
import { useQuality } from "@/glass";
import { CodeRain } from "./effects/CodeRain";
import { StageFx } from "./effects/StageFx";

/**
 * HERO — composição do vídeo de referência "cabecario, com o Tribal verdadeiro…":
 * EU AUTOMATIZO. digitado, letreiro Alan Alves, três linhas de texto, dois botões e o
 * TRIBAL no laboratório à direita.
 *
 * Os vídeos originais trazem esses textos gravados nos pixels; usados como fundo, eles
 * duplicavam o HTML e ficavam sob os botões. Aqui o palco usa só o recorte do TRIBAL
 * (sem textos) e cada texto existe uma única vez, em HTML real.
 */

const CONTACT_URL =
  "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";

const LEAD = [
  "Não criamos apenas sites.",
  "Transformamos ideias em robôs de WhatsApp",
  "que vendem 24 horas por dia.",
];

// Trechos de código decorativos do canto inferior esquerdo, como no vídeo.
const CODE = [
  "const dev = new Developer();",
  "dev.automatizar(whatsapp, { horas: 24 });",
  "explorar_tool(projetos);",
  "document.querySelectorAll('.projeto');",
  "requestAnimationFrame(render);",
];

const socials = [
  {
    href: "https://www.instagram.com/alan.alves.1?rpxt=MWJhMmxtZm1uMzIxdw==",
    Icon: Instagram,
    label: "Instagram",
  },
  {
    href: "https://www.linkedin.com/in/alan-everton-alves?utm_source=share_via&utm_content=profile&utm_medium=member_android",
    Icon: Linkedin,
    label: "LinkedIn",
  },
];

const delay = (seconds: number) => ({ "--d": `${seconds}s` }) as CSSProperties;

/** Glowing Effect: o brilho do botão acompanha o cursor (só variáveis CSS, sem mover nada). */
function trackGlow(e: PointerEvent<HTMLElement>) {
  const btn = (e.target as HTMLElement).closest<HTMLElement>(".tx-btn");
  if (!btn) return;
  const r = btn.getBoundingClientRect();
  btn.style.setProperty("--mx", `${e.clientX - r.left}px`);
  btn.style.setProperty("--my", `${e.clientY - r.top}px`);
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const { profile } = useQuality();
  const motion = playing && !reducedMotion && visible;

  // Movimento reduzido + pausa automática fora da tela ou com a aba oculta.
  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => {
      setReducedMotion(preference.matches);
      setPlaying(!preference.matches);
    };
    syncPreference();
    preference.addEventListener("change", syncPreference);

    let inViewport = false;
    const syncVisibility = () => setVisible(inViewport && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        inViewport = !!entry?.isIntersecting;
        syncVisibility();
      },
      { threshold: 0.15 },
    );
    observer.observe(hero);
    document.addEventListener("visibilitychange", syncVisibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", syncPreference);
      document.removeEventListener("visibilitychange", syncVisibility);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (motion) void video.play().catch(() => {});
    else video.pause();
  }, [motion]);

  let word = 0;

  return (
    <section
      ref={heroRef}
      id="inicio"
      className="tx-hero"
      data-motion={motion ? "playing" : "paused"}
      aria-label="Apresentação"
    >
      <div className="tx-hero__backdrop" aria-hidden="true">
        <div className="tx-hero__aura" />
        {profile.ambient && <CodeRain running={motion} maxDpr={profile.maxDpr} />}
        <div className="tx-hero__read" />
        <div className="tx-code">
          {CODE.map((line, i) => (
            <span key={line} style={delay(2.3 + i * 0.35)}>
              {line}
            </span>
          ))}
        </div>
        <svg className="tx-circuit" viewBox="0 0 520 90" preserveAspectRatio="none">
          <path d="M0 30 H150 L170 14 H320" />
          <path d="M40 58 H220 L240 44 H420 L436 30 H520" />
          <path d="M120 82 H300 L318 68 H470" />
          <circle cx="320" cy="14" r="4" />
          <circle cx="420" cy="44" r="4" />
          <circle cx="470" cy="68" r="4" />
          <circle cx="150" cy="30" r="3" />
          <path className="tx-circuit__run" d="M40 58 H220 L240 44 H420 L436 30 H520" />
        </svg>
      </div>

      <div className="tx-hero__inner">
        <div className="tx-hero__copy">
          <p className="tx-kicker">
            <span className="tx-kicker__text">EU AUTOMATIZO.</span>
            <span className="tx-kicker__caret" aria-hidden="true" />
          </p>

          <h1 className="tx-title">
            <img
              src="/assets/alan-alves-titulo.webp"
              alt="Alan Alves"
              width={979}
              height={240}
              decoding="async"
              fetchPriority="high"
            />
            <span className="tx-title__sheen" aria-hidden="true" />
          </h1>

          <p className="tx-lead">
            {LEAD.map((line) => (
              <span key={line} className="tx-lead__line">
                {line.split(" ").map((w, i) => (
                  <span key={`${w}-${i}`} className="tx-w" style={delay(1.15 + word++ * 0.055)}>
                    {w}{" "}
                  </span>
                ))}
              </span>
            ))}
          </p>

          <div className="tx-actions" onPointerMove={trackGlow}>
            <a
              href={CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tx-btn tx-btn--primary"
            >
              CRIAR MEU PROJETO
            </a>
            <Link to="/" hash="projetos" className="tx-btn tx-btn--ghost">
              Explorar meus projetos
            </Link>
          </div>

          <div className="tx-social">
            <span className="tx-social__label">Siga-me</span>
            {socials.map(({ href, Icon, label }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className="tx-social__link"
              >
                <Icon className="tx-social__icon" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="tx-stage">
        <div
          className="tx-stage__visual"
          role="img"
          aria-label="TRIBAL, personagem de Alan Alves, com armadura, capa e o símbolo T luminoso sobre uma plataforma holográfica"
        >
          <div className="tx-stage__halo" aria-hidden="true" />
          <div className="tx-scene" aria-hidden="true">
            <video
              ref={videoRef}
              className="tx-scene__video"
              src="/assets/tribal-palco.mp4"
              poster="/assets/tribal-palco-poster.webp"
              muted
              loop
              playsInline
              preload="auto"
              disablePictureInPicture
            />
            <span className="tx-chest" />
            <span className="tx-platform">
              <i />
              <i />
              <i />
            </span>
            <svg className="tx-arcs" viewBox="0 0 960 1080" preserveAspectRatio="none">
              <polyline
                className="tx-arc tx-arc--1"
                points="438,300 458,332 446,346 472,378 461,392 486,430"
              />
              <polyline
                className="tx-arc tx-arc--2"
                points="826,520 810,552 824,566 804,602 818,618 796,662"
              />
              <polyline
                className="tx-arc tx-arc--3"
                points="334,968 370,952 382,972 418,950 436,966 470,948"
              />
            </svg>
            {profile.particles > 0 && (
              <StageFx running={motion} density={profile.particles} maxDpr={profile.maxDpr} />
            )}
          </div>
        </div>
        {!reducedMotion && (
          <button
            type="button"
            className="tx-pause"
            aria-label={playing ? "Pausar animação" : "Reproduzir animação"}
            onClick={() => setPlaying((active) => !active)}
          >
            {playing ? (
              <Pause size={14} aria-hidden="true" />
            ) : (
              <Play size={14} aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </section>
  );
}
