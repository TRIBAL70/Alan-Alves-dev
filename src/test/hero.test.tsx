import type { AnchorHTMLAttributes, ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { HeroSection } from "@/components/hero/Hero";

// O hero usa o <Link> do TanStack Router; aqui basta um <a> com o mesmo href.
vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to = "/",
    hash,
    children,
    ...rest
  }: AnchorHTMLAttributes<HTMLAnchorElement> & {
    to?: string;
    hash?: string;
    children?: ReactNode;
  }) => (
    <a href={`${to === "/" ? "" : to}${hash ? `#${hash}` : ""}`} {...rest}>
      {children}
    </a>
  ),
}));

beforeAll(() => {
  class Observer {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  Object.defineProperty(window, "IntersectionObserver", { writable: true, value: Observer });
  Object.defineProperty(window, "ResizeObserver", { writable: true, value: Observer });
  Object.defineProperty(HTMLMediaElement.prototype, "play", {
    writable: true,
    value: () => Promise.resolve(),
  });
  Object.defineProperty(HTMLMediaElement.prototype, "pause", { writable: true, value: () => {} });
  Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
    writable: true,
    value: () => null,
  });
});

// Regressão do problema de dezembro/2026: o vídeo do cabeçalho já traz os textos e os
// botões gravados; nada pode ser repetido por cima dele em HTML visível.
describe("Hero (vídeo original)", () => {
  it("não desenha textos nem botões visíveis por cima do vídeo", () => {
    const { container } = render(<HeroSection />);
    const visibleText = Array.from(container.querySelectorAll("*"))
      .filter((el) => !el.closest(".sr-only"))
      .flatMap((el) => Array.from(el.childNodes))
      .filter((n) => n.nodeType === Node.TEXT_NODE)
      .map((n) => n.textContent?.trim())
      .filter(Boolean);

    expect(visibleText).toEqual([]);
    expect(container.querySelectorAll("img")).toHaveLength(0);
  });

  it("mantém título e texto para leitores de tela", () => {
    render(<HeroSection />);

    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Alan Alves" })).toBeInTheDocument();
    expect(screen.getByText(/robôs de WhatsApp que vendem 24 horas por dia/)).toBeInTheDocument();
  });

  it("deixa clicáveis os botões gravados no vídeo", () => {
    render(<HeroSection />);

    expect(screen.getByRole("link", { name: /Criar meu projeto/ }).getAttribute("href")).toMatch(
      /^https:\/\/wa\.me\/5551999938323/,
    );
    expect(screen.getByRole("link", { name: "Explorar meus projetos" })).toHaveAttribute(
      "href",
      "#projetos",
    );
    expect(screen.getByRole("button", { name: /vídeo/ })).toBeInTheDocument();
  });

  it("usa o vídeo do cabeçalho enviado", () => {
    const { container } = render(<HeroSection />);
    const videos = Array.from(container.querySelectorAll("video"));

    expect(videos).toHaveLength(1);
    expect(videos[0]?.getAttribute("src")).toBe("/assets/cabecalho-tribal.mp4");
  });
});
