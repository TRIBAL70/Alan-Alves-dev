import { useCallback, useMemo, useRef, type RefObject } from "react";
import { useCanvasLoop, type CanvasFrame } from "@/hooks/use-canvas-loop";

/** Coordenadas medidas na arte aprovada (1672 × 941). A imagem nunca é alterada. */
const ART = { width: 1672, height: 941 };
const RING = { x: 1239, y: 482, r: 241 };
const PLATFORM = { x: 1240, y: 652 };
const PLANET = { x: 1160, y: 494, r: 392 };
const TAU = Math.PI * 2;

const MONOGRAM = [
  "1187,340 1224,337 1261,390 1235,432 1199,379 1121,524 1065,531",
  "1165,454 1220,451 1210,474 1148,474",
  "1280,368 1311,369 1414,527 1362,531 1296,414 1227,540 1172,546",
  "1269,479 1324,477 1340,500 1252,501",
].map((poly) => poly.split(" ").map((point) => point.split(",").map(Number) as [number, number]));

/** Pontos de luz sobre as cidades do planeta e as rotas de dados entre eles. */
const CITIES: Array<[number, number]> = [
  [862, 262],
  [908, 296],
  [934, 238],
  [962, 208],
  [1012, 176],
  [1078, 148],
  [886, 336],
];
const ROUTES: Array<[number, number]> = [
  [0, 3],
  [1, 4],
  [2, 5],
  [6, 2],
];
/** x, y, largura e altura dos painéis holográficos desenhados na arte. */
const PANELS: Array<[number, number, number, number]> = [
  [1474, 168, 138, 78],
  [1560, 322, 98, 92],
  [1557, 494, 102, 78],
  [844, 414, 90, 150],
];
const FLOOR_CURRENTS: Array<Array<[number, number]>> = [
  [
    [1160, 792],
    [1052, 832],
    [985, 850],
    [838, 900],
    [702, 941],
  ],
  [
    [1322, 792],
    [1452, 832],
    [1560, 846],
    [1672, 888],
  ],
];

interface Particle {
  kind: "rise" | "orbit" | "dust";
  a: number;
  b: number;
  c: number;
  speed: number;
  size: number;
}

function createParticles(density: number): Particle[] {
  const list: Particle[] = [];
  const add = (count: number, make: (i: number) => Particle) => {
    for (let i = 0; i < Math.round(count * density); i++) list.push(make(i));
  };
  const rnd = Math.random;
  add(70, () => ({
    kind: "rise",
    a: (rnd() + rnd() + rnd() - 1.5) * 150,
    b: rnd(),
    c: 0,
    speed: 0.09 + rnd() * 0.17,
    size: 1.4 + rnd() * 3,
  }));
  add(46, () => ({
    kind: "orbit",
    a: rnd() * TAU,
    b: 165 + rnd() * 70,
    c: (rnd() - 0.5) * 1.1,
    speed: 0.22 + rnd() * 0.3,
    size: 1.6 + rnd() * 2.8,
  }));
  add(60, () => ({
    kind: "dust",
    a: rnd(),
    b: rnd(),
    c: 0.3 + rnd() * 0.7,
    speed: 0.004 + rnd() * 0.012,
    size: 0.9 + rnd() * 2.2,
  }));
  return list;
}

function createGlow(): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = 48;
  const g = sprite.getContext("2d");
  if (!g) return sprite;
  const fill = g.createRadialGradient(24, 24, 0, 24, 24, 24);
  fill.addColorStop(0, "rgba(244,248,255,1)");
  fill.addColorStop(0.16, "rgba(150,236,255,.85)");
  fill.addColorStop(0.45, "rgba(0,150,255,.22)");
  fill.addColorStop(1, "rgba(0,123,255,0)");
  g.fillStyle = fill;
  g.fillRect(0, 0, 48, 48);
  return sprite;
}

