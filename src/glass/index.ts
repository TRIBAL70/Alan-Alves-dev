/**
 * ALAN GLASS ENGINE — biblioteca interna de efeitos visuais.
 * Componentes tipados, configuráveis (cor, intensidade, velocidade,
 * transparência, reflexos, profundidade e qualidade) e sem dependências externas.
 */
export { GlassEngine } from "./GlassEngine";
export { useGlassSite } from "./useGlassSite";
export * from "./quality";
export * from "./interactions";
export {
  LiquidGlass,
  RefractiveGlass,
  FrostedGlass,
  DarkLiquidGlass,
  MetallicGlass,
  HolographicPanel,
  type GlassVariant,
} from "./components/LiquidGlass";
export { LiquidMetalButton } from "./components/LiquidMetalButton";
export {
  PremiumButton,
  MagneticLiquidButton,
  NeonGlassButton,
  ElectricBorderButton,
  MetallicCTA,
  WhatsAppButton,
  type PremiumVariant,
} from "./components/PremiumButton";
export { AdaptiveEffects } from "./components/AdaptiveEffects";
export { NeonGlassIcon, NeonGlassIconButton } from "@/components/icons/NeonGlassIcon";
export { ParticleField } from "@/components/effects/ParticleField";
export { InfiniteEnergyFlow } from "@/components/motion/InfiniteEnergyFlow";
export { ScrollProgress } from "@/components/motion/ScrollProgress";
export { quantumTransition } from "@/components/motion/quantum-transition";
export {
  HolographicCard,
  NeonBorder,
  SpotlightCard,
  EnergyPulse,
  CinematicReveal,
  MagneticButton,
} from "./components/Primitives";
export { ParticleLogo } from "./components/ParticleLogo";
export { FluidBackground, AuroraShader } from "./components/Backgrounds";
export { ShaderCanvas } from "./components/ShaderCanvas";
export { GlassModal } from "./components/GlassModal";
export { QualitySwitcher } from "./components/QualitySwitcher";
export { GlassDefs } from "./components/GlassDefs";
/** Alias: a navegação de vidro é o NeonNav do site. */
export { NeonNav as GlassNavbar } from "@/components/hero/NeonNav";
// CrystalLogo é carregado sob demanda: lazy(() => import("@/glass/components/CrystalLogo"))
