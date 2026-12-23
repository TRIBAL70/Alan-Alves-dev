import { describe, expect, it, beforeEach } from "vitest";
import {
  DEFAULT_PREFERENCE,
  GLASS_BOOT_SCRIPT,
  getQualityState,
  profileFor,
  QUALITY_LEVELS,
  reportLowFps,
  setQualityPreference,
} from "@/glass/quality";
import { hexToVec3 } from "@/glass/webgl";

describe("ALAN GLASS ENGINE — qualidade", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("perfis ficam mais pesados a cada nível", () => {
    const particles = QUALITY_LEVELS.map((l) => profileFor(l).particles);
    expect(particles).toEqual([...particles].sort((a, b) => a - b));
    expect(profileFor("eco").shader).toBe(false);
    expect(profileFor("eco").crystal3d).toBe(false);
    expect(profileFor("cinematic").maxDpr).toBeLessThanOrEqual(2);
  });

  it("abre em Cinematic e respeita a escolha salva pelo visitante", () => {
    expect(DEFAULT_PREFERENCE).toBe("cinematic");
    const boot = () => {
      document.documentElement.removeAttribute("data-ag-quality");
      window.eval(GLASS_BOOT_SCRIPT);
      return document.documentElement.getAttribute("data-ag-quality");
    };
    expect(boot()).toBe("cinematic");
    window.localStorage.setItem("aa-glass-quality", "eco");
    expect(boot()).toBe("eco");
    window.localStorage.setItem("aa-glass-quality", "auto");
    expect(boot()).not.toBe("cinematic");
  });

  it("salva a preferência manual e não rebaixa quando ela é manual", () => {
    setQualityPreference("cinematic");
    expect(window.localStorage.getItem("aa-glass-quality")).toBe("cinematic");
    reportLowFps();
    expect(getQualityState().level).toBe("cinematic");
    expect(document.documentElement.getAttribute("data-ag-quality")).toBe("cinematic");
  });

  it("no modo automático, FPS baixo rebaixa um nível", () => {
    setQualityPreference("auto");
    const before = QUALITY_LEVELS.indexOf(getQualityState().level);
    reportLowFps();
    const after = QUALITY_LEVELS.indexOf(getQualityState().level);
    expect(after).toBe(Math.max(0, before - 1));
  });

  it("converte cores da paleta para vec3", () => {
    expect(hexToVec3("#00BFFF")).toEqual([0, 191 / 255, 1]);
  });
});
