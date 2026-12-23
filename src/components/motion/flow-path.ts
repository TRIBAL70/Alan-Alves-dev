/** Geometria do Infinite Energy Flow, separada do React para poder ser testada. */
export interface Point {
  x: number;
  y: number;
}

/** Caminho SVG com cantos arredondados passando pelos pontos dados. */
export function roundedPath(points: Point[], radius: number): string {
  if (points.length < 2) return "";
  const n = (v: number) => v.toFixed(1);
  let d = `M${n(points[0]!.x)} ${n(points[0]!.y)}`;
  for (let i = 1; i < points.length - 1; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const c = points[i + 1]!;
    const inLen = Math.hypot(b.x - a.x, b.y - a.y);
    const outLen = Math.hypot(c.x - b.x, c.y - b.y);
    const r = Math.min(radius, inLen / 2, outLen / 2);
    if (r < 0.5) {
      d += `L${n(b.x)} ${n(b.y)}`;
      continue;
    }
    const p = { x: b.x + ((a.x - b.x) / inLen) * r, y: b.y + ((a.y - b.y) / inLen) * r };
    const q = { x: b.x + ((c.x - b.x) / outLen) * r, y: b.y + ((c.y - b.y) / outLen) * r };
    d += `L${n(p.x)} ${n(p.y)}Q${n(b.x)} ${n(b.y)} ${n(q.x)} ${n(q.y)}`;
  }
  const last = points[points.length - 1]!;
  return `${d}L${n(last.x)} ${n(last.y)}`;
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
