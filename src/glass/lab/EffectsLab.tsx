import {
  lazy,
  Suspense,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import "./lab.css";
import { AuroraShader, FluidBackground } from "../components/Backgrounds";
import { LiquidGlass, type GlassVariant } from "../components/LiquidGlass";
import { LiquidMetalButton } from "../components/LiquidMetalButton";
import {
  CinematicReveal,
  EnergyPulse,
  HolographicCard,
  NeonBorder,
  SpotlightCard,
} from "../components/Primitives";
import { GlassModal } from "../components/GlassModal";
import { ParticleLogo } from "../components/ParticleLogo";
import { EffectCatalog } from "./EffectCatalog";
import { QUALITY_LABELS, useQuality, type QualityPreference } from "../quality";

const CrystalLogo = lazy(() => import("../components/CrystalLogo"));

export interface LabConfig {
  colorA: string;
  colorB: string;
  neon: number;
  speed: number;
  refraction: number;
  transparency: number;
  particles: number;
  reflections: number;
  depth: number;
  dispersion: number;
}

export const LAB_DEFAULTS: LabConfig = {
  colorA: "#0066FF",
  colorB: "#00F0FF",
  neon: 1,
  speed: 1,
  refraction: 18,
  transparency: 0.42,
  particles: 1,
  reflections: 0.55,
  depth: 1,
  dispersion: 0.045,
};

type Range = {
  key: keyof LabConfig;
  label: string;
  min: number;
  max: number;
  step: number;
  unit?: string;
};
const RANGES: Range[] = [
  { key: "neon", label: "Intensidade neon", min: 0, max: 1.6, step: 0.05 },
  { key: "speed", label: "Velocidade", min: 0, max: 2.5, step: 0.05 },
  { key: "refraction", label: "Refração (desfoque)", min: 0, max: 40, step: 1, unit: "px" },
  { key: "transparency", label: "Transparência", min: 0.02, max: 0.95, step: 0.01 },
  { key: "particles", label: "Partículas", min: 0, max: 1, step: 0.05 },
  { key: "reflections", label: "Reflexos", min: 0, max: 1.5, step: 0.05 },
  { key: "depth", label: "Profundidade", min: 0, max: 2, step: 0.05 },
  { key: "dispersion", label: "Dispersão cromática", min: 0, max: 0.12, step: 0.005 },
];

function Panel({
  title,
  children,
  className = "",
}: {
  title: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`ag-lab-panel ${className}`} aria-label={title}>
      <h2>{title}</h2>
      <div className="ag-lab-stage">{children}</div>
    </section>
  );
}

