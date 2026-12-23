/**
 * ALAN GLASS ENGINE — controlador global de qualidade gráfica.
 *
 * Quatro níveis (ECO, STANDARD, ULTRA, CINEMATIC) + modo AUTO.
 * - O site abre em CINEMATIC; o visitante reduz pelo botão de qualidade.
 * - AUTO escolhe um nível pelo dispositivo e rebaixa sozinho se o FPS medido cair.
 * - A escolha manual fica salva em localStorage.
 * - O nível ativo é exposto em <html data-ag-quality="..."> para o CSS.
 */
import { useSyncExternalStore } from "react";

export type QualityLevel = "eco" | "standard" | "ultra" | "cinematic";
export type QualityPreference = QualityLevel | "auto";

export interface QualityProfile {
  level: QualityLevel;
  /** Densidade máxima de pixels para canvas/WebGL. */
  maxDpr: number;
  /** Multiplicador de partículas (0 = nenhuma). */
  particles: number;
  /** Fundo animado por shader. */
  shader: boolean;
  /** Oitavas de ruído no shader (custo por pixel). */
  shaderDetail: number;
  /** Refração por filtro SVG no backdrop (Chromium). */
  refraction: boolean;
  /** Inclinação 3D e efeitos que seguem o cursor. */
  pointerFx: boolean;
  /** Cena 3D de cristal em WebGL. */
  crystal3d: boolean;
  /** Animações ambientes contínuas (brilhos, anéis). */
  ambient: boolean;
}

export const QUALITY_LEVELS: QualityLevel[] = ["eco", "standard", "ultra", "cinematic"];

export const QUALITY_LABELS: Record<QualityPreference, string> = {
  auto: "Auto",
  eco: "Eco",
  standard: "Standard",
  ultra: "Ultra",
  cinematic: "Cinematic",
};

const PROFILES: Record<QualityLevel, Omit<QualityProfile, "level">> = {
  eco: {
    maxDpr: 1,
    particles: 0,
    shader: false,
    shaderDetail: 0,
    refraction: false,
    pointerFx: false,
    crystal3d: false,
    ambient: false,
  },
  standard: {
    maxDpr: 1.25,
    particles: 0.45,
    shader: true,
    shaderDetail: 3,
    refraction: false,
    pointerFx: true,
    crystal3d: false,
    ambient: true,
  },
  ultra: {
    maxDpr: 1.5,
    particles: 0.8,
    shader: true,
    shaderDetail: 4,
    refraction: true,
    pointerFx: true,
    crystal3d: true,
    ambient: true,
  },
  cinematic: {
    maxDpr: 2,
    particles: 1,
    shader: true,
    shaderDetail: 5,
    refraction: true,
    pointerFx: true,
    crystal3d: true,
    ambient: true,
  },
};

export function profileFor(level: QualityLevel): QualityProfile {
  return { level, ...PROFILES[level] };
}

const STORAGE_KEY = "aa-glass-quality";

/** Nível de quem ainda não escolheu nada no botão de qualidade. */
export const DEFAULT_PREFERENCE: QualityLevel = "cinematic";

function readStored(): QualityPreference {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === "auto" || (QUALITY_LEVELS as string[]).includes(v ?? ""))
      return v as QualityPreference;
  } catch {
    /* storage bloqueado: segue no padrão */
  }
  return DEFAULT_PREFERENCE;
}

/**
 * Script inline para o <head>: aplica tema e qualidade ANTES da primeira
 * pintura (sem flash de cores antigas e sem recálculo de estilo extra).
 * Mantenha a heurística igual a detectQuality().
 */
export const GLASS_BOOT_SCRIPT = `(function(){try{var d=document.documentElement,mm=function(q){return window.matchMedia&&matchMedia(q).matches},n=navigator,r=mm('(prefers-reduced-motion: reduce)'),p=null;try{p=localStorage.getItem('${"aa-glass-quality"}')}catch(e){}var l;if(p!=='auto')l=/^(eco|standard|ultra|cinematic)$/.test(p||'')?p:'${DEFAULT_PREFERENCE}';else{var c=n.hardwareConcurrency||4,m=n.deviceMemory||4,s=n.connection&&n.connection.saveData;l=r||s||c<=2||m<=2?'eco':mm('(pointer: coarse)')?'standard':(c>=8&&m>=8?'ultra':'standard')}d.setAttribute('data-ag-theme','liquid');d.setAttribute('data-ag-quality',l);d.setAttribute('data-ag-motion',r?'reduced':'full');var b=n.userAgentData&&n.userAgentData.brands;d.setAttribute('data-ag-refract',b&&b.some(function(x){return/Chromium/i.test(x.brand)})?'on':'off')}catch(e){}})();`;

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl", { failIfMajorPerformanceCaveat: true });
    const ok = !!gl;
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}

