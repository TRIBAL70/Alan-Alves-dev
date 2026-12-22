import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle, Monitor, Layers, Cpu, Smartphone, Database, Settings, Pause, Play, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import "./digital-portal.css";

const CONTACT = "https://wa.me/5551999938323?text=Ol%C3%A1%20Alan!%20Vi%20seu%20site%20e%20quero%20criar%20meu%20projeto.";
const services = [{label:"Sites",Icon:Monitor},{label:"SaaS",Icon:Layers},{label:"IA",Icon:Cpu},{label:"Apps",Icon:Smartphone},{label:"CRM",Icon:Database},{label:"Automação",Icon:Settings}];
export const PORTAL_ART = "/assets/alan-digital-portal.png";

export function DigitalPortal() {
  const root = useRef<HTMLElement>(null);
  const artwork = useRef<HTMLImageElement>(null);
  const [ready,setReady] = useState(false);
  const [paused,setPaused] = useState(false);
  const [visible,setVisible] = useState(false);
  const [reduced,setReduced] = useState(false);
  useEffect(() => {
    if (artwork.current?.complete && artwork.current.naturalWidth > 0) setReady(true);
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReduced(mq?.matches ?? false);
    syncMotion();
    mq?.addEventListener?.("change",syncMotion);
    let intersecting = true;
    const syncVisibility = () => setVisible(intersecting && !document.hidden);
    syncVisibility();
    const observer = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([entry]) => {
      intersecting = !!entry?.isIntersecting;
      syncVisibility();
    },{threshold:0.1}) : null;
    if(root.current) observer?.observe(root.current);
    document.addEventListener("visibilitychange",syncVisibility);
    return () => {
      observer?.disconnect();
      mq?.removeEventListener?.("change",syncMotion);
      document.removeEventListener("visibilitychange",syncVisibility);
    };
  },[]);
  const motion = visible && !paused && !reduced;
  useEffect(() => {
    const node = root.current;
    if (!node || !motion) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = node.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, -rect.top / Math.max(rect.height, 1)));
      node.style.setProperty("--dp-scroll", String(progress));
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(update); };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    return () => { window.removeEventListener("scroll", queue); cancelAnimationFrame(frame); node.style.removeProperty("--dp-scroll"); };
  }, [motion]);
  return (
    <section ref={root} id="inicio" className="dp-hero" data-ready={ready} data-motion={motion} aria-label="Alan Alves Dev — Digital Portal">
      <div className="dp-stage" aria-hidden="true">
        <div className="dp-scene">
          <img ref={artwork} className="dp-art" src={PORTAL_ART} width={1672} height={941} alt="" fetchPriority="high" onLoad={()=>setReady(true)} onError={()=>setReady(false)}/>
          <div className="dp-fallback"><span>AA</span></div>
          <svg className="dp-fx" viewBox="0 0 1648 928" preserveAspectRatio="none">
            <defs>
              <linearGradient id="dp-beam" x1="0" y1="1" x2="0" y2="0"><stop stopColor="#c6f8ff" stopOpacity=".8"/><stop offset="1" stopColor="#008cff" stopOpacity="0"/></linearGradient>
              <radialGradient id="dp-glow"><stop stopColor="#8cefff" stopOpacity=".7"/><stop offset="1" stopColor="#00aaff" stopOpacity="0"/></radialGradient>
            </defs>
            <ellipse className="dp-breathe" cx="1223" cy="647" rx="160" ry="42" fill="url(#dp-glow)"/>
            <rect className="dp-beam" x="1212" y="130" width="23" height="515" fill="url(#dp-beam)"/>
            <ellipse className="dp-orbit" cx="1225" cy="407" rx="282" ry="255" fill="none" stroke="#52dcff" strokeWidth="3" pathLength="100"/>
            <ellipse className="dp-ripple dp-ripple-a" cx="1224" cy="650" rx="112" ry="29"/>
            <ellipse className="dp-ripple dp-ripple-b" cx="1224" cy="650" rx="112" ry="29"/>
            <path className="dp-current" d="M1224 708 L1120 763 L925 778 L808 858 L595 887" pathLength="100"/>
            <path className="dp-current dp-current-b" d="M1260 708 L1382 771 L1510 797 L1648 859" pathLength="100"/>
            <path className="dp-horizon" d="M792 330 Q915 83 1315 104" pathLength="100"/>
            {Array.from({length:26},(_,i)=><circle key={i} className="dp-particle" cx={1198+(i*37)%54} cy={641-(i*53)%430} r={i%3===0?1.8:0.9} style={{animationDelay:`-${i*.31}s`}}/>)}
            <path className="dp-scroll-current" d="M1224 702 C1120 764 1000 768 890 804 S670 878 560 922" pathLength="100"/>
            <path className="dp-scan" d="M1463 192 h112 M1463 196 h65" stroke="#55eaff" strokeWidth="1.3"/>
          </svg>
        </div>
      </div>
      <div className="dp-copy">
        <p className="dp-kicker dp-real-text">Desenvolvedor • Designer • Experiências digitais</p>
        <h1 className="dp-title dp-real-text">ALAN ALVES <span>DEV</span></h1>
        <p className="dp-lead dp-real-text">Não criamos apenas sites.<br/>Transformamos ideias em experiências digitais.</p>
        <div className="dp-actions">
          <Link to="/" hash="projetos" className="dp-button dp-primary"><span><ArrowRight aria-hidden="true"/>Ver Projetos</span></Link>
          <a href={CONTACT} target="_blank" rel="noopener noreferrer" className="dp-button dp-secondary"><span><MessageCircle aria-hidden="true"/>Falar no WhatsApp</span></a>
        </div>
        <div className="dp-services" aria-label="Especialidades">
          {services.map(({label,Icon})=><Link key={label} to="/" hash="servicos" className="dp-service"><span><Icon aria-hidden="true"/>{label}</span></Link>)}
        </div>
      </div>
      <Link className="dp-scroll" to="/" hash="projetos" aria-label="Explorar projetos"><ChevronDown aria-hidden="true"/></Link>
      {!reduced && <button className="dp-pause" type="button" aria-label={paused?"Reproduzir animação":"Pausar animação"} aria-pressed={paused} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}
    </section>
  );
}
