import {
  AppWindow,
  Bot,
  ClipboardList,
  CodeXml,
  Compass,
  Cpu,
  Database,
  Download,
  FolderKanban,
  Github,
  House,
  Instagram,
  Layers,
  LayoutTemplate,
  Linkedin,
  Mail,
  Menu,
  MessageSquareQuote,
  Monitor,
  Palette,
  PenTool,
  Rocket,
  Route,
  Settings,
  ShieldCheck,
  Smartphone,
  UserRound,
  Workflow,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";

export type GlyphProps = SVGProps<SVGSVGElement>;

/** Balão com telefone: glifo próprio, no mesmo traço da família Lucide. */
export function WhatsAppGlyph(props: GlyphProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M3 21l1.6-4.7A9 9 0 1 1 8 19.5Z" />
      <path d="M8.7 8.2c-.3 3.6 3.500 7.300 7.100 7.100l.6-1.700-2.200-1.100-1 1c-1.200-.5-2.200-1.500-2.700-2.700l1-1-1.100-2.200Z" />
    </svg>
  );
}

export type NeonTone = "cyan" | "blue" | "ice" | "green" | "amber" | "magenta";

/** Catálogo Alan Neon Glass Icons: glifo + tom de luz padrão. */
export const ICONS = {
  inicio: { Glyph: House, tone: "cyan" },
  sobre: { Glyph: UserRound, tone: "ice" },
  servicos: { Glyph: Layers, tone: "blue" },
  projetos: { Glyph: FolderKanban, tone: "cyan" },
  processo: { Glyph: Route, tone: "blue" },
  depoimentos: { Glyph: MessageSquareQuote, tone: "ice" },
  sites: { Glyph: Monitor, tone: "cyan" },
  landing: { Glyph: LayoutTemplate, tone: "ice" },
  saas: { Glyph: AppWindow, tone: "blue" },
  ia: { Glyph: Cpu, tone: "cyan" },
  robo: { Glyph: Bot, tone: "cyan" },
  apps: { Glyph: Smartphone, tone: "ice" },
  crm: { Glyph: Database, tone: "blue" },
  automacoes: { Glyph: Workflow, tone: "cyan" },
  design: { Glyph: Palette, tone: "ice" },
  whatsapp: { Glyph: WhatsAppGlyph, tone: "green" },
  download: { Glyph: Download, tone: "blue" },
  instagram: { Glyph: Instagram, tone: "magenta" },
  linkedin: { Glyph: Linkedin, tone: "blue" },
  github: { Glyph: Github, tone: "ice" },
  contato: { Glyph: Mail, tone: "cyan" },
  configuracoes: { Glyph: Settings, tone: "ice" },
  menu: { Glyph: Menu, tone: "cyan" },
  descoberta: { Glyph: Compass, tone: "cyan" },
  planejamento: { Glyph: ClipboardList, tone: "ice" },
  criacao: { Glyph: PenTool, tone: "cyan" },
  desenvolvimento: { Glyph: CodeXml, tone: "blue" },
  testes: { Glyph: ShieldCheck, tone: "ice" },
  entrega: { Glyph: Rocket, tone: "cyan" },
} satisfies Record<string, { Glyph: ComponentType<GlyphProps>; tone: NeonTone }>;

export type NeonIconName = keyof typeof ICONS;
