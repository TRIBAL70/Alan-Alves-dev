import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Instagram, Linkedin, Pause, Play } from "lucide-react";
import "./hero-scenes.css";
import { CinematicReveal, FluidBackground, ParticleLogo, useQuality } from "@/glass";

const scenes = [
  { id: "sites", label: "Sites" },
  { id: "systems", label: "Sistemas" },
  { id: "ai", label: "Automação IA" },
] as const;

const retrato = "/assets/alan-CUJULnXC.png";
// Mesma foto, apenas recodificada (sem edição de pixels): ~1,3 MB → 64 KB (AVIF) / 111 KB (WebP).
const retratoAvif = "/assets/alan-retrato.avif";
const retratoWebp = "/assets/alan-retrato.webp";

// Cores do campo de energia por cena (paleta oficial)
const SCENE_FIELD: Record<(typeof scenes)[number]["id"], readonly [string, string]> = {
  sites: ["#0066FF", "#00F0FF"],
  systems: ["#0047FF", "#00BFFF"],
  ai: ["#0088FF", "#00F0FF"],
};

function WhatsIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.9 11.9 0 0 0 4.6 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z" />
    </svg>
  );
}

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [logoFormed, setLogoFormed] = useState(false);
  const letteringRef = useRef<HTMLImageElement>(null);
  const { profile } = useQuality();

  // Parallax suave pelo ponteiro (desktop) — só escreve variáveis CSS.
  useEffect(() => {
    const hero = heroRef.current;
    if (
      !hero ||
      !profile.pointerFx ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    )
      return;
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        hero.style.setProperty("--ag-px", ((e.clientX / window.innerWidth) * 2 - 1).toFixed(3));
        hero.style.setProperty("--ag-py", ((e.clientY / window.innerHeight) * 2 - 1).toFixed(3));
      });
    };
    hero.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      hero.removeEventListener("pointermove", move);
    };
  }, [profile.pointerFx]);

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
        inViewport = entry.isIntersecting;
        syncVisibility();
      },
      { threshold: 0.25 },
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
    if (!playing || reducedMotion || !visible) return;
    const timer = window.setInterval(() => {
      setSceneIndex((index) => (index + 1) % scenes.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [playing, reducedMotion, visible]);

  // Remove o retângulo preto do letreiro preservando as letras azul-cromadas.
  // O elemento de imagem passa a exibir um PNG com transparência real.
  const [transparentLettering, setTransparentLettering] = useState<string | null>(null);

  useEffect(() => {
    const original = new Image();
    let active = true;
    original.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = original.naturalWidth;
        canvas.height = original.naturalHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        if (!ctx) throw new Error("Canvas indisponível");
        ctx.drawImage(original, 0, 0);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const rgba = frame.data;
        for (let i = 0; i < rgba.length; i += 4) {
          const peak = Math.max(rgba[i], rgba[i + 1], rgba[i + 2]);
          // Fundo preto torna-se transparente, sem cortar a aura neon.
          const alpha = Math.max(0, Math.min(1, (peak - 7) / 39));
          if (alpha > 0 && alpha < 1) {
            rgba[i] = Math.min(255, Math.round(rgba[i] / alpha));
            rgba[i + 1] = Math.min(255, Math.round(rgba[i + 1] / alpha));
            rgba[i + 2] = Math.min(255, Math.round(rgba[i + 2] / alpha));
          }
          rgba[i + 3] = Math.round(rgba[i + 3] * alpha);
        }
        ctx.putImageData(frame, 0, 0);
        if (active) setTransparentLettering(canvas.toDataURL("image/png"));
      } catch {
        if (active) setTransparentLettering("/assets/alan-alves-letreiro-3d.avif");
      }
    };
    original.onerror = () => {
      if (active) setTransparentLettering("/assets/alan-alves-letreiro-3d.avif");
    };
    original.src = "/assets/alan-alves-letreiro-3d.avif";
    return () => {
      active = false;
    };
  }, []);
  const href =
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

  return (
    <section
      ref={heroRef}
      id="inicio"
      className="aan-hero aan-blue-hero aan-reference-hero aan-cinema relative min-h-screen overflow-hidden pt-16 font-aan-sans text-aan-white"
      data-scene={scenes[sceneIndex].id}
      data-motion={playing && !reducedMotion && visible ? "playing" : "paused"}
    >
      <div className="aan-cinema-backdrops" aria-hidden="true">
        {scenes.map(({ id }, index) => (
          <div
            key={id}
            className={`aan-cinema-backdrop aan-cinema-backdrop--${id}`}
            data-active={index === sceneIndex}
          />
        ))}
        <div className="aan-cinema-vignette" />
      </div>
      {/* Fumaça azul, aurora, feixes holográficos e partículas em profundidade (WebGL, sob qualidade) */}
      <FluidBackground
        className="ag-hero-field"
        colorA={SCENE_FIELD[scenes[sceneIndex]?.id ?? "sites"][0]}
        colorB={SCENE_FIELD[scenes[sceneIndex]?.id ?? "sites"][1]}
        intensity={0.95}
        speed={0.9}
        resolutionScale={0.5}
      />
      <div
        className="aan-reference-stars ag-parallax"
        style={{ ["--ag-depth-k" as string]: "14px" }}
        aria-hidden="true"
      />

      <div className="aan-reference-layout relative mx-auto grid w-full max-w-7xl items-center gap-7 px-4 pb-24 pt-8 lg:min-h-[730px] lg:grid-cols-[minmax(0,1.06fr)_minmax(0,.94fr)] lg:gap-10 lg:px-8 lg:pt-12">
        <div className="aan-reference-copy relative z-10">
          <p className="aan-enter aan-reference-slogan" style={{ animationDelay: ".12s" }}>
            <span className="aan-status-dot aan-reference-green-dot" aria-hidden="true" />
            EU AUTOMATIZO.
          </p>

          {/* Arte 3D azul-cromada otimizada para o cabeçalho. */}
          <div
            className="aan-enter aan-reference-lettering ag-lettering"
            style={{ animationDelay: ".25s" }}
          >
            {/* Partículas se reúnem e formam o letreiro original; depois a arte assume. */}
            <ParticleLogo
              src={transparentLettering?.startsWith("data:") ? transparentLettering : null}
              targetRef={letteringRef}
              onFormed={() => setLogoFormed(true)}
            />
            <h1 className="relative m-0 leading-none" aria-label="Alan Alves">
              <img
                ref={letteringRef}
                src={transparentLettering || "/assets/alan-alves-letreiro-3d.avif"}
                style={{
                  opacity:
                    transparentLettering &&
                    (logoFormed || !transparentLettering.startsWith("data:"))
                      ? 1
                      : 0,
                  transition: "opacity .8s ease",
                  mixBlendMode: transparentLettering?.startsWith("data:image/png")
                    ? "normal"
                    : "screen",
                }}
                alt="Alan Alves"
                width={1200}
                height={400}
                decoding="async"
                fetchPriority="high"
                className="aan-reference-lettering-image"
              />
              {/* Brilho de metal líquido recortado pelo próprio desenho do letreiro */}
              {logoFormed && transparentLettering?.startsWith("data:") && (
                <span
                  className="ag-lettering-sheen"
                  aria-hidden="true"
                  style={{
                    WebkitMaskImage: `url(${transparentLettering})`,
                    maskImage: `url(${transparentLettering})`,
                  }}
                />
              )}
            </h1>
          </div>

          <div className="aan-enter ag-hero-tagline" style={{ animationDelay: ".32s" }}>
            <CinematicReveal as="span" mode="light" style={{ animationDelay: "1.2s" }}>
              Não criamos apenas sites.{" "}
              <strong>Transformamos ideias em experiências digitais.</strong>
            </CinematicReveal>
          </div>

          <p
            className="aan-enter mt-5 max-w-xl text-base leading-relaxed text-aan-white/85 sm:text-lg"
            style={{ animationDelay: ".4s" }}
          >
            Desenvolvedor web e especialista em automação e inteligência artificial. Crio sites,
            sistemas e robôs de WhatsApp que atendem, vendem e agendam por você — 24 horas por dia.
          </p>

          <div
            className="aan-enter mt-7 flex max-w-md flex-col gap-4"
            style={{ animationDelay: ".55s" }}
          >
            <Link
              to="/"
              hash="projetos"
              className="aan-btn inline-flex items-center justify-center gap-3 rounded-full px-8 py-4 font-aan-display text-sm font-bold tracking-wider sm:text-base"
            >
              EXPLORAR MEUS PROJETOS <ArrowUpRight className="size-5" />
            </Link>
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="aan-border aan-glow-hover inline-flex items-center justify-center gap-3 rounded-full px-8 py-4 font-aan-display text-sm font-bold tracking-wider text-aan-cyan sm:text-base"
            >
              <WhatsIcon className="size-6 [animation:aan-portal_2s_ease-in-out_infinite]" /> CRIAR
              MEU PROJETO
            </a>
          </div>

          {socials.length > 0 && (
            <div
              className="aan-enter mt-8 flex items-center gap-4"
              style={{ animationDelay: ".7s" }}
            >
              <span className="font-aan-display text-sm tracking-[0.25em]">SIGA-ME</span>
              {socials.map(({ href: h, Icon, label }) => (
                <a
                  key={label}
                  href={h}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="aan-social-ring grid size-12 place-items-center rounded-full"
                >
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          )}
        </div>

        <figure
          className="aan-portrait-panel aan-reference-portrait relative z-10 mx-auto w-full max-w-xl"
          aria-label="Foto de Alan Alves"
        >
          <div
            className="aan-cinema-stage ag-parallax"
            style={{ ["--ag-depth-k" as string]: "-10px" }}
            aria-hidden="true"
          >
            {scenes.map(({ id }, index) => (
              <div
                key={id}
                className={`aan-cinema-set aan-cinema-set--${id}`}
                data-active={sceneIndex === index}
              >
                <span className="aan-cinema-structure" />
                <span className="aan-cinema-beam" />
                <span className="aan-cinema-floor" />
              </div>
            ))}
          </div>
          <picture>
            <source srcSet={retratoAvif} type="image/avif" />
            <source srcSet={retratoWebp} type="image/webp" />
            <img
              src={retrato}
              alt="Retrato de Alan Alves"
              width={928}
              height={1152}
              decoding="async"
              fetchPriority="high"
              className="aan-portrait-image aan-reference-photo relative z-10 block h-auto w-full object-contain"
            />
          </picture>
          {/* Reflexo de luz ambiente por cima da foto (não altera a imagem) */}
          <span className="ag-portrait-light" aria-hidden="true" />
          <figcaption className="aan-projects-availability aan-reference-availability absolute bottom-[9%] left-[4%] z-20">
            <span className="aan-projects-online">
              <span className="aan-status-dot size-3 rounded-full" /> ONLINE
            </span>
            <strong>
              DISPONÍVEL PARA
              <br />
              PROJETOS
            </strong>
          </figcaption>
        </figure>
      </div>

      <div className="aan-cinema-controls" role="group" aria-label="Cenas do cabeçalho">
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
            className="aan-cinema-toggle"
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
    </section>
  );
}
