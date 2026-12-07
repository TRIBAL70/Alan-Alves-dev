import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { hexToVec3, runShader } from "../webgl";
import { useQuality } from "../quality";

export interface ShaderCanvasProps {
  fragment: string;
  colorA?: string;
  colorB?: string;
  intensity?: number;
  speed?: number;
  /** Uniforms extras (float ou vec2/vec3). */
  uniforms?: Record<string, number | [number, number] | [number, number, number]>;
  /** Uniform uMouse suavizado a partir do ponteiro sobre `pointerTarget` (ou janela). */
  trackPointer?: boolean;
  resolutionScale?: number;
  className?: string;
  style?: CSSProperties;
  /** Renderizado quando WebGL falha ou a qualidade não permite shader. */
  fallback?: ReactNode;
  /** Força desenho estático (1 quadro). */
  still?: boolean;
  /** Ignora a qualidade global (usado no laboratório). */
  force?: boolean;
}

/** Canvas WebGL genérico com pausa automática, DPR limitado e fallback. */
export function ShaderCanvas({
  fragment,
  colorA = "#0066FF",
  colorB = "#00F0FF",
  intensity = 1,
  speed = 1,
  uniforms,
  trackPointer = false,
  resolutionScale = 0.6,
  className = "",
  style,
  fallback = null,
  still,
  force = false,
}: ShaderCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null);
  const live = useRef({ colorA, colorB, intensity, speed, uniforms });
  live.current = { colorA, colorB, intensity, speed, uniforms };
  const { profile, reducedMotion } = useQuality();
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const enabled = force || profile.shader;
  const isStill = still ?? reducedMotion;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !enabled) return;
    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = -((e.clientY / window.innerHeight) * 2 - 1);
    };
    if (trackPointer) window.addEventListener("pointermove", onMove, { passive: true });
    let first = true;
    let stop: () => void = () => {};
    let cancelled = false;
    // Adia a criação do contexto WebGL para depois da carga/ociosidade (não disputa o LCP).
    const locs = new Map<string, WebGLUniformLocation | null>();
    const start = () => {
      if (cancelled) return;
      stop = runShader({
        canvas,
        fragment,
        maxDpr: force ? 2 : profile.maxDpr,
        resolutionScale,
        still: isStill,
        fpsGuard: !force,
        onError: () => setFailed(true),
        onFrame: (gl, program) => {
          const u = live.current;
          const set = (name: string, v: number | number[]) => {
            let loc = locs.get(name);
            if (loc === undefined) {
              loc = gl.getUniformLocation(program, name);
              locs.set(name, loc);
            }
            if (!loc) return;
            if (typeof v === "number") gl.uniform1f(loc, v);
            else if (v.length === 2) gl.uniform2f(loc, v[0] ?? 0, v[1] ?? 0);
            else gl.uniform3f(loc, v[0] ?? 0, v[1] ?? 0, v[2] ?? 0);
          };
          mouse.x += (mouse.tx - mouse.x) * 0.05;
          mouse.y += (mouse.ty - mouse.y) * 0.05;
          set("uMouse", [mouse.x, mouse.y]);
          set("uColorA", hexToVec3(u.colorA));
          set("uColorB", hexToVec3(u.colorB));
          set("uIntensity", u.intensity);
          set("uSpeed", u.speed);
          if (u.uniforms)
            for (const [k, v] of Object.entries(u.uniforms)) set(k, v as number | number[]);
          if (first) {
            first = false;
            requestAnimationFrame(() => setReady(true));
          }
        },
      });
    };
    const ric = (
      window as Window & {
        requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      }
    ).requestIdleCallback;
    let idleId = 0;
    const kick = () => {
      if (ric) idleId = ric.call(window, start, { timeout: 1200 });
      else idleId = window.setTimeout(start, 200);
    };
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", kick);
      (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback?.(
        idleId,
      );
      window.clearTimeout(idleId);
      stop();
      if (trackPointer) window.removeEventListener("pointermove", onMove);
      setReady(false);
    };
  }, [fragment, enabled, isStill, profile.maxDpr, resolutionScale, trackPointer, force]);

  if (!enabled || failed) return <>{fallback}</>;
  return (
    <canvas ref={ref} className={className} style={style} data-ready={ready} aria-hidden="true" />
  );
}
