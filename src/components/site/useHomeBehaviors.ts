import { useEffect } from "react";

export function useHomeBehaviors() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    // Contact form -> WhatsApp
    const form = document.querySelector<HTMLFormElement>("#contato form");
    if (form) {
      const onSubmit = (e: Event) => {
        e.preventDefault();
        const [nome, email, zap] = Array.from(form.querySelectorAll("input")).map((i) =>
          i.value.trim(),
        );
        const servico = form.querySelector("select")?.value ?? "";
        const msg = form.querySelector("textarea")?.value.trim() ?? "";
        const lines = [
          "Olá Alan! Vi seu site e quero criar meu projeto.",
          nome && `Nome: ${nome}`,
          email && `E-mail: ${email}`,
          zap && `WhatsApp: ${zap}`,
          servico && `Serviço: ${servico}`,
          msg && `Projeto: ${msg}`,
        ].filter(Boolean);
        window.open(
          `https://wa.me/5551999938323?text=${encodeURIComponent(lines.join("\n"))}`,
          "_blank",
          "noopener",
        );
      };
      form.addEventListener("submit", onSubmit);
      cleanups.push(() => form.removeEventListener("submit", onSubmit));
    }

    // Âncoras (#sobre, #projetos...): ao abrir a página já com um hash, o navegador salta
    // antes de as fontes e o hero terminarem de carregar, e a seção pode acabar sob a navbar.
    // Depois que as fontes carregam, realinha uma única vez (respeitando o scroll-margin
    // das seções), a menos que a pessoa já tenha rolado a página por conta própria.
    let hashId = "";
    try {
      hashId = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      hashId = "";
    }
    if (hashId) {
      let userScrolled = false;
      const markUser = () => {
        userScrolled = true;
      };
      const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
      userEvents.forEach((e) =>
        window.addEventListener(e, markUser, { passive: true, once: true }),
      );
      let raf = 0;
      const align = () => {
        raf = requestAnimationFrame(() => {
          if (!userScrolled) document.getElementById(hashId)?.scrollIntoView({ block: "start" });
        });
      };
      const fontsReady: Promise<unknown> = document.fonts?.ready ?? Promise.resolve();
      void fontsReady.then(align);
      const late = window.setTimeout(align, 1200);
      cleanups.push(() => {
        cancelAnimationFrame(raf);
        window.clearTimeout(late);
        userEvents.forEach((e) => window.removeEventListener(e, markUser));
      });
    }

    return () => cleanups.forEach((c) => c());
  }, []);
}