/** ALAN EFFECTS LAB — vitrine e bancada de ajustes do ALAN GLASS ENGINE. */
export default function EffectsLab() {
  const [cfg, setCfg] = useState<LabConfig>(LAB_DEFAULTS);
  const [variant, setVariant] = useState<GlassVariant>("crystal");
  const [btnState, setBtnState] = useState<"idle" | "loading" | "success">("idle");
  const [modal, setModal] = useState(false);
  const [particleRun, setParticleRun] = useState(0);
  const [copied, setCopied] = useState(false);
  const [formed, setFormed] = useState(false);
  const { preference, level, setPreference } = useQuality();
  const logoImg = useRef<HTMLImageElement>(null);

  const vars = useMemo(
    () =>
      ({
        "--ag-intensity": cfg.neon,
        "--ag-speed": Math.max(cfg.speed, 0.05),
        "--ag-glass-alpha": cfg.transparency,
        "--ag-glass-blur": `${cfg.refraction}px`,
        "--ag-reflect": cfg.reflections,
        "--ag-depth": cfg.depth,
        "--ag-neon": cfg.colorB,
        "--ag-electric": cfg.colorA,
      }) as CSSProperties,
    [cfg],
  );
  const set = <K extends keyof LabConfig>(k: K, v: LabConfig[K]) =>
    setCfg((c) => ({ ...c, [k]: v }));
  const json = JSON.stringify(
    { engine: "ALAN GLASS ENGINE", version: 1, quality: preference, glassVariant: variant, ...cfg },
    null,
    2,
  );

  const download = () => {
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "alan-glass-config.json";
    a.click();
    URL.revokeObjectURL(url);
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* sem permissão de área de transferência */
    }
  };
  const demoLoading = () => {
    setBtnState("loading");
    setTimeout(() => setBtnState("success"), 1400);
    setTimeout(() => setBtnState("idle"), 2900);
  };

  return (
    <div className="ag-lab" style={vars}>
      <aside className="ag-lab-controls ag-glass ag-glass--frosted" aria-label="Controles">
        <header>
          <small>ALAN ALVES DEV</small>
          <h1>ALAN EFFECTS LAB</h1>
          <p>Bancada interna do ALAN GLASS ENGINE.</p>
        </header>

        <fieldset>
          <legend>Cores</legend>
          <label className="ag-lab-color">
            Primária{" "}
            <input
              type="color"
              value={cfg.colorA}
              onChange={(e) => set("colorA", e.target.value.toUpperCase())}
            />{" "}
            <code>{cfg.colorA}</code>
          </label>
          <label className="ag-lab-color">
            Neon{" "}
            <input
              type="color"
              value={cfg.colorB}
              onChange={(e) => set("colorB", e.target.value.toUpperCase())}
            />{" "}
            <code>{cfg.colorB}</code>
          </label>
        </fieldset>

        <fieldset>
          <legend>Parâmetros</legend>
          {RANGES.map((r) => (
            <label key={r.key} className="ag-lab-range">
              <span>
                {r.label}
                <output>
                  {Number(cfg[r.key]).toFixed(r.step < 0.01 ? 3 : r.step < 1 ? 2 : 0)}
                  {r.unit ?? ""}
                </output>
              </span>
              <input
                type="range"
                min={r.min}
                max={r.max}
                step={r.step}
                value={cfg[r.key] as number}
                onChange={(e) => set(r.key, Number(e.target.value) as never)}
              />
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Qualidade gráfica (ativa: {QUALITY_LABELS[level]})</legend>
          <div className="ag-lab-seg" role="radiogroup" aria-label="Qualidade gráfica">
            {(["auto", "eco", "standard", "ultra", "cinematic"] as QualityPreference[]).map((q) => (
              <button
                key={q}
                type="button"
                role="radio"
                aria-checked={preference === q}
                onClick={() => setPreference(q)}
              >
                {QUALITY_LABELS[q]}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="ag-lab-actions">
          <button type="button" onClick={() => setCfg(LAB_DEFAULTS)}>
            Restaurar padrão
          </button>
          <button type="button" onClick={download}>
            Exportar JSON
          </button>
          <button type="button" onClick={copy}>
            {copied ? "Copiado ✓" : "Copiar JSON"}
          </button>
        </div>
        <details>
          <summary>Configuração atual</summary>
          <pre>{json}</pre>
        </details>
      </aside>

      <main className="ag-lab-grid">
        <Panel title="FluidBackground (cabeçalho)" className="ag-lab-wide">
          <FluidBackground
            force
            className="ag-lab-fill"
            colorA={cfg.colorA}
            colorB={cfg.colorB}
            intensity={cfg.neon}
            speed={cfg.speed}
            particles={cfg.particles}
            calmLeft={0}
          />
        </Panel>

        <Panel title="Liquid Glass — crystal · frosted · dark">
          <AuroraShader
            force
            className="ag-lab-fill"
            colorA={cfg.colorA}
            colorB={cfg.colorB}
            intensity={cfg.neon}
            speed={cfg.speed}
          />
          <div className="ag-lab-glass-row">
            <div
              className="ag-lab-seg ag-lab-seg--mini"
              role="radiogroup"
              aria-label="Variante do vidro"
            >
              {(["crystal", "frosted", "dark"] as GlassVariant[]).map((v) => (
                <button
                  key={v}
                  type="button"
                  role="radio"
                  aria-checked={variant === v}
                  onClick={() => setVariant(v)}
                >
                  {v}
                </button>
              ))}
            </div>
            <LiquidGlass
              variant={variant}
              refraction
              className={`ag-lab-glass-card ag-lab-glass-card--${variant}`}
              alpha={variant === "crystal" ? undefined : cfg.transparency}
              reflect={cfg.reflections}
              blur={cfg.refraction}
            >
              <strong>
                {variant === "crystal"
                  ? "Crystal Glass"
                  : variant === "frosted"
                    ? "Frosted Glass"
                    : "Dark Liquid Glass"}
              </strong>
              <span>
                {variant === "crystal"
                  ? "Vidro cristalino com refração do fundo."
                  : variant === "frosted"
                    ? "Vidro fosco, ideal para texto."
                    : "Vidro escuro com reflexos azuis."}
              </span>
            </LiquidGlass>
          </div>
        </Panel>

        <Panel title="Liquid Metal Button">
          <div className="ag-lab-center">
            <LiquidMetalButton state={btnState} onClick={demoLoading}>
              Solicitar orçamento
            </LiquidMetalButton>
            <LiquidMetalButton href="#" onClick={(e) => e.preventDefault()} magneticStrength={0.25}>
              Conhecer projetos
            </LiquidMetalButton>
          </div>
        </Panel>

        <Panel title="Holographic Card">
          <HolographicCard maxTilt={8 * cfg.depth} className="ag-lab-holo">
            <img
              src="/assets/neon-radar-portfolio.webp?v=4k-20261102"
              alt="Prévia do projeto Neon Radar"
              width={240}
              height={210}
            />
            <div>
              <small>SISTEMAS</small>
              <strong>Neon Radar MARK</strong>
            </div>
          </HolographicCard>
        </Panel>

        <Panel title="Neon Border · Spotlight · Energy Pulse">
          <div className="ag-lab-center ag-lab-col">
            <NeonBorder className="ag-lab-chip" color={cfg.colorB} speed={cfg.speed}>
              <EnergyPulse size={10} /> Disponível para projetos
            </NeonBorder>
            <SpotlightCard className="ag-lab-spot glass">Passe o cursor aqui</SpotlightCard>
          </div>
        </Panel>

        <Panel title="Crystal 3D (experimental)">
          <Suspense fallback={<div className="ag-lab-center">Carregando cristal…</div>}>
            <CrystalLogo
              force
              colorA={cfg.colorA}
              colorB={cfg.colorB}
              intensity={cfg.neon}
              speed={cfg.speed}
              dispersion={cfg.dispersion}
              className="ag-lab-crystal"
            />
          </Suspense>
        </Panel>

        <Panel title="Particle Logo">
          <div className="ag-lab-particles" key={particleRun}>
            <img
              ref={logoImg}
              src="/assets/alan-alves-letreiro-3d.avif"
              alt=""
              width={1200}
              height={400}
              style={{ opacity: formed ? 1 : 0.06, transition: "opacity .8s" }}
            />
            <ParticleLogo
              src="/assets/alan-alves-letreiro-3d.avif"
              targetRef={logoImg}
              maxParticles={Math.round(5000 * cfg.particles) || 1}
              color={cfg.colorB.slice(1)}
              force
              onFormed={() => setFormed(true)}
            />
          </div>
          <button
            type="button"
            className="ag-lab-replay"
            onClick={() => {
              setFormed(false);
              setParticleRun((n) => n + 1);
            }}
          >
            Repetir
          </button>
        </Panel>

        <Panel title="Cinematic Reveal · Glass Modal">
          <div className="ag-lab-center ag-lab-col">
            <CinematicReveal key={particleRun} as="p" mode="light" className="ag-lab-reveal">
              Não criamos apenas sites. Transformamos ideias em experiências digitais.
            </CinematicReveal>
            <button type="button" className="ag-lab-outline" onClick={() => setModal(true)}>
              Abrir GlassModal
            </button>
          </div>
          <GlassModal
            open={modal}
            onOpenChange={setModal}
            title="Glass Modal"
            description="Foco preso, Esc fecha, leitor de tela anuncia o título."
          >
            <p>Vidro escuro líquido com reflexos azuis.</p>
          </GlassModal>
        </Panel>

        <EffectCatalog />
      </main>
    </div>
  );
}
