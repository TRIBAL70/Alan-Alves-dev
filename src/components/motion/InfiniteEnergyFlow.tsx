import { useEffect, useRef } from "react";
import { useQuality } from "@/glass/quality";
import {
  lengthAtY,
  pointAt,
  roundedPath,
  samplePath,
  simplify,
  type Point,
  type Sample,
} from "./flow-path";
import "./energy-flow.css";

/** Lado da página por onde a corrente desce em cada seção. */
const ROUTE: Array<{ id: string; side: "left" | "right" }> = [
  { id: "sobre", side: "right" },
  { id: "servicos", side: "left" },
  { id: "robo", side: "right" },
  { id: "tecnologias", side: "left" },
  { id: "projetos", side: "right" },
  { id: "processo", side: "left" },
  { id: "depoimentos", side: "right" },
  { id: "contato", side: "left" },
];
/** Elementos que acendem quando a corrente passa por eles. */
const TARGETS =
  "#sobre .glass, #servicos .grid > .glass, #robo .glass, #tecnologias .group, #projetos .pj-stage, #processo .pf-step, #depoimentos figure, #contato form";

/** Caixa de layout relativa ao main. Ignora transforms, que mudam durante as revelações. */
function boxOf(el: HTMLElement, main: HTMLElement) {
  let x = 0;
  let y = 0;
  let node: HTMLElement | null = el;
  while (node && node !== main) {
    x += node.offsetLeft;
    y += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/**
 * INFINITE ENERGY FLOW — nasce na plataforma do Digital Portal e acompanha a rolagem,
 * para baixo e para cima, até o contato. O caminho é calculado sobre o layout real:
 * corre pelas margens e muda de lado nas divisas entre seções, sem cruzar conteúdo.
 */
export function InfiniteEnergyFlow() {
  const wrap = useRef<HTMLDivElement>(null);
  const { level, reducedMotion } = useQuality();
  const still = reducedMotion || level === "eco";

  useEffect(() => {
    const box = wrap.current;
    const main = box?.closest("main");
    if (!box || !main) return;
    const svg = box.querySelector("svg")!;
    const [rail, halo, core] = Array.from(svg.querySelectorAll("path")) as SVGPathElement[];
    const nodes = svg.querySelector("g")!;
    const head = box.querySelector<HTMLElement>(".ief-head")!;
    if (!rail || !halo || !core) return;

    let samples: Sample[] = [];
    /** Igual a `samples`, com altura que nunca diminui, para a busca por altura. */
    let heights: Sample[] = [];
    let built = "";
    let total = 0;
    let current = 0;
    let raf = 0;
    let lit: Array<{ el: Element; len: number; on: boolean }> = [];

    const build = () => {
      const top = (el: HTMLElement) => boxOf(el, main).y;
      const width = main.clientWidth;
      const height = main.scrollHeight;
      const hero = document.getElementById("inicio");
      const sections = ROUTE.map((r) => ({ ...r, el: document.getElementById(r.id) })).filter(
        (r): r is typeof r & { el: HTMLElement } => !!r.el,
      );
      if (!hero || !sections.length) return;
      // Margem livre fora do contêiner de 1280px; em telas menores, rente à borda.
      const gutter = Math.max(7, Math.min(46, (width - 1280) / 2 - 14));
      const sideX = { left: gutter, right: width - gutter };
      const desktop = width >= 1024;
      const points: Point[] = [{ x: width * (desktop ? 0.7416 : 0.5), y: top(sections[0]!.el) }];
      let x = points[0]!.x;
      for (const { id, side, el } of sections) {
        const y = top(el) + (id === "sobre" ? 34 : 0);
        points.push({ x, y }, { x: sideX[side], y });
        x = sideX[side];
        if (id === "processo") {
          const steps = Array.from(el.querySelectorAll<HTMLElement>(".pf-step .ngi"), (icon) => {
            const r = boxOf(icon, main);
            return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
          });
          const first = steps[0];
          const last = steps[steps.length - 1];
          if (first && last) {
            points.push({ x, y: first.y });
            const row = Math.abs(first.y - last.y) < 4;
            if (row) x = sideX.right;
            else {
              // No celular a linha desce pelos ícones e volta para a margem.
              points.push(first, last);
              const exit = top(el) + el.offsetHeight - 34;
              points.push({ x: last.x, y: exit });
              x = last.x;
              continue;
            }
            points.push({ x, y: first.y });
          }
        }
        if (id === "contato") {
          const form = el.querySelector("form");
          if (form) {
            const r = boxOf(form, main);
            const y2 = r.y + Math.min(90, r.h / 3);
            points.push({ x, y: y2 }, { x: r.x, y: y2 });
          }
        }
      }
      const route = simplify(points);
      const radius = desktop ? 26 : 12;
      const d = roundedPath(route, radius);
      if (d === built) return;
      built = d;
      svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
      svg.setAttribute("width", String(width));
      svg.setAttribute("height", String(height));
      samples = samplePath(route, radius);
      total = samples[samples.length - 1]!.len;
      let peak = 0;
      heights = samples.map((p) => ({ ...p, y: (peak = Math.max(peak, p.y)) }));
      for (const p of [rail, halo, core]) {
        p.setAttribute("d", d);
        p.setAttribute("pathLength", String(total));
      }

      lit.forEach((t) => t.el.classList.remove("is-energized"));
      lit = Array.from(main.querySelectorAll<HTMLElement>(TARGETS), (el) => {
        const r = boxOf(el, main);
        const y = r.y + Math.min(r.h * 0.4, 120);
        const cx = r.x + 28;
        let len = lengthAtY(heights, y);
        if (el.matches(".pf-step")) {
          const row = samples.filter((s) => Math.abs(s.y - (r.y + 28)) < 24);
          const hit = row.find((s) => Math.abs(s.x - cx) < 16);
          if (hit) len = hit.len;
        }
        return { el, len, on: false };
      });
      nodes.replaceChildren(
        ...points
          .filter((p, i) => i > 0 && i < points.length - 1 && p.x === points[i + 1]!.x)
          .map((p) => {
            const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            c.setAttribute("cx", String(p.x));
            c.setAttribute("cy", String(p.y + 40));
            c.setAttribute("r", desktop ? "3.5" : "2.5");
            return c;
          }),
      );
      current = still ? total : Math.min(current, total);
      paint();
      queue();
    };

    const target = () => {
      if (still) return total;
      const doc = document.documentElement;
      const atEnd = window.innerHeight + window.scrollY >= doc.scrollHeight - 8;
      const line = window.innerHeight * 0.62 - main.getBoundingClientRect().top;
      return atEnd ? total : lengthAtY(heights, line);
    };
    const paint = () => {
      for (const p of [halo, core]) {
        p.style.strokeDasharray = `${total} ${total}`;
        p.style.strokeDashoffset = String(total - current);
      }
      const p = pointAt(samples, current);
      head.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
      head.style.opacity = still || current < 4 ? "0" : "1";
      for (const t of lit) {
        const on = current >= t.len;
        if (on !== t.on) {
          t.on = on;
          t.el.classList.toggle("is-energized", on);
        }
      }
    };
    const step = () => {
      raf = 0;
      const goal = target();
      const gap = goal - current;
      current = Math.abs(gap) < 1 ? goal : current + gap * 0.14;
      paint();
      if (current !== goal) raf = requestAnimationFrame(step);
    };
    const queue = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(step);
    };

    let timer = 0;
    const rebuild = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(build, 120);
    };
    // Decorativo: espera a primeira pintura e um momento livre.
    const idle = window.requestIdleCallback
      ? window.requestIdleCallback(build, { timeout: 1500 })
      : window.setTimeout(build, 200);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(rebuild) : null;
    ro?.observe(main);
    if (!still) window.addEventListener("scroll", queue, { passive: true });
    document.addEventListener("visibilitychange", queue);
    return () => {
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("scroll", queue);
      document.removeEventListener("visibilitychange", queue);
      lit.forEach((t) => t.el.classList.remove("is-energized"));
    };
  }, [still]);

  return (
    <div ref={wrap} className="ief" aria-hidden="true">
      <svg fill="none">
        <path className="ief-rail" />
        <path className="ief-halo" />
        <path className="ief-core" />
        <g className="ief-nodes" />
      </svg>
      <span className="ief-head" />
    </div>
  );
}
