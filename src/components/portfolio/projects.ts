/** Projetos do portfólio. Links e textos são os mesmos do site original. */
export interface Project {
  id: string;
  name: string;
  category: string;
  description?: string;
  tags: string[];
  /** Luz e fundo próprios de cada marca. */
  accent: string;
  deep: string;
  details: { href: string; label?: string };
  preview: { href: string; text: string; label?: string };
  /** Imagem real do projeto. Sem ela, o cartão mostra uma maquete neutra. */
  image?: { src: string; full: string; width: number; height: number; alt: string };
  live?: boolean;
}

export const FILTERS = [
  "Todos",
  "Sites",
  "Landing Pages",
  "Sistemas",
  "Robôs de WhatsApp",
  "Dashboards",
] as const;

export const PROJECTS: Project[] = [
  {
    id: "doce-essencia",
    name: "Doce Essência",
    category: "SITES",
    tags: ["E-commerce", "Animações", "WhatsApp"],
    accent: "#ff3fa4",
    deep: "#4a0b34",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Doce%20Ess%C3%AAncia.",
      label: "Saber mais sobre o projeto Doce Essência pelo WhatsApp",
    },
    preview: {
      href: "https://doce-essencia.alan-alves.com/",
      text: "Prévia",
      label: "Abrir Doce Essência",
    },
  },
  {
    id: "neon-radar",
    name: "Neon Radar MARK",
    category: "SISTEMAS",
    tags: ["Google Maps", "CRM", "IA"],
    accent: "#00d4ff",
    deep: "#052a4d",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan%21%20Quero%20saber%20mais%20sobre%20o%20projeto%20Neon%20Radar%20MARK.",
      label: "Saber mais sobre o projeto Neon Radar MARK pelo WhatsApp",
    },
    preview: {
      href: "https://neon-radar-mark.lovable.app/central/radar",
      text: "Prévia",
      label: "Abrir NEON RADAR MARK",
    },
    image: {
      src: "/assets/neon-radar-card.avif",
      full: "/assets/neon-radar-portfolio.webp?v=4k-20261102",
      width: 900,
      height: 787,
      alt: "Robô futurista com olhos azuis luminosos e o título NEON RADAR",
    },
  },
  {
    id: "alan-barber",
    name: "Alan Barber",
    category: "SITES",
    tags: ["Barbearia", "Agendamentos"],
    accent: "#e2b45a",
    deep: "#33230a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Alan%20Barber.",
    },
    preview: {
      href: "https://alan-barber-gold-portfolio.lovable.app/",
      text: "Prévia",
    },
    image: {
      src: "/assets/alan-barber-card.avif",
      full: "/assets/alan-barber-portfolio.png",
      width: 1000,
      height: 529,
      alt: "Página inicial do site Alan Barber, com fundo escuro e detalhes dourados",
    },
  },
  {
    id: "barbearia-vip",
    name: "Barbearia VIP",
    category: "SITES",
    tags: ["Barbearia", "Agendamentos", "Hostinger"],
    accent: "#ffb03b",
    deep: "#3a1a08",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Barbearia%20VIP.",
      label: "Saber mais sobre a Barbearia VIP pelo WhatsApp",
    },
    preview: {
      href: "https://barbearia-vip.alan-alves.com/",
      text: "Prévia",
      label: "Abrir site da Barbearia VIP",
    },
    image: {
      src: "/assets/barbearia-vip-card.avif",
      full: "/assets/barbearia-vip-portfolio-4k.avif",
      width: 1000,
      height: 562,
      alt: "Prévia da Barbearia VIP, com letreiro dourado, corte de cabelo e poste de barbearia neon vermelho, branco e azul",
    },
    live: true,
  },
  {
    id: "alan-pizzas",
    name: "Alan Pizzas",
    category: "SITES",
    description:
      "Site de pizzaria com cardápio interativo, carrinho e Chef Alan para anotar pedidos.",
    tags: ["Pizzaria", "Cardápio", "Chef Alan"],
    accent: "#ff6a3d",
    deep: "#43120a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan%21%20Quero%20saber%20mais%20sobre%20o%20projeto%20Alan%20Pizzas.",
      label: "Saber mais sobre o projeto Alan Pizzas pelo WhatsApp",
    },
    preview: {
      href: "https://alan-pizzas.alan-alves.com/",
      text: "Prévia",
      label: "Abrir site da Alan Pizzas",
    },
    image: {
      src: "/assets/alan-pizzas-portfolio.avif",
      full: "/assets/alan-pizzas-portfolio-4k.avif",
      width: 900,
      height: 506,
      alt: "Alan Pizzas — banner completo em alta definição, com Chef Alan segurando pizza e o texto Cardápio Interativo",
    },
  },
  {
    id: "alan-acai",
    name: "Alan Alves Açaí",
    category: "SITES",
    tags: ["Açaí", "Design neon"],
    accent: "#c65cff",
    deep: "#2f0b4a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Alan%20Alves%20A%C3%A7a%C3%AD.",
    },
    preview: {
      href: "https://delicia.alan-alves.com/",
      text: "Prévia",
    },
    image: {
      src: "/assets/acai-card.avif",
      full: "/assets/acai-portfolio-4k.avif?v=4k-20261105",
      width: 1000,
      height: 562,
      alt: "Arte atualizada do site Alan Alves Açaí: fundo roxo neon, copo de açaí com frutas e chamada Monte seu Açaí",
    },
  },
  {
    id: "clinica-vitta",
    name: "Clínica Vitta",
    category: "SITES",
    tags: ["Next.js", "Tailwind"],
    accent: "#2ea6ff",
    deep: "#07264a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Cl%C3%ADnica%20Vitta.",
    },
    preview: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20ver%20a%20demonstra%C3%A7%C3%A3o%20do%20projeto%20Cl%C3%ADnica%20Vitta.",
      text: "Demo",
    },
  },
  {
    id: "mentoria-pro",
    name: "Mentoria Pro",
    category: "LANDING PAGES",
    tags: ["React", "Analytics"],
    accent: "#2ea6ff",
    deep: "#07264a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Mentoria%20Pro.",
    },
    preview: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20ver%20a%20demonstra%C3%A7%C3%A3o%20do%20projeto%20Mentoria%20Pro.",
      text: "Demo",
    },
  },
  {
    id: "gestorflow-erp",
    name: "GestorFlow ERP",
    category: "SISTEMAS",
    tags: ["TypeScript", "Node.js"],
    accent: "#2ea6ff",
    deep: "#07264a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20GestorFlow%20ERP.",
    },
    preview: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20ver%20a%20demonstra%C3%A7%C3%A3o%20do%20projeto%20GestorFlow%20ERP.",
      text: "Demo",
    },
  },
  {
    id: "barber-bot-ia",
    name: "Barber Bot IA",
    category: "ROBÔS DE WHATSAPP",
    tags: ["WhatsApp API", "IA"],
    accent: "#2ea6ff",
    deep: "#07264a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Barber%20Bot%20IA.",
    },
    preview: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20ver%20a%20demonstra%C3%A7%C3%A3o%20do%20projeto%20Barber%20Bot%20IA.",
      text: "Demo",
    },
  },
  {
    id: "vendas-360",
    name: "Vendas 360",
    category: "DASHBOARDS",
    tags: ["React", "Charts"],
    accent: "#2ea6ff",
    deep: "#07264a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Vendas%20360.",
    },
    preview: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20ver%20a%20demonstra%C3%A7%C3%A3o%20do%20projeto%20Vendas%20360.",
      text: "Demo",
    },
  },
  {
    id: "studio-bella-agenda",
    name: "Studio Bella Agenda",
    category: "ROBÔS DE WHATSAPP",
    tags: ["IA", "Agenda"],
    accent: "#2ea6ff",
    deep: "#07264a",
    details: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20saber%20mais%20sobre%20o%20projeto%20Studio%20Bella%20Agenda.",
    },
    preview: {
      href: "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Quero%20ver%20a%20demonstra%C3%A7%C3%A3o%20do%20projeto%20Studio%20Bella%20Agenda.",
      text: "Demo",
    },
  },
];
