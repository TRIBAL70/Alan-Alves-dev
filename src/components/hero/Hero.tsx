import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { ArrowUpRight, Instagram, Linkedin, Pause, Play } from "lucide-react";
import "./tribal-hero.css";
import { useQuality } from "@/glass";
import { CodeRain } from "./effects/CodeRain";
import { EncryptedText } from "./effects/EncryptedText";
import { StageFx } from "./effects/StageFx";

/**
 * HERO V3 — duas regiões independentes (texto 52% / palco 48%) em CSS Grid.
 *
 * Por que foi reconstruído: o fundo anterior era um vídeo 1920×1080 que já trazia
 * "EU AUTOMATIZO.", o letreiro "Alan Alves" e um parágrafo gravados nos pixels.
 * Os textos reais em HTML ficavam por cima desse vídeo (object-fit: cover), então
 * cada resolução mostrava textos duplicados e sobrepostos aos botões.
 * Agora o palco usa apenas o recorte do TRIBAL desse mesmo vídeo (sem textos gravados)
 * e todo texto existe uma única vez, no HTML.
 */

const scenes = [
  { id: "sites", label: "Sites", hud: "SITES", status: "Interfaces premium" },
  { id: "systems", label: "Sistemas", hud: "SISTEMAS", status: "Dados sincronizados" },
  { id: "ai", label: "Automação IA", hud: "AUTOMAÇÃO IA", status: "Robôs ativos 24/7" },
] as const;

const CONTACT_URL =
  "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";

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

function WhatsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