function jagged(from: [number, number], to: [number, number], spread: number) {
  const points: Array<[number, number]> = [from];
  for (let i = 1; i < 9; i++) {
    const k = i / 9;
    const fade = Math.sin(k * Math.PI) * spread;
    points.push([
      from[0] + (to[0] - from[0]) * k + (Math.random() - 0.5) * fade,
      from[1] + (to[1] - from[1]) * k + (Math.random() - 0.5) * fade,
    ]);
  }
  points.push(to);
  return points;
}

function trace(ctx: CanvasRenderingContext2D, points: Array<[number, number]>) {
  ctx.beginPath();
  points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
}

/** Ponto a uma fração do comprimento de uma linha quebrada. */
function pointAlong(points: Array<[number, number]>, k: number): [number, number] {
  const scaled = Math.max(0, Math.min(0.9999, k)) * (points.length - 1);
  const i = Math.floor(scaled);
  const [ax, ay] = points[i]!;
  const [bx, by] = points[i + 1]!;
  return [ax + (bx - ax) * (scaled - i), ay + (by - ay) * (scaled - i)];
}

export interface PointerDepth {
  x: number;
  y: number;
}

interface Props {
  active: boolean;
  density: number;
  maxDpr: number;
  fps: number;
  /** Posição do cursor entre -1 e 1; dá profundidade às camadas decorativas. */
  pointer: RefObject<PointerDepth>;
}

/**
 * Quantum Core, feixe, planeta, scanner e poeira do Digital Portal em um único canvas.
 * O que está "atrás" do monograma AA é recortado pela silhueta dele.
 */
