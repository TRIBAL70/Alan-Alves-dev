import { useEffect } from "react";
import "./glass.css";
import { AdaptiveEffects } from "./components/AdaptiveEffects";
import { GlassDefs } from "./components/GlassDefs";
import { QualitySwitcher } from "./components/QualitySwitcher";
import { useQuality } from "./quality";

function isChromium() {
  const nav = navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } };
  return !!nav.userAgentData?.brands?.some((b) => /Chromium/i.test(b.brand));
}

/** Insere a base holográfica (anéis + partículas orbitais) no botão flutuante da Sky. */
function decorateSkyLauncher(): () => void {
  const apply = () => {
    const btn = document.querySelector<HTMLElement>(".sky-launcher");
    if (!btn || btn.querySelector(".ag-sky-holo")) return !!btn;
    const holo = document.createElement("span");
    holo.className = "ag-sky-holo";
    holo.setAttribute("aria-hidden", "true");
    holo.innerHTML = "<i></i><i></i><i></i><b></b><b></b><b></b>";
    btn.prepend(holo);
    return true;
  };
  if (apply()) return () => {};
  const mo = new MutationObserver(() => apply() && mo.disconnect());
  mo.observe(document.body, { childList: true });
  return () => mo.disconnect();
}

/**
 * ALAN GLASS ENGINE — raiz.
 * - liga o tema "liquid" (paleta oficial) e o nível de qualidade no <html>;
 * - registra os filtros SVG de refração;
 * - mostra o seletor de qualidade (AdaptiveEffects);
 * - decora a Sky IA.
 * Para desligar tudo: remova <GlassEngine /> de __root.tsx.
 */
export function GlassEngine({ showSwitcher = true }: { showSwitcher?: boolean }) {
  useQuality(); // inicializa e mantém data-ag-quality atualizado
  useEffect(() => {
    const root = document.documentElement;
    // Normalmente já definidos pelo GLASS_BOOT_SCRIPT no <head>; só escreve se faltar.
    if (root.getAttribute("data-ag-theme") !== "liquid")
      root.setAttribute("data-ag-theme", "liquid");
    const refract = isChromium() ? "on" : "off";
    if (root.getAttribute("data-ag-refract") !== refract)
      root.setAttribute("data-ag-refract", refract);
    const off = decorateSkyLauncher();
    return () => {
      off();
      root.removeAttribute("data-ag-theme");
      root.removeAttribute("data-ag-refract");
    };
  }, []);
  return (
    <>
      <GlassDefs />
      <AdaptiveEffects />
      {showSwitcher && <QualitySwitcher />}
    </>
  );
}
