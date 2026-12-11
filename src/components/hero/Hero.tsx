import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import "./tribal-hero.css";

/**
 * HERO — o vídeo do cabeçalho exatamente como foi criado
 * ("cabecario, com o Tribal verdadeiro e sem os botões de cima.mp4").
 *
 * Os textos e os botões já estão gravados no vídeo, então nada é desenhado por cima:
 * - o vídeo fica sempre inteiro (16:9, sem cortes) e centralizado;
 * - depois da primeira exibição, o loop volta para 3,75 s, quando os textos e os botões
 *   já estão na tela, sem repetir a digitação a cada volta;
 * - os botões do vídeo funcionam: há áreas clicáveis invisíveis exatamente sobre eles;
 * - h1 e texto ficam disponíveis para leitores de tela e buscadores (sr-only).
 */

const CONTACT_URL =
  "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";

/** Ponto do vídeo em que textos e botões já estão completos (há um quadro-chave aqui). */
const LOOP_FROM = 3.75;

export function HeroSection() {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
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

  // Loop a partir de LOOP_FROM: a abertura (digitação) aparece só na primeira vez.
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const restart = () => {
      video.currentTime = LOOP_FROM;
      void video.play().catch(() => {});
    };
    video.addEventListener("ended", restart);
    return () => video.removeEventListener("ended", restart);
  }, []);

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
      data-motion={motion ? "playing" : "paused"}
      aria-label="Apresentação"
    >
      <h1 className="sr-only">Alan Alves</h1>
      <p className="sr-only">
        Eu automatizo. Não criamos apenas sites. Transformamos ideias em robôs de WhatsApp que
        vendem 24 horas por dia.
      </p>

      <div className="tx-film">
        <video
          ref={videoRef}
          className="tx-film__video"
          src="/assets/cabecalho-tribal.mp4"
          poster="/assets/cabecalho-tribal-poster.webp"
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
        />

        {/* Áreas clicáveis invisíveis sobre os botões gravados no vídeo. */}
        <a
          href={CONTACT_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="tx-hot tx-hot--criar"
          aria-label="Criar meu projeto (abre o WhatsApp)"
        />
        <Link
          to="/"
          hash="projetos"
          className="tx-hot tx-hot--explorar"
          aria-label="Explorar meus projetos"
        />

        {!reducedMotion && (
          <button
            type="button"
            className="tx-pause"
            aria-label={playing ? "Pausar vídeo" : "Reproduzir vídeo"}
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