export function PortalCanvas({ active, density, maxDpr, fps, pointer }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const glow = useRef<HTMLCanvasElement | null>(null);
  const particles = useMemo(() => createParticles(density), [density]);
  const bolt = useRef({ next: 1.6, until: 0, points: [] as Array<[number, number]> });
  const depth = useRef({ x: 0, y: 0 });

  const draw = useCallback(
    ({ ctx, width, height, time: t, delta }: CanvasFrame) => {
      const sprite = (glow.current ??= createGlow());
      const d = depth.current;
      d.x += ((pointer.current?.x ?? 0) - d.x) * Math.min(1, delta * 4);
      d.y += ((pointer.current?.y ?? 0) - d.y) * Math.min(1, delta * 4);

      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.scale(width / ART.width, height / ART.height);
      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";
      const dot = (x: number, y: number, size: number, alpha: number) => {
        if (alpha <= 0.01) return;
        ctx.globalAlpha = Math.min(1, alpha);
        const s = size * 6;
        ctx.drawImage(sprite, x - s / 2, y - s / 2, s, s);
      };
      // Batimento irregular: soma de senos evita a sensação de repetição.
      const pulse = 0.5 + 0.28 * Math.sin(t * 1.7) + 0.16 * Math.sin(t * 2.9 + 1.3);

      // ---- Living Planet
      ctx.save();
      ctx.translate(d.x * -2, d.y * -2);
      const limb = ctx.createLinearGradient(0, 400, 0, 250);
      limb.addColorStop(0, "rgba(43,166,255,0)");
      limb.addColorStop(1, "rgba(43,166,255,1)");
      for (const [w, a] of [
        [26, 0.05],
        [10, 0.09],
        [3, 0.22],
      ] as const) {
        ctx.globalAlpha = a * (0.6 + pulse * 0.8);
        ctx.lineWidth = w;
        ctx.strokeStyle = limb;
        ctx.beginPath();
        ctx.arc(PLANET.x, PLANET.y, PLANET.r, Math.PI * 1.06, Math.PI * 1.62);
        ctx.stroke();
      }
      ROUTES.forEach(([from, to], i) => {
        const [ax, ay] = CITIES[from]!;
        const [bx, by] = CITIES[to]!;
        const mx = (ax + bx) / 2 - 14;
        const my = (ay + by) / 2 - 26;
        ctx.globalAlpha = 0.24;
        ctx.lineWidth = 1;
        ctx.strokeStyle = "#6fdcff";
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, bx, by);
        ctx.stroke();
        const k = (t * 0.22 + i * 0.27) % 1;
        const u = 1 - k;
        dot(
          u * u * ax + 2 * u * k * mx + k * k * bx,
          u * u * ay + 2 * u * k * my + k * k * by,
          2.6,
          Math.sin(k * Math.PI) * 0.95,
        );
      });
      CITIES.forEach(([x, y], i) => dot(x, y, 1.9, 0.3 + 0.35 * Math.sin(t * 1.4 + i * 1.9)));
      ctx.restore();

      // ---- Atrás do monograma AA
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, ART.width, ART.height);
      for (const poly of MONOGRAM) {
        poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
        ctx.closePath();
      }
      ctx.clip("evenodd");

      const core = ctx.createRadialGradient(RING.x, RING.y, 10, RING.x, RING.y, RING.r * 0.95);
      core.addColorStop(0, "rgba(0,160,255,.34)");
      core.addColorStop(0.6, "rgba(0,110,230,.12)");
      core.addColorStop(1, "rgba(0,123,255,0)");
      ctx.globalAlpha = 0.35 + pulse * 0.55;
      ctx.fillStyle = core;
      ctx.beginPath();
      ctx.arc(RING.x, RING.y, RING.r * 0.95, 0, TAU);
      ctx.fill();

      // ---- Volumetric Energy Beam
      const flicker = 0.82 + 0.18 * Math.sin(t * 9.1) * Math.sin(t * 5.3);
      for (const [w, a] of [
        [84, 0.1],
        [30, 0.2],
        [7, 0.5],
      ] as const) {
        const spread = w * (0.85 + pulse * 0.35);
        const beam = ctx.createLinearGradient(PLATFORM.x - spread, 0, PLATFORM.x + spread, 0);
        beam.addColorStop(0, "rgba(0,150,255,0)");
        beam.addColorStop(0.5, "rgba(140,232,255,1)");
        beam.addColorStop(1, "rgba(0,150,255,0)");
        ctx.globalAlpha = a * (0.35 + pulse) * flicker;
        ctx.fillStyle = beam;
        ctx.fillRect(PLATFORM.x - spread, 168, spread * 2, 484);
      }

      // ---- Quantum Core: anéis, só acima da plataforma
      ctx.save();
      ctx.beginPath();
      ctx.rect(RING.x - 320, 120, 640, 508);
      ctx.clip();
      const ring = (r: number, width_: number, dash: number[], speed: number, a: number) => {
        ctx.globalAlpha = a;
        ctx.lineWidth = width_;
        ctx.strokeStyle = "#5fe0ff";
        ctx.setLineDash(dash);
        ctx.lineDashOffset = -t * speed;
        ctx.beginPath();
        ctx.arc(RING.x, RING.y, r, 0, TAU);
        ctx.stroke();
      };
      ring(RING.r, 5, [70, 432], 74, 0.5 + pulse * 0.3);
      ring(RING.r, 1.6, [180, 325], -46, 0.55);
      ring(212, 1.4, [2, 12], -16, 0.5);
      ring(190, 1, [120, 40, 8, 40], 30, 0.3);
      ctx.setLineDash([]);
      ctx.restore();

      const place = (p: Particle, front: boolean) => {
        const angle = p.a + t * p.speed;
        const z = Math.sin(angle);
        if (z > 0 !== front) return;
        const x = RING.x + Math.cos(angle) * p.b + d.x * 7 * z;
        const y = RING.y - 20 + Math.sin(angle) * p.b * 0.24 + Math.cos(angle) * p.b * p.c * 0.6;
        if (y > 640) return;
        dot(x, y + d.y * 5 * z, p.size * (0.72 + z * 0.28), 0.45 + z * 0.4);
      };
      for (const p of particles) {
        if (p.kind === "orbit") place(p, false);
        else if (p.kind === "rise") {
          const k = (p.b + t * p.speed) % 1;
          const x = PLATFORM.x + p.a * (1 - k * 0.35) + Math.sin(t + p.a) * 5;
          dot(x, PLATFORM.y - k * 430, p.size, Math.sin(k * Math.PI) * 0.95);
        }
      }

      // Descarga curta entre o anel e o feixe, em intervalos irregulares.
      const b = bolt.current;
      if (t > b.next) {
        const side = Math.random() > 0.5 ? 1 : -1;
        const angle = (Math.random() - 0.62) * 1.5;
        b.points = jagged(
          [RING.x + side * Math.cos(angle) * RING.r, RING.y + Math.sin(angle) * RING.r],
          [PLATFORM.x + side * 14, RING.y + (Math.random() - 0.3) * 200],
          46,
        );
        b.until = t + 0.24;
        b.next = t + 2.6 + Math.random() * 3.2;
      }
      if (t < b.until && b.points.length) {
        const life = (b.until - t) / 0.24;
        for (const [w, a, color] of [
          [9, 0.16, "#007bff"],
          [3.4, 0.45, "#00bfff"],
          [1.2, 1, "#f4f8ff"],
        ] as const) {
          ctx.globalAlpha = a * life;
          ctx.lineWidth = w;
          ctx.strokeStyle = color;
          trace(ctx, b.points);
          ctx.stroke();
        }
      }
      ctx.restore();

      // ---- Na frente do monograma
      for (const p of particles) {
        if (p.kind === "orbit") place(p, true);
        else if (p.kind === "dust") {
          const x = ((p.a + t * p.speed) % 1) * ART.width + d.x * 14 * p.c;
          const y = ((p.b - t * p.speed * 0.6 + 10) % 1) * ART.height + d.y * 10 * p.c;
          // Longe dos textos da metade esquerda.
          const quiet = x < 830 ? 0.25 : 1;
          dot(x, y, p.size * p.c, (0.22 + 0.24 * Math.sin(t * 0.9 + p.a * 40)) * quiet);
        }
      }

      // ---- Plataforma: ondas, reflexo no chão e correntes
      ctx.strokeStyle = "#7be9ff";
      for (let i = 0; i < 3; i++) {
        const k = (t * 0.24 + i / 3) % 1;
        ctx.globalAlpha = (1 - k) * k * 2.4;
        ctx.lineWidth = 2.4 - k * 1.4;
        ctx.beginPath();
        ctx.ellipse(PLATFORM.x, PLATFORM.y, 46 + k * 226, 11 + k * 56, 0, 0, TAU);
        ctx.stroke();
      }
      const floor = ctx.createLinearGradient(0, 792, 0, ART.height);
      floor.addColorStop(0, "rgba(120,228,255,.6)");
      floor.addColorStop(1, "rgba(0,123,255,.12)");
      ctx.fillStyle = floor;
      ctx.globalAlpha = 0.24 + pulse * 0.4;
      ctx.fillRect(PLATFORM.x - 5, 792, 10, ART.height - 792);
      FLOOR_CURRENTS.forEach((line, i) => {
        for (let j = 0; j < 2; j++) {
          const k = (t * 0.2 + i * 0.3 + j * 0.5) % 1;
          for (let s = 0; s < 7; s++) {
            const [x, y] = pointAlong(line, k - s * 0.018);
            dot(x, y, 3.4 - s * 0.36, (1 - s / 7) * Math.sin(k * Math.PI));
          }
        }
      });

      // ---- Holographic Scanner
      PANELS.forEach(([x, y, w, h], i) => {
        const k = (Math.sin(t * 0.8 + i * 1.7) + 1) / 2;
        const line = ctx.createLinearGradient(x, 0, x + w, 0);
        line.addColorStop(0, "rgba(0,229,255,0)");
        line.addColorStop(0.5, "rgba(120,238,255,.9)");
        line.addColorStop(1, "rgba(0,229,255,0)");
        ctx.fillStyle = line;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(x, y + k * h, w, 1.6);
        ctx.globalAlpha = 0.09;
        ctx.fillRect(x, y + k * h - 14, w, 14);
        dot(x + w - 8, y + 8, 1.7, Math.sin(t * 3 + i * 2) > 0 ? 0.95 : 0.2);
      });
      ctx.restore();
    },
    [particles, pointer],
  );
  useCanvasLoop(ref, draw, { active, maxDpr, fps });
  return <canvas ref={ref} className="dp-canvas" />;
}
