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

// Regressão do problema de dezembro/2026: o fundo era um vídeo com textos gravados e o
// HTML repetia os mesmos textos por cima. Cada texto do hero deve existir uma única vez.
describe("Hero (TRIBAL)", () => {
  it("renderiza cada texto do hero uma única vez", () => {
    const { container } = render(<HeroSection />);
    const text = container.textContent ?? "";

    expect(text.match(/EU AUTOMATIZO/g)).toHaveLength(1);
    expect(text.match(/Não criamos apenas sites/g)).toHaveLength(1);
    expect(text.match(/Transformamos ideias em experiências digitais/g)).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Alan Alves" })).toBeInTheDocument();
  });

  it("mantém os links e botões do cabeçalho", () => {
    render(<HeroSection />);

    expect(screen.getByRole("link", { name: /EXPLORAR MEUS PROJETOS/ })).toHaveAttribute(
      "href",
      "#projetos",
    );
    expect(screen.getByRole("link", { name: /CRIAR MEU PROJETO/ }).getAttribute("href")).toMatch(
      /^https:\/\/wa\.me\/5551999938323/,
    );
    expect(screen.getByRole("link", { name: "Instagram" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "LinkedIn" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sites" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sistemas" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Automação IA" })).toBeInTheDocument();
  });

  it("usa no palco apenas o recorte do TRIBAL, sem o vídeo com textos gravados", () => {
    const { container } = render(<HeroSection />);
    const videos = Array.from(container.querySelectorAll("video"));

    expect(videos).toHaveLength(1);
    expect(videos[0]?.getAttribute("src")).toBe("/assets/tribal-palco.mp4");
  });
});
