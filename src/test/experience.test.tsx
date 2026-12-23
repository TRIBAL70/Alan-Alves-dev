import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ICONS } from "@/components/icons/glyphs";
import { NeonGlassIcon, NeonGlassIconButton } from "@/components/icons/NeonGlassIcon";
import {
  lengthAtY,
  pointAt,
  roundedPath,
  samplePath,
  simplify,
} from "@/components/motion/flow-path";
import { PortfolioExperience } from "@/components/portfolio/PortfolioExperience";
import { PROJECTS } from "@/components/portfolio/projects";
import { ProcessFlow } from "@/components/sections/ProcessFlow";
import { Testimonials } from "@/components/sections/Testimonials";
import { PremiumButton } from "@/glass/components/PremiumButton";

/** Endereços que já estavam publicados antes desta versão. */
const LIVE_SITES = {
  "Doce Essência": "https://doce-essencia.alan-alves.com/",
  "Neon Radar MARK": "https://neon-radar-mark.lovable.app/central/radar",
  "Alan Barber": "https://alan-barber-gold-portfolio.lovable.app/",
  "Barbearia VIP": "https://barbearia-vip.alan-alves.com/",
  "Alan Pizzas": "https://alan-pizzas.alan-alves.com/",
  "Alan Alves Açaí": "https://delicia.alan-alves.com/",
};

describe("Portfólio", () => {
  it("mantém os 12 projetos e os links publicados", () => {
    render(<PortfolioExperience />);
    expect(PROJECTS).toHaveLength(12);
    for (const [name, href] of Object.entries(LIVE_SITES)) {
      const card = screen.getByRole("heading", { name }).closest("article")!;
      const links = within(card).getAllByRole("link");
      expect(links.some((a) => a.getAttribute("href") === href)).toBe(true);
    }
    for (const p of PROJECTS)
      expect(p.details.href).toMatch(/^https:\/\/wa\.me\/5551999938323\?text=/);
  });

  it("filtra por categoria e volta a mostrar todos", () => {
    render(<PortfolioExperience />);
    fireEvent.click(screen.getByRole("button", { name: "Sistemas" }));
    expect(screen.getAllByRole("article").map((a) => a.dataset["project"])).toEqual([
      "neon-radar",
      "gestorflow-erp",
    ]);
    expect(screen.getByRole("button", { name: "Sistemas" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.click(screen.getByRole("button", { name: "Todos" }));
    expect(screen.getAllByRole("article")).toHaveLength(12);
  });

  it("amplia a imagem do projeto e fecha com Esc", () => {
    render(<PortfolioExperience />);
    fireEvent.click(screen.getByRole("button", { name: /Ampliar imagem do projeto Alan Barber/ }));
    const dialog = screen.getByRole("dialog", { name: "Alan Barber" });
    expect(within(dialog).getByRole("img")).toBeInTheDocument();
    fireEvent.keyDown(dialog, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});

describe("Seções", () => {
  it("mostra as seis etapas do processo em ordem", () => {
    render(<ProcessFlow />);
    expect(screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent)).toEqual([
      "Descoberta",
      "Planejamento",
      "Design",
      "Desenvolvimento",
      "Testes",
      "Entrega",
    ]);
  });

  it("os botões dos depoimentos trocam o depoimento atual", () => {
    const { container } = render(<Testimonials />);
    const current = () =>
      container.querySelector('[data-current="true"] figcaption strong')?.textContent;
    expect(current()).toBe("Mariana Costa");
    fireEvent.click(screen.getByRole("button", { name: "Próximo depoimento" }));
    expect(current()).toBe("Rafael Souza");
    fireEvent.click(screen.getByRole("button", { name: "Depoimento anterior" }));
    expect(current()).toBe("Mariana Costa");
  });
});

describe("Ícones e botões", () => {
  it("cobre os 18 ícones pedidos e distingue decorativo de funcional", () => {
    for (const name of [
      "inicio",
      "sobre",
      "servicos",
      "projetos",
      "sites",
      "saas",
      "ia",
      "apps",
      "crm",
      "automacoes",
      "whatsapp",
      "download",
      "instagram",
      "linkedin",
      "github",
      "contato",
      "configuracoes",
      "menu",
    ])
      expect(ICONS).toHaveProperty(name);
    const { container } = render(<NeonGlassIcon name="ia" />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    const onClick = vi.fn();
    render(<NeonGlassIconButton name="download" label="Baixar" onClick={onClick} />);
    fireEvent.click(screen.getByRole("button", { name: "Baixar" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("bloqueia o clique durante o carregamento", () => {
    const onClick = vi.fn();
    render(
      <PremiumButton loading onClick={onClick}>
        Enviar
      </PremiumButton>,
    );
    const button = screen.getByRole("button", { name: "Enviar" });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute("aria-busy", "true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("Infinite Energy Flow", () => {
  it("arredonda cantos e descarta pontos colineares", () => {
    const pts = simplify([
      { x: 0, y: 0 },
      { x: 0, y: 50 },
      { x: 0, y: 100 },
      { x: 80, y: 100 },
    ]);
    expect(pts).toHaveLength(3);
    expect(roundedPath(pts, 10)).toBe("M0.0 0.0L0.0 90.0Q0.0 100.0 10.0 100.0L80.0 100.0");
  });

  it("mede e localiza pontos no caminho sem consultar o navegador", () => {
    const samples = samplePath(
      [
        { x: 0, y: 0 },
        { x: 0, y: 100 },
        { x: 80, y: 100 },
      ],
      10,
    );
    const total = samples[samples.length - 1]!.len;
    // 90 + 70 px de retas, mais a curva (entre a corda, 14,1, e o canto reto, 20).
    expect(total).toBeGreaterThan(174.1);
    expect(total).toBeLessThan(180);
    expect(pointAt(samples, 0)).toEqual({ x: 0, y: 0 });
    expect(pointAt(samples, 45).y).toBeCloseTo(45);
    expect(pointAt(samples, total)).toEqual({ x: 80, y: 100 });
  });

  it("converte a altura da tela em comprimento percorrido nos dois sentidos", () => {
    const samples = [0, 10, 20, 30].map((len) => ({ len, y: len * 2 }));
    expect(lengthAtY(samples, -5)).toBe(0);
    expect(lengthAtY(samples, 41)).toBe(20);
    expect(lengthAtY(samples, 19)).toBe(0);
    expect(lengthAtY(samples, 999)).toBe(30);
  });
});
