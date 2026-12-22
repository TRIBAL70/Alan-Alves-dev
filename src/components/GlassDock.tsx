import { useEffect, useRef, useState, type ReactNode } from "react";

// Shared style-3 glass dock. The same animated x controls both the actual cutout and sphere.
export function GlassDock({ active, icon, children, label = "Navegação rápida" }: {
  active: number; icon: ReactNode; children: ReactNode; label?: string;
}) {
  const root = useRef<HTMLElement>(null);
  const current = useRef<number | null>(null);
  const frame = useRef(0);
  const [shape, setShape] = useState({ width: 0, x: 0 });
  useEffect(() => {
    const nav = root.current;
    if (!nav) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const measure = (animate: boolean) => {
      cancelAnimationFrame(frame.current);
      const width = nav.clientWidth;
      const item = nav.querySelectorAll<HTMLElement>("[data-dock-item]")[active];
      if (!width || !item) return;
      const rect = item.getBoundingClientRect();
      const target = rect.left + rect.width / 2 - nav.getBoundingClientRect().left;
      const from = current.current ?? target;
      const draw = (x: number) => { current.current = x; setShape({ width, x }); };
      if (!animate || reduced.matches || Math.abs(target - from) < 1) { draw(target); return; }
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 280);
        // Small, bounded overshoot; retargeting starts from the currently drawn position.
        const ease = 1 - Math.pow(1 - t, 3);
        const overshoot = Math.sin(Math.PI * Math.max(0, (t - .72) / .28)) * Math.min(3, Math.abs(target-from)*.02);
        draw(t === 1 ? target : from + (target - from) * ease + Math.sign(target-from)*overshoot);
        if (t < 1) frame.current = requestAnimationFrame(tick);
      };
      frame.current = requestAnimationFrame(tick);
    };
    measure(true);
    let lastWidth = nav.clientWidth;
    const resize = new ResizeObserver(() => {
      if (nav.clientWidth !== lastWidth) { lastWidth = nav.clientWidth; measure(false); }
    });
    resize.observe(nav);
    const motion = () => measure(false);
    reduced.addEventListener("change", motion);
    return () => { resize.disconnect(); reduced.removeEventListener("change", motion); cancelAnimationFrame(frame.current); };
  }, [active]);

  const w = shape.width, x = Math.max(0, Math.min(w, shape.x));
  const l = Math.max(2, x - 46), r = Math.min(w - 2, x + 46);
  const lr = Math.min(25, l - 1), rr = Math.min(25, w - r - 1);
  const path = w ? `M ${lr} 1 H ${l} C ${l + (x-l)*.56} 1 ${x-24} 28 ${x} 28 C ${x+24} 28 ${r-(r-x)*.56} 1 ${r} 1 H ${w-rr} Q ${w-1} 1 ${w-1} ${Math.max(2,rr)} V 34 Q ${w-1} 63 ${w-30} 63 H 30 Q 1 63 1 34 V ${Math.max(2,lr)} Q 1 1 ${lr} 1 Z` : "";
  return (
    <nav ref={root} className="aa-glass-dock" aria-label={label} data-ready={w > 0 ? "yes" : "no"}>
      <style>{`
        .aa-glass-dock{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(16px + env(safe-area-inset-bottom,0px));width:min(calc(100% - 32px),440px);height:64px;z-index:35;display:flex;align-items:stretch;isolation:isolate;color:#f4fbff;font-family:inherit;box-sizing:border-box}
        .aa-dock-glass{position:absolute;inset:0;pointer-events:none;background:rgba(8,24,34,.89);border-radius:30px;z-index:-1}
        @supports (backdrop-filter:blur(20px)){.aa-dock-glass{background:linear-gradient(150deg,rgba(35,60,73,.70),rgba(7,19,27,.66));backdrop-filter:blur(20px) saturate(130%);-webkit-backdrop-filter:blur(20px) saturate(130%)}}
        .aa-dock-outline{position:absolute;inset:0;pointer-events:none;overflow:visible;z-index:-1;filter:drop-shadow(0 8px 14px rgba(0,0,0,.40))}
        .aa-glass-dock [data-dock-item]{flex:1 1 0;min-width:44px;min-height:44px;height:56px;display:flex;align-items:center;justify-content:center;position:relative;background:transparent;border:0;color:inherit;text-decoration:none;cursor:pointer;padding:0;outline-offset:-4px;border-radius:18px;touch-action:manipulation}
        .aa-glass-dock [data-dock-item]:hover{color:#78f5de}.aa-glass-dock [data-dock-item]:focus-visible{outline:2px solid #78f5de}
        .aa-glass-dock [data-dock-item] svg,.aa-glass-dock [data-dock-item] img{width:21px;height:21px;transition:opacity .13s,transform .13s;stroke-width:1.8}
        .aa-glass-dock[data-ready=yes] [data-dock-active=true] svg,.aa-glass-dock[data-ready=yes] [data-dock-active=true] img{opacity:0;transform:scale(.65)}
        .aa-dock-sphere{position:absolute;top:2px;width:41px;height:41px;transform:translate(-50%,-50%);border-radius:50%;display:grid;place-items:center;color:white;background:radial-gradient(ellipse at 30% 10%,#8bdcdd 0%,#266f79 33%,#0c3545 75%);border:1px solid #b5f5f7aa;box-shadow:inset 0 1px 3px #ffffff70,0 5px 15px #0008;pointer-events:none}
        .aa-dock-sphere svg,.aa-dock-sphere img{width:21px;height:21px;stroke-width:1.8}
        .aa-dock-home{position:absolute;bottom:7px;left:50%;transform:translateX(-50%);width:92px;height:4px;border-radius:9px;background:#fff7;pointer-events:none}
        @media(prefers-reduced-motion:reduce){.aa-glass-dock *{transition:none!important;animation:none!important}}
      `}</style>
      <div aria-hidden="true" className="aa-dock-glass" style={path ? {clipPath: `path("${path}")`, borderRadius: 0} : undefined}/>
      {path && <svg aria-hidden="true" className="aa-dock-outline" width="100%" height="64"><path d={path} fill="none" stroke="rgba(224,250,255,.55)" strokeWidth="1"/></svg>}
      {children}
      {w > 0 && <span className="aa-dock-sphere" aria-hidden="true" style={{left:x}}>{icon}</span>}
      <span className="aa-dock-home" aria-hidden="true"/>
    </nav>
  );
}