/** Escolha do modo AUTO (heurística barata): CINEMATIC nunca é automático. */
export function detectQuality(): QualityLevel {
  if (typeof window === "undefined") return "standard";
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return "eco";
  if (nav.connection?.saveData) return "eco";
  const cores = nav.hardwareConcurrency ?? 4;
  const mem = nav.deviceMemory ?? 4;
  if (cores <= 2 || mem <= 2) return "eco";
  // Sem sondar WebGL aqui: criar um contexto bloqueia a thread principal na carga.
  // Se o WebGL falhar depois, cada ShaderCanvas cai no próprio fallback.
  const coarse = window.matchMedia?.("(pointer: coarse)").matches;
  if (coarse) return "standard";
  if (cores >= 8 && mem >= 8) return "ultra";
  return "standard";
}

type State = {
  preference: QualityPreference;
  level: QualityLevel;
  detected: QualityLevel;
  reducedMotion: boolean;
};

let state: State = {
  preference: DEFAULT_PREFERENCE,
  level: DEFAULT_PREFERENCE,
  detected: "standard",
  reducedMotion: false,
};
let initialized = false;
const listeners = new Set<() => void>();

// Só escreve no <html> quando o valor muda: cada escrita recalcula o estilo da página inteira.
function setRootAttr(name: string, value: string) {
  const root = document.documentElement;
  if (root.getAttribute(name) !== value) root.setAttribute(name, value);
}

function emit() {
  if (typeof document !== "undefined") {
    setRootAttr("data-ag-quality", state.level);
    setRootAttr("data-ag-motion", state.reducedMotion ? "reduced" : "full");
  }
  listeners.forEach((l) => l());
}

function init() {
  if (initialized || typeof window === "undefined") return;
  initialized = true;
  const detected = detectQuality();
  const preference = readStored();
  const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  state = {
    preference,
    detected,
    level: preference === "auto" ? detected : preference,
    reducedMotion: !!mq?.matches,
  };
  mq?.addEventListener?.("change", () => {
    state = {
      ...state,
      reducedMotion: mq.matches,
      level: state.preference === "auto" ? (mq.matches ? "eco" : state.detected) : state.level,
    };
    emit();
  });
  emit();
}

export function setQualityPreference(preference: QualityPreference) {
  init();
  try {
    window.localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    /* ignora */
  }
  state = { ...state, preference, level: preference === "auto" ? state.detected : preference };
  emit();
}

/** Usado pelo monitor de FPS: só rebaixa quando o usuário está no AUTO. */
export function reportLowFps() {
  if (state.preference !== "auto") return;
  const i = QUALITY_LEVELS.indexOf(state.level);
  if (i <= 0) return;
  const lower = QUALITY_LEVELS[i - 1] ?? "eco";
  state = { ...state, level: lower, detected: lower };
  emit();
}

export function getQualityState(): State {
  init();
  return state;
}

const SERVER_STATE: State = {
  preference: DEFAULT_PREFERENCE,
  level: DEFAULT_PREFERENCE,
  detected: "standard",
  reducedMotion: false,
};

export function subscribeQuality(cb: () => void) {
  init();
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useQuality(): State & {
  profile: QualityProfile;
  setPreference: typeof setQualityPreference;
} {
  const s = useSyncExternalStore(subscribeQuality, getQualityState, () => SERVER_STATE);
  return { ...s, profile: profileFor(s.level), setPreference: setQualityPreference };
}

/**
 * Monitor de FPS (AdaptiveEffects): amostra enquanto há animação visível e
 * rebaixa um nível se a média ficar abaixo de `minFps` por `windowMs`.
 */
export function startFpsGuard(minFps = 42, windowMs = 3000): () => void {
  if (typeof window === "undefined") return () => {};
  let frames = 0;
  let start = performance.now();
  let raf = 0;
  let strikes = 0;
  const tick = (now: number) => {
    frames++;
    const elapsed = now - start;
    if (elapsed >= windowMs) {
      const fps = (frames * 1000) / elapsed;
      // Ignora janelas em que a aba ficou oculta (rAF congela).
      if (!document.hidden && fps < minFps) {
        strikes++;
        if (strikes >= 2) {
          reportLowFps();
          strikes = 0;
        }
      } else strikes = 0;
      frames = 0;
      start = now;
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  return () => cancelAnimationFrame(raf);
}