/** Atraso escalonado da animação de entrada de cada bloco de texto. */
const step = (i: number) => ({ "--i": i }) as CSSProperties;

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
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const { profile } = useQuality();
  const scene = scenes[sceneIndex] ?? scenes[0];
  const motion = playing && !reducedMotion && visible;

  // Parallax suave apenas nas camadas decorativas (painéis e halo). Textos, botões e o
  // TRIBAL não se movem.
  useEffect(() => {
    const hero = heroRef.current;
    if (
      !hero ||
      !profile.pointerFx ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    )
      return;
    let raf = 0;
    const move = (e: globalThis.PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        hero.style.setProperty("--tx-px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        hero.style.setProperty("--tx-py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    hero.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", move);
    };
  }, [profile.pointerFx]);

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

  // Cenas: alternam a luz do palco e o painel holográfico.
  useEffect(() => {
    if (!motion) return;
    const timer = window.setInterval(() => {
      setSceneIndex((index) => (index + 1) % scenes.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [motion]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (motion) void video.play().catch(() => {});
    else video.pause();
  }, [motion]);

  return (
    <section
      ref={heroRef}
      id="inicio"
      className="tx-hero"
      data-scene={scene.id}
      data-motion={motion ? "playing" : "paused"}
      aria-label="Apresentação"
    >
      <div className="tx-hero__backdrop" aria-hidden="true">
        <div className="tx-hero__aura" />
        {profile.ambient && <CodeRain running={motion} maxDpr={profile.maxDpr} />}
        <div className="tx-hero__read" />
      </div>

      <div className="tx-hero__inner">
        <div className="tx-hero__copy">
          <p className="tx-status tx-in" style={step(0)}>
            <span className="tx-status__dot" aria-hidden="true" />
            <EncryptedText text="EU AUTOMATIZO." active={motion && profile.ambient} />
          </p>

          <h1 className="tx-title tx-in" style={step(1)}>
            <img
              src="/assets/alan-alves-letreiro-hero.webp"
              alt="Alan Alves"
              width={1096}
              height={274}
              decoding="async"
              fetchPriority="high"
            />
            <span className="tx-title__sheen" aria-hidden="true" />
          </h1>

          <p className="tx-role tx-in" style={step(2)}>
            Web Developer &amp; AI Automation
          </p>

          <p className="tx-tagline tx-in" style={step(3)}>
            Não criamos apenas sites.{" "}
            <strong>Transformamos ideias em experiências digitais.</strong>
          </p>

          <p className="tx-desc tx-in" style={step(4)}>
            Desenvolvedor web e especialista em automação e inteligência artificial. Crio sites,
            sistemas e robôs de WhatsApp que atendem, vendem e agendam por você — 24 horas por dia.
          </p>

          <div className="tx-actions tx-in" style={step(5)} onPointerMove={trackGlow}>
            <Link to="/" hash="projetos" className="tx-btn tx-btn--primary">
              <span>EXPLORAR MEUS PROJETOS</span>
              <ArrowUpRight className="tx-btn__icon" aria-hidden="true" />
            </Link>
            <a
              href={CONTACT_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="tx-btn tx-btn--ghost"
            >
              <WhatsIcon className="tx-btn__icon" />
              <span>CRIAR MEU PROJETO</span>
            </a>
          </div>

          <div className="tx-social tx-in" style={step(6)}>
            <span className="tx-social__label">SIGA-ME</span>
            <span className="tx-social__line" aria-hidden="true" />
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
              <span className="tx-scene__tint" />
              <span className="tx-chest" />
              <span className="tx-platform">
                <i />
                <i />
                <i />
              </span>
              <svg className="tx-arcs" viewBox="0 0 840 1080" preserveAspectRatio="none">
                <polyline
                  className="tx-arc tx-arc--1"
                  points="318,300 338,332 326,346 352,378 341,392 366,430"
                />
                <polyline
                  className="tx-arc tx-arc--2"
                  points="706,520 690,552 704,566 684,602 698,618 676,662"
                />
                <polyline
                  className="tx-arc tx-arc--3"
                  points="214,968 250,952 262,972 298,950 316,966 350,948"
                />
              </svg>
            </div>
            <svg
              className="tx-beams"
              viewBox="0 0 600 800"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path className="tx-beam" d="M-20 120 C 160 210, 250 420, 330 740" />
              <path className="tx-beam tx-beam--2" d="M620 90 C 470 230, 400 470, 350 745" />
              <path className="tx-beam tx-beam--3" d="M-30 520 C 120 600, 230 700, 320 752" />
              <path className="tx-beam tx-beam--4" d="M630 470 C 520 560, 430 680, 360 752" />
            </svg>
            <span className="tx-spot" aria-hidden="true" />
            {profile.particles > 0 && (
              <StageFx running={motion} density={profile.particles} maxDpr={profile.maxDpr} />
            )}

            <div className="tx-holo tx-holo--a" aria-hidden="true">
              <div className="tx-holo__card">
                <span className="tx-holo__k">MODO ATIVO</span>
                <span key={scene.id} className="tx-holo__v">
                  {scene.hud}
                </span>
                <span className="tx-holo__bars">
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>
            <div className="tx-holo tx-holo--b" aria-hidden="true">
              <div className="tx-holo__card">
                <span className="tx-holo__k">
                  <b className="tx-holo__live" /> ONLINE · 24/7
                </span>
                <span key={scene.id} className="tx-holo__v">
                  {scene.status}
                </span>
                <svg className="tx-holo__line" viewBox="0 0 120 28" preserveAspectRatio="none">
                  <path d="M0 22 L14 17 L26 19 L38 10 L52 14 L66 7 L80 12 L94 5 L108 9 L120 3" />
                </svg>
              </div>
            </div>
          </div>

          <div className="tx-console" role="group" aria-label="Cenas do cabeçalho">
            <span className="tx-console__label" aria-hidden="true">
              CENA
            </span>
            {scenes.map(({ id, label }, index) => (
              <button
                key={id}
                type="button"
                aria-pressed={index === sceneIndex}
                onClick={() => {
                  setPlaying(false);
                  setSceneIndex(index);
                }}
              >
                {label}
              </button>
            ))}
            {!reducedMotion && (
              <button
                type="button"
                className="tx-console__toggle"
                aria-label={playing ? "Pausar animação" : "Reproduzir animação"}
                onClick={() => setPlaying((active) => !active)}
              >
                {playing ? (
                  <Pause size={16} aria-hidden="true" />
                ) : (
                  <Play size={16} aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
