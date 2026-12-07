/**
 * ALAN GLASS ENGINE — interações reutilizáveis (DOM puro, sem dependências).
 * Cada função devolve uma limpeza. Todas usam requestAnimationFrame e só
 * escrevem variáveis CSS, para não provocar reflow.
 */

const finePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Reflexo especular que segue o cursor (vars --ag-mx/--ag-my). */
export function bindSpecular(el: HTMLElement): () => void {
  let raf = 0;
  const move = (e: PointerEvent) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ag-mx", `${e.clientX - r.left}px`);
      el.style.setProperty("--ag-my", `${e.clientY - r.top}px`);
    });
  };
  el.addEventListener("pointermove", move, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    el.removeEventListener("pointermove", move);
  };
}

/** Spotlight (vars --ag-sx/--ag-sy). */
export function bindSpotlight(el: HTMLElement): () => void {
  if (!finePointer()) return () => {};
  el.classList.add("ag-spot");
  let raf = 0;
  const move = (e: PointerEvent) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ag-sx", `${e.clientX - r.left}px`);
      el.style.setProperty("--ag-sy", `${e.clientY - r.top}px`);
    });
  };
  const leave = () => {
    el.style.setProperty("--ag-sx", "-999px");
    el.style.setProperty("--ag-sy", "-999px");
  };
  el.addEventListener("pointermove", move, { passive: true });
  el.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(raf);
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    el.classList.remove("ag-spot");
  };
}

export interface TiltOptions {
  /** Inclinação máxima em graus. */
  max?: number;
  /** Adiciona camadas de brilho e scanlines holográficas. */
  glare?: boolean;
}

/**
 * Cartão holográfico: inclinação 3D com o cursor no desktop;
 * no toque, um "press" ilumina o cartão (sem depender de hover).
 */
export function bindTilt(el: HTMLElement, { max = 8, glare = true }: TiltOptions = {}): () => void {
  el.classList.add("ag-holo");
  const layers: HTMLElement[] = [];
  if (glare) {
    for (const cls of ["ag-holo-scan", "ag-holo-glare"]) {
      const s = document.createElement("span");
      s.className = cls;
      s.setAttribute("aria-hidden", "true");
      el.appendChild(s);
      layers.push(s);
    }
  }
  if (getComputedStyle(el).position === "static") el.style.position = "relative";
  const cleanups: Array<() => void> = [];

  if (finePointer() && !reduced()) {
    let raf = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.setAttribute("data-tilting", "true");
        el.style.setProperty("--ag-ry", `${(x - 0.5) * 2 * max}deg`);
        el.style.setProperty("--ag-rx", `${(0.5 - y) * 2 * max}deg`);
        el.style.setProperty("--ag-gx", `${x * 100}%`);
        el.style.setProperty("--ag-gy", `${y * 100}%`);
      });
    };
    const leave = () => {
      cancelAnimationFrame(raf);
      el.setAttribute("data-tilting", "false");
      el.style.setProperty("--ag-rx", "0deg");
      el.style.setProperty("--ag-ry", "0deg");
    };
    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerleave", leave);
    cleanups.push(() => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    });
  } else {
    // Toque: ilumina enquanto o dedo está sobre o cartão; não bloqueia a rolagem.
    const down = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--ag-gx", `${((e.clientX - r.left) / r.width) * 100}%`);
      el.style.setProperty("--ag-gy", `${((e.clientY - r.top) / r.height) * 100}%`);
      el.setAttribute("data-pressed", "true");
    };
    const up = () => {
      window.setTimeout(() => el.setAttribute("data-pressed", "false"), 350);
    };
    el.addEventListener("pointerdown", down, { passive: true });
    el.addEventListener("pointerup", up, { passive: true });
    el.addEventListener("pointercancel", up, { passive: true });
    cleanups.push(() => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    });
  }
  return () => {
    cleanups.forEach((c) => c());
    layers.forEach((l) => l.remove());
    el.classList.remove("ag-holo");
    el.style.removeProperty("--ag-rx");
    el.style.removeProperty("--ag-ry");
  };
}

/** Atração magnética discreta (somente desktop). */
export function bindMagnetic(el: HTMLElement, strength = 0.18, radius = 90): () => void {
  if (!finePointer() || reduced()) return () => {};
  el.classList.add("ag-magnetic");
  let raf = 0;
  const move = (e: PointerEvent) => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + radius && Math.abs(dy) < r.height / 2 + radius;
      const k = near ? strength : 0;
      el.style.setProperty("--ag-tx", `${(dx * k).toFixed(2)}px`);
      el.style.setProperty("--ag-ty", `${(dy * k).toFixed(2)}px`);
      if (near) {
        el.style.setProperty("--ag-mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--ag-my", `${e.clientY - r.top}px`);
      }
    });
  };
  const leave = () => {
    el.style.setProperty("--ag-tx", "0px");
    el.style.setProperty("--ag-ty", "0px");
  };
  window.addEventListener("pointermove", move, { passive: true });
  el.addEventListener("pointerleave", leave);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    el.classList.remove("ag-magnetic");
  };
}

/** Onda de energia no ponto do clique/toque. Não interfere no evento. */
export function bindRipple(el: HTMLElement): () => void {
  const down = (e: PointerEvent) => {
    if (reduced()) return;
    const r = el.getBoundingClientRect();
    const s = document.createElement("span");
    s.className = "ag-ripple";
    s.setAttribute("aria-hidden", "true");
    s.style.left = `${e.clientX - r.left}px`;
    s.style.top = `${e.clientY - r.top}px`;
    el.appendChild(s);
    s.addEventListener("animationend", () => s.remove(), { once: true });
  };
  el.addEventListener("pointerdown", down, { passive: true });
  return () => el.removeEventListener("pointerdown", down);
}

/** Revelação ao rolar. Conteúdo começa visível sem JS; a classe só entra no cliente. */
export function observeReveal(
  elements: Iterable<HTMLElement>,
  { stagger = 70, className = "ag-reveal" } = {},
): () => void {
  const list = Array.from(elements);
  if (!list.length) return () => {};
  const vh = window.innerHeight;
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add("ag-in");
          io.unobserve(e.target);
        }
      }
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
  );
  list.forEach((el, i) => {
    // Nunca esconde o que já está na primeira dobra (evita flash e piora de LCP).
    if (el.getBoundingClientRect().top < vh) return;
    el.classList.add(className);
    el.style.setProperty("--ag-delay", `${(i % 6) * stagger}ms`);
    io.observe(el);
  });
  return () => {
    io.disconnect();
    list.forEach((el) => {
      el.classList.remove(className, "ag-in");
      el.style.removeProperty("--ag-delay");
    });
  };
}
