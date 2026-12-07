/**
 * ALAN GLASS ENGINE — utilitário mínimo de WebGL 1 (sem dependências).
 *
 * Desenha um shader de fragmento em tela cheia sobre um <canvas> e cuida de:
 * - limite de densidade de pixels (DPR);
 * - pausa fora da área visível (IntersectionObserver) e com a aba oculta;
 * - medição de FPS com rebaixamento automático de qualidade;
 * - liberação de recursos da GPU ao desmontar.
 */
import { reportLowFps } from "./quality";

export interface ShaderRunnerOptions {
  canvas: HTMLCanvasElement;
  fragment: string;
  maxDpr?: number;
  /** Escala de resolução interna (0.5 = metade). Shaders de fundo aceitam bem 0.5–0.75. */
  resolutionScale?: number;
  /** Chamado a cada quadro para atualizar uniforms extras. */
  onFrame?: (gl: WebGLRenderingContext, program: WebGLProgram, time: number) => void;
  /** Renderiza um único quadro e para (modo estático). */
  still?: boolean;
  /** Mede FPS e rebaixa a qualidade automática quando necessário. */
  fpsGuard?: boolean;
  onError?: (err: Error) => void;
}

const VERT = `attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) throw new Error("createShader falhou");
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error("Shader: " + log);
  }
  return s;
}

export function runShader(opts: ShaderRunnerOptions): () => void {
  const {
    canvas,
    fragment,
    maxDpr = 1.5,
    resolutionScale = 1,
    onFrame,
    still = false,
    fpsGuard = true,
    onError,
  } = opts;
  let gl: WebGLRenderingContext | null = null;
  try {
    gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "low-power",
    });
  } catch {
    gl = null;
  }
  if (!gl) {
    onError?.(new Error("WebGL indisponível"));
    return () => {};
  }

  let program!: WebGLProgram;
  let buffer: WebGLBuffer | null = null;
  const shaders: WebGLShader[] = [];
  try {
    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, "precision mediump float;\n" + fragment);
    shaders.push(vs, fs);
    program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw new Error("Link: " + gl.getProgramInfoLog(program));
    gl.useProgram(program);
    buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    // Triângulo único que cobre a tela.
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  } catch (e) {
    onError?.(e as Error);
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return () => {};
  }

  const uTime = gl.getUniformLocation(program, "uTime");
  const uRes = gl.getUniformLocation(program, "uRes");

  let raf = 0;
  let visible = true;
  let running = false;
  let disposed = false;
  const t0 = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr) * resolutionScale;
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl!.viewport(0, 0, w, h);
    gl!.uniform2f(uRes, w, h);
  };

  let frames = 0;
  let windowStart = 0;
  let strikes = 0;
  const draw = (now: number) => {
    if (disposed) return;
    const t = (now - t0) / 1000;
    gl!.uniform1f(uTime, t);
    onFrame?.(gl!, program, t);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
    if (fpsGuard) {
      frames++;
      if (!windowStart) windowStart = now;
      const el = now - windowStart;
      if (el > 2500) {
        const fps = (frames * 1000) / el;
        strikes = fps < 40 ? strikes + 1 : 0;
        if (strikes >= 2) {
          strikes = 0;
          reportLowFps();
        }
        frames = 0;
        windowStart = now;
      }
    }
    if (running) raf = requestAnimationFrame(draw);
  };

  const sync = () => {
    const should = !still && visible && !document.hidden && !disposed;
    if (should && !running) {
      running = true;
      windowStart = 0;
      frames = 0;
      raf = requestAnimationFrame(draw);
    } else if (!should && running) {
      running = false;
      cancelAnimationFrame(raf);
    }
  };

  resize();
  const ro = new ResizeObserver(() => {
    resize();
    if (still) draw(performance.now());
  });
  ro.observe(canvas);
  const io = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    sync();
  });
  io.observe(canvas);
  document.addEventListener("visibilitychange", sync);
  const onLost = (e: Event) => {
    e.preventDefault();
    running = false;
    cancelAnimationFrame(raf);
    onError?.(new Error("Contexto WebGL perdido"));
  };
  canvas.addEventListener("webglcontextlost", onLost);

  if (still) draw(performance.now());
  else sync();

  return () => {
    disposed = true;
    running = false;
    cancelAnimationFrame(raf);
    ro.disconnect();
    io.disconnect();
    document.removeEventListener("visibilitychange", sync);
    canvas.removeEventListener("webglcontextlost", onLost);
    if (gl) {
      shaders.forEach((s) => gl!.deleteShader(s));
      if (buffer) gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
  };
}

/** Converte "#00BFFF" em vec3 normalizado. */
export function hexToVec3(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h,
    16,
  );
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
