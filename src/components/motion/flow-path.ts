/** Geometria do Infinite Energy Flow, separada do React para poder ser testada. */
export interface Point {
  x: number;
  y: number;
}

/** Um canto arredondado: chega em `from`, curva por `corner` e sai em `to`. */
interface Turn {
  from: Point;
  corner: Point;
  to: Point;
}

function turns(points: Point[], radius: number): Turn[] {
  const out: Turn[] = [];
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const c = points[i + 1]!;
    const inLen = Math.hypot(b.x - a.x, b.y - a.y);
    const outLen = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    if (r < 0.5) {
      out.push({ from: b, corner: b, to: b });
      continue;
    }
    out.push({
      from: { x: b.x + ((a.x - b.x) / inLen) * r, y: b.y + ((a.y - b.y) / inLen) * r },
      corner: b,
      to: { x: b.x + ((c.x - b.x) / outLen) * r, y: b.y + ((c.y - b.y) / outLen) * r },
    });
  }
  return out;
}

/** Caminho SVG com cantos arredondados passando pelos pontos dados. */
export function roundedPath(points: Point[], radius: number): string {
  if (points.length < 2) return "";
  const n = (p: Point) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
  let d = `M${n(points[0]!)}`;
  for (const { from, corner, to } of turns(points, radius))
    d += from === to ? `L${n(corner)}` : `L${n(from)}Q${n(corner)} ${n(to)}`;
  return `${d}L${n(points[points.length - 1]!)}`;
}

export interface Sample extends Point {
  /** Distância percorrida desde o início. */
  len: number;
}

/**
 * O mesmo caminho de `roundedPath` em pontos a cada `step` px, calculado sem o DOM:
 * getPointAtLength percorre o caminho inteiro a cada chamada e travava a abertura da página.
 */
export function samplePath(points: Point[], radius: number, step = 14): Sample[] {
  const first = points[0];
  if (!first) return [];
  const out: Sample[] = [{ ...first, len: 0 }];
  const push = (p: Point) => {
    const prev = out[out.length - 1]!;
    const gap = Math.hypot(p.x - prev.x, p.y - prev.y);
    if (gap > 0) out.push({ x: p.x, y: p.y, len: prev.len + gap });
  };
  const line = (to: Point) => {
    const { x, y } = out[out.length - 1]!;
    const parts = Math.max(1, Math.ceil(Math.hypot(to.x - x, to.y - y) / step));
    for (let i = 1; i <= parts; i++)
      push({ x: x + ((to.x - x) * i) / parts, y: y + ((to.y - y) * i) / parts });
  };
  for (const { from, corner, to } of turns(points, radius)) {
    line(from);
    for (let i = 1; i <= 8; i++) {
      const k = i / 8;
      const u = 1 - k;
      push({
        x: u * u * from.x + 2 * u * k * corner.x + k * k * to.x,
        y: u * u * from.y + 2 * u * k * corner.y + k * k * to.y,
      });
    }
  }
  if (points.length > 1) line(points[points.length - 1]!);
  return out;
}

/** Posição a uma distância `len` do início. */
export function pointAt(samples: Sample[], len: number): Point {
  let lo = 0;
  let hi = samples.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (samples[mid]!.len <= len) lo = mid;
    else hi = mid - 1;
  }
  const a = samples[lo]!;
  const b = samples[lo + 1];
  if (!b) return { x: a.x, y: a.y };
  const k = Math.max(0, (len - a.len) / (b.len - a.len));
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k };
}

/** Remove pontos repetidos e colineares, que gerariam cantos falsos. */
export function simplify(points: Point[]): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const prev = out[out.length - 1];
    if (prev && Math.hypot(prev.x - p.x, prev.y - p.y) < 1) continue;
    const before = out[out.length - 2];
    if (
      prev &&
      before &&
      ((Math.abs(before.x - prev.x) < 0.5 && Math.abs(prev.x - p.x) < 0.5) ||
        (Math.abs(before.y - prev.y) < 0.5 && Math.abs(prev.y - p.y) < 0.5))
    )
      out.pop();
    out.push(p);
  }
  return out;
}

/** Maior comprimento cujo ponto ainda está acima (ou na altura) de `y`. */
export function lengthAtY(samples: Array<{ len: number; y: number }>, y: number): number {
  let lo = 0;
  let hi = samples.length - 1;
  if (hi < 0 || y < samples[0]!.y) return 0;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (samples[mid]!.y <= y) lo = mid;
    else hi = mid - 1;
  }
  return samples[lo]!.len;
}
