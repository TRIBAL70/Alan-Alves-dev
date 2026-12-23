import { useEffect, useRef } from "react";
import "./scroll-progress.css";

/**
 * Barra de progresso de leitura. Onde há suporte, roda só em CSS (scroll-driven
 * animations); nos demais navegadores, um ouvinte de rolagem faz o mesmo.
 */
export function ScrollProgress({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.CSS?.supports?.("animation-timeline: scroll()")) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      el.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
    };
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
  return (
    <span className={`sp-track ${className}`.trim()} aria-hidden="true">
      <span ref={ref} className="sp-bar" />
    </span>
  );
}
