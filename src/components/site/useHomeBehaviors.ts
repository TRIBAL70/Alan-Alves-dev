import { useEffect } from "react";
import { createIntakeClient, intakeUrl } from "@/lib/site-intake";

const ON = ["border-transparent", "bg-gradient-btn"];
const OFF = ["border-border", "text-muted-foreground", "hover:text-neon-cyan"];

export function useHomeBehaviors() {
  useEffect(() => {
    const cleanups: Array<() => void> = [];

    // Portfolio filter
    const section = document.getElementById("projetos");
    const buttons = Array.from(section?.querySelectorAll<HTMLButtonElement>(".mb-8 button") ?? []);
    const articles = Array.from(section?.querySelectorAll<HTMLElement>("article") ?? []);
    buttons.forEach((btn) => {
      const handler = () => {
        const cat = (btn.textContent ?? "").trim().toUpperCase();
        buttons.forEach((b) => {
          const active = b === btn;
          ON.forEach((c) => b.classList.toggle(c, active));
          OFF.forEach((c) => b.classList.toggle(c, !active));
        });
        articles.forEach((a) => {
          const tag = (a.querySelector("p")?.textContent ?? "").trim().toUpperCase();
          a.style.display = cat === "TODOS" || tag === cat ? "" : "none";
        });
        const rail = section?.querySelector<HTMLElement>(".overflow-x-auto");
        if (rail) rail.scrollLeft = 0;
      };
      btn.type = "button";
      btn.addEventListener("click", handler);
      cleanups.push(() => btn.removeEventListener("click", handler));
    });

    // Contact form -> WhatsApp
    const form = document.querySelector<HTMLFormElement>("#contato form");
    if (form) {
      const onSubmit = (e: Event) => {
        e.preventDefault();
        const [nome, email, zap] = Array.from(form.querySelectorAll("input")).map((i) => i.value.trim());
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
        window.open(`https://wa.me/5551999938323?text=${encodeURIComponent(lines.join("\n"))}`, "_blank", "noopener");
      };
      form.addEventListener("submit", onSubmit);
      cleanups.push(() => form.removeEventListener("submit", onSubmit));

      // Optional direct intake. Hidden until a verified API deployment is configured.
      const endpoint = intakeUrl(import.meta.env["VITE_SKY_CORE_API_URL"]);
      const intake = form.querySelector<HTMLElement>("[data-crm-intake]");
      const consent = form.querySelector<HTMLInputElement>("[data-crm-consent]");
      const submit = form.querySelector<HTMLButtonElement>("[data-crm-submit]");
      const status = form.querySelector<HTMLElement>("[data-crm-status]");
      if (endpoint && intake && consent && submit && status) {
        const send = createIntakeClient(endpoint);
        intake.hidden = false;
        let mounted = true;
        const direct = async () => {
          if (submit.disabled) return;
          const [name, email, phone] = Array.from(form.querySelectorAll<HTMLInputElement>("input:not([type=checkbox])")).map(i => i.value.trim());
          const service = form.querySelector("select")?.value ?? "";
          const message = form.querySelector("textarea")?.value.trim() ?? "";
          submit.disabled = true;
          status.textContent = "Enviando pedido de orçamento…";
          try {
            await send({ name: name ?? "", email: email ?? "", phone: phone ?? "", interest: [service, message].filter(Boolean).join(" — "), consent: consent.checked });
            if (mounted) status.textContent = "Pedido recebido para avaliação. Você também pode conversar pelo WhatsApp.";
          } catch (error) {
            if (mounted) status.textContent = error instanceof Error ? error.message : "Não foi possível confirmar o recebimento. Use o WhatsApp.";
          } finally {
            if (mounted) submit.disabled = false;
          }
        };
        submit.addEventListener("click", direct);
        cleanups.push(() => { mounted = false; submit.removeEventListener("click", direct); intake.hidden = true; });
      }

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
      userEvents.forEach((e) => window.addEventListener(e, markUser, { passive: true, once: true }));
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

    let stopNeon: (() => void) | undefined;
    let alive = true;
    import("@/lib/vendor/portfolio-neon.js").then((m) => {
      if (alive) stopNeon = m.startPortfolioNeon();
    });
    cleanups.push(() => {
      alive = false;
      stopNeon?.();
    });

    return () => cleanups.forEach((c) => c());
  }, []);
}
