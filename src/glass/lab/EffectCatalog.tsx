import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ParticleField } from "@/components/effects/ParticleField";
import { PortalCanvas } from "@/components/effects/PortalCanvas";
import { ICONS, type NeonIconName } from "@/components/icons/glyphs";
import { NeonGlassIcon, NeonGlassIconButton } from "@/components/icons/NeonGlassIcon";
import { quantumTransition } from "@/components/motion/quantum-transition";
import { HolographicPanel, MetallicGlass } from "../components/LiquidGlass";
import {
  ElectricBorderButton,
  MagneticLiquidButton,
  MetallicCTA,
  NeonGlassButton,
  WhatsAppButton,
} from "../components/PremiumButton";
import { useQuality } from "../quality";

interface Effect {
  name: string;
  description: string;
  params: string;
  mobile: string;
  usage: string;
  wide?: boolean;
  /** Mostra o controle só quando a demonstração responde a ele. */
  adjustable?: boolean;
  Demo: (props: { intensity: number }) => ReactNode;
}

function IconsDemo({ intensity }: { intensity: number }) {
  return (
    <div className="ag-cat-icons">
      {(Object.keys(ICONS) as NeonIconName[]).map((name) => (
        <NeonGlassIconButton key={name} name={name} label={name} size={52} intensity={intensity} />
      ))}
    </div>
  );
}

function ButtonsDemo() {
  const [loading, setLoading] = useState(false);
  const wait = () => {
    setLoading(true);
    window.setTimeout(() => setLoading(false), 1500);
  };
  return (
    <div className="ag-cat-row">
      <MagneticLiquidButton>Magnetic Liquid</MagneticLiquidButton>
      <NeonGlassButton>Neon Glass</NeonGlassButton>
      <ElectricBorderButton>Electric Border</ElectricBorderButton>
      <MetallicCTA>Metallic CTA</MetallicCTA>
      <WhatsAppButton>WhatsApp</WhatsAppButton>
      <NeonGlassButton loading={loading} onClick={wait}>
        {loading ? "Carregando" : "Ver carregamento"}
      </NeonGlassButton>
      <MagneticLiquidButton disabled>Desabilitado</MagneticLiquidButton>
    </div>
  );
}

function PortalDemo({ intensity }: { intensity: number }) {
  const pointer = useRef({ x: 0, y: 0 });
  const { profile } = useQuality();
  return (
    <div className="ag-cat-portal">
      <img src="/assets/alan-digital-portal.avif" alt="" width={1672} height={941} />
      <PortalCanvas
        active={intensity > 0}
        density={intensity}
        maxDpr={profile.maxDpr}
        fps={60}
        pointer={pointer}
      />
    </div>
  );
}

function GlassDemo({ intensity }: { intensity: number }) {
  return (
    <div className="ag-cat-row">
      <MetallicGlass reflect={intensity * 0.55} className="ag-cat-glass">
        Metallic Glass
      </MetallicGlass>
      <HolographicPanel reflect={intensity * 0.55} className="ag-cat-glass">
        Holographic Panel
      </HolographicPanel>
    </div>
  );
}

function EnergizeDemo() {
  const [on, setOn] = useState(false);
  return (
    <div className="ag-cat-row">
      <span className={on ? "is-energized" : ""}>
        <NeonGlassIcon name="desenvolvimento" size={64} />
      </span>
      <NeonGlassButton onClick={() => setOn((v) => !v)}>
        {on ? "Desligar energia" : "Energizar"}
      </NeonGlassButton>
    </div>
  );
}

function TransitionDemo() {
  const [step, setStep] = useState(0);
  return (
    <div className="ag-cat-row">
      <span
        key={step}
        className="ag-cat-glass"
        style={
          {
            viewTransitionName: `lab-${step}`,
            viewTransitionClass: "pj-card",
            background: step % 2 ? "#0465cf" : "#071d35",
          } as CSSProperties
        }
      >
        Estado {step % 2 ? "B" : "A"}
      </span>
      <NeonGlassButton onClick={() => quantumTransition(() => setStep((s) => s + 1))}>
        Trocar
      </NeonGlassButton>
    </div>
  );
}

