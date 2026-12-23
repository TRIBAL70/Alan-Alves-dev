import { useEffect } from "react";
import { bindRipple, bindSpecular, bindSpotlight, bindTilt, observeReveal } from "./interactions";
import { useQuality } from "./quality";

/**
 * Aplica o ALAN GLASS ENGINE sobre a marcação existente da home
 * (progressive enhancement): nenhum texto, link ou imagem é alterado —
 * apenas classes e ouvintes são adicionados, e tudo é removido ao desmontar.
 */
export function useGlassSite() {
  const { level, reducedMotion } = useQuality();
  useEffect(() => {
    const offs: Array<() => void> = [];
    const eco = level === "eco";
    const main = document.querySelector("main");
    if (!main) return;

    // 1) Botões de metal líquido (CTAs das seções). Os botões do hero têm estilo próprio,
    //    sem o reflexo metálico, para não exagerar o brilho sobre o texto.
    const metal = Array.from(document.querySelectorAll<HTMLElement>("main a.bg-gradient-btn"));
    document
      .querySelectorAll<HTMLElement>("#inicio .tx-btn")
      .forEach((el) => offs.push(bindRipple(el)));
    metal.forEach((el) => {
      el.classList.add("ag-metal");
      offs.push(() => el.classList.remove("ag-metal"));
      offs.push(bindRipple(el));
      if (!eco) offs.push(bindSpecular(el));
    });

    // 2) Portfólio holográfico
    if (!eco) {
      document
        .querySelectorAll<HTMLElement>("#projetos article")
        .forEach((a) => offs.push(bindTilt(a, { max: 5 })));
    }

    // 3) Spotlight nos cartões de vidro
    if (!eco) {
      main
        .querySelectorAll<HTMLElement>("section:not(#inicio):not(#projetos) .glass")
        .forEach((c) => offs.push(bindSpotlight(c)));
    }

    // 4) Revelação ao rolar + linhas de energia entre seções
    if (!reducedMotion) {
      const targets = main.querySelectorAll<HTMLElement>(
        "section:not(#inicio) > .mb-10, section:not(#inicio) > div > .mb-10, section:not(#inicio) > div > div > .mb-10, #servicos .grid > *, #robo .grid > div > .grid > *, #processo .pf-step, #depoimentos .tm-card, #projetos .pj-stage, #tecnologias .space-y-5 > *",
      );
      offs.push(observeReveal(targets));
    }
    const sections = Array.from(main.querySelectorAll<HTMLElement>(":scope > section"));
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("ag-line-in")),
      { threshold: 0.15 },
    );
    sections.forEach((s) => io.observe(s));
    offs.push(() => {
      io.disconnect();
      sections.forEach((s) => s.classList.remove("ag-line-in"));
    });

    return () => offs.forEach((o) => o());
  }, [level, reducedMotion]);
}
