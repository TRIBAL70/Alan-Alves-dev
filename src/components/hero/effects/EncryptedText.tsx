import { useEffect, useRef } from "react";

const GLYPHS = "01<>/#$%&*+=ABCDEFGHIJKLMNOPQRSTUVWXYZ";

type Props = {
  text: string;
  /** Quando falso, o texto fica estático (pausa, movimento reduzido ou fora da tela). */
  active: boolean;
  /** Intervalo entre uma "descriptografia" e outra, em ms. */
  every?: number;
  className?: string;
};

/**
 * Texto que se "descriptografa" (adaptação do Encrypted Text do Aceternity UI, sem dependências).
 * O texto final ocupa o espaço no layout; a camada animada fica por cima, então a largura
 * do elemento nunca muda durante a animação. Leitores de tela e buscadores leem apenas o
 * texto final.
 */
export function EncryptedText({ text, active, every = 9000, className = "" }: Props) {
  const liveRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const live = liveRef.current;
    if (!live) return;
    live.dataset["text"] = text;
    if (!active) return;

    let raf = 0;
    const duration = 1200;
    const run = () => {
      const start = performance.now();
      cancelAnimationFrame(raf);
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / duration);
        const revealed = Math.floor(progress * text.length);
        let out = "";
        for (let i = 0; i < text.length; i++) {
          const ch = text.charAt(i);
          out +=
            i < revealed || ch === " " || ch === "."
              ? ch
              : GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
        }
        live.dataset["text"] = out;
        if (progress < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    const first = window.setTimeout(run, 450);
    const timer = window.setInterval(run, every);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
      cancelAnimationFrame(raf);
      live.dataset["text"] = text;
    };
  }, [active, every, text]);

  return (
    <span className={`tx-crypt ${className}`}>
      <span className="tx-crypt__base">{text}</span>
      {/* A camada animada desenha o texto via CSS (content: attr(data-text)), assim o
          texto existe uma única vez no DOM. */}
      <span ref={liveRef} className="tx-crypt__live" data-text={text} aria-hidden="true" />
    </span>
  );
}