const EFFECTS: Effect[] = [
  {
    name: "Alan Neon Glass Icons",
    description: "Bloco de vidro com luz própria, reflexo interno e projeção inferior.",
    params: "name, size, tone, intensity, active, label",
    mobile: "Sim. Área de toque mínima de 44 px no NeonGlassIconButton.",
    usage: '<NeonGlassIcon name="projetos" size={48} />',
    wide: true,
    adjustable: true,
    Demo: IconsDemo,
  },
  {
    name: "Botões premium",
    description: "Cinco acabamentos com hover, foco, pressionado, carregamento e desabilitado.",
    params: "variant, size, icon, loading, magnetic, href",
    mobile: "Sim. O ímã só age com mouse.",
    usage: '<WhatsAppButton href="https://wa.me/…">Falar agora</WhatsAppButton>',
    wide: true,
    Demo: ButtonsDemo,
  },
  {
    name: "Quantum Core (PortalCanvas)",
    description: "Feixe, anéis, partículas, planeta, scanner e descargas sobre a arte do portal.",
    params: "active, density, maxDpr, fps, pointer",
    mobile: "Sim, com 45% das partículas e 30 quadros por segundo.",
    usage: "<PortalCanvas active density={0.8} maxDpr={1.5} fps={60} pointer={ref} />",
    wide: true,
    adjustable: true,
    Demo: PortalDemo,
  },
  {
    name: "Particle Field",
    description: "Poeira digital com ligações entre pontos próximos.",
    params: "count, intensity, speed, rgb",
    mobile: "Sim. O nível gráfico reduz o total; Eco desliga.",
    usage: "<ParticleField count={46} intensity={1} />",
    adjustable: true,
    Demo: ({ intensity }) => <ParticleField intensity={intensity} />,
  },
  {
    name: "Metallic e Holographic Glass",
    description: "Dois novos materiais do Alan Glass Engine.",
    params: "reflect, blur, alpha, refraction, interactive",
    mobile: "Sim. Eco troca o desfoque por fundo sólido.",
    usage: "<HolographicPanel>…</HolographicPanel>",
    adjustable: true,
    Demo: GlassDemo,
  },
  {
    name: "Energização",
    description: "Estado que a Infinite Energy Flow aplica ao passar por um elemento.",
    params: "classe is-energized no elemento ou no pai",
    mobile: "Sim.",
    usage: '<li className="is-energized"><NeonGlassIcon … /></li>',
    Demo: EnergizeDemo,
  },
  {
    name: "Quantum Transition",
    description: "Revelação por faixas de leitura usando View Transitions.",
    params: "update: () => void",
    mobile: "Sim. Sem suporte, a troca é imediata.",
    usage: "quantumTransition(() => setFilter(next))",
    Demo: TransitionDemo,
  },
];

function EffectPanel({ effect }: { effect: Effect }) {
  const [intensity, setIntensity] = useState(1);
  const { Demo } = effect;
  return (
    <section
      className={`ag-lab-panel ${effect.wide ? "ag-lab-wide" : ""}`}
      aria-label={effect.name}
    >
      <h2>{effect.name}</h2>
      <div className="ag-lab-stage ag-cat-stage">
        <Demo intensity={intensity} />
      </div>
      <div className="ag-cat-doc">
        <p>{effect.description}</p>
        {effect.adjustable && (
          <label>
            Intensidade <output>{intensity.toFixed(2)}</output>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
            />
          </label>
        )}
        <dl>
          <dt>Parâmetros</dt>
          <dd>{effect.params}</dd>
          <dt>Celular</dt>
          <dd>{effect.mobile}</dd>
        </dl>
        <pre>{effect.usage}</pre>
      </div>
    </section>
  );
}

/** Biblioteca visual da ALAN ALVES DEV: demonstração, parâmetros e uso de cada efeito novo. */
export function EffectCatalog() {
  return EFFECTS.map((effect) => <EffectPanel key={effect.name} effect={effect} />);
}
