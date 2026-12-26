/**
 * pen.ts — a seeded dip-pen. Strokes are filled shapes that swell and taper,
 * not uniform SVG strokes. Runs at render time only; ships no client JS.
 */
export type Pt = [number, number];
export type Tone = 'dark' | 'mid' | 'faint';
export type Mark = { kind: 'ink'; tone: Tone; d: string } | { kind: 'paper'; d: string };

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const hash = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};
/** Smooth 1-D noise in [-1, 1]. */
export function noise(x: number) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return (hash(i) * (1 - u) + hash(i + 1) * u) * 2 - 1;
}

/** Marks are stored in tenths of a unit, as relative integers, to keep the page
    light. Draw them inside a group with transform="scale(.1)". */
const num = (n: number) => (n < 0 ? String(n) : ` ${n}`);
function ring(pts: Pt[]) {
  let px = Math.round(pts[0][0] * 10);
  let py = Math.round(pts[0][1] * 10);
  let d = `M${px}${num(py)}l`;
  for (let i = 1; i < pts.length; i++) {
    const x = Math.round(pts[i][0] * 10);
    const y = Math.round(pts[i][1] * 10);
    if (x === px && y === py) continue;
    d += num(x - px) + num(y - py);
    px = x;
    py = y;
  }
  return d + 'z';
}
const dist = (a: Pt, b: Pt) => Math.hypot(b[0] - a[0], b[1] - a[1]);

export function resample(pts: Pt[], step: number): Pt[] {
  const total = pts.slice(1).reduce((s, p, i) => s + dist(pts[i], p), 0);
  const n = Math.max(2, Math.round(total / step));
  const out: Pt[] = [];
  let seg = 0;
  let walked = 0;
  for (let i = 0; i <= n; i++) {
    const target = (total * i) / n;
    while (seg < pts.length - 2 && walked + dist(pts[seg], pts[seg + 1]) < target) {
      walked += dist(pts[seg], pts[seg + 1]);
      seg++;
    }
    const len = dist(pts[seg], pts[seg + 1]) || 1;
    const t = Math.min(1, (target - walked) / len);
    out.push([
      pts[seg][0] + (pts[seg + 1][0] - pts[seg][0]) * t,
      pts[seg][1] + (pts[seg + 1][1] - pts[seg][1]) * t,
    ]);
  }
  return out;
}

/** Catmull-Rom through control points. */
export function curve(pts: Pt[], per = 10): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    for (let j = 0; j < per; j++) {
      const t = j / per;
      const c = (k: 0 | 1) =>
        0.5 *
        (2 * p1[k] +
          (p2[k] - p0[k]) * t +
          (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t +
          (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t * t * t);
      out.push([c(0), c(1)]);
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

export function arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number): Pt[] {
  const n = Math.max(6, Math.round((Math.abs(a1 - a0) * Math.max(rx, ry)) / 5));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as Pt;
  });
}

export class Pen {
  marks: Mark[] = [];
  r: () => number;
  private n = 0;
  /** Applied to every point: lets a whole plan lean and sag as one drawing. */
  warp: (p: Pt) => Pt = (p) => p;

  constructor(seed: number) {
    this.r = rng(seed);
  }
  /** Random float in [a, b]. */
  j(a: number, b: number) {
    return a + (b - a) * this.r();
  }
  private put(tone: Tone, d: string) {
    const last = this.marks[this.marks.length - 1];
    if (last && last.kind === 'ink' && last.tone === tone) last.d += d;
    else this.marks.push({ kind: 'ink', tone, d });
  }

  /** The main stroke: wandering, pressure-varied, tapered at both ends. */
  stroke(raw: Pt[], w = 1.8, tone: Tone = 'dark', wob = 0.7, taper = 0.35) {
    const total = raw.slice(1).reduce((s, p, i) => s + dist(raw[i], p), 0);
    const step = Math.min(6, Math.max(1.6, total / 14));
    const pts = resample(raw, step);
    const k = (this.n += 17.3);
    const last = pts.length - 1;
    const L: Pt[] = [];
    const R: Pt[] = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)];
      const b = pts[Math.min(last, i + 1)];
      const len = dist(a, b) || 1;
      const nx = -(b[1] - a[1]) / len;
      const ny = (b[0] - a[0]) / len;
      const off = noise(k + i * 0.19) * wob + noise(k * 3 + i * 0.7) * wob * 0.25;
      const end = Math.min(1, taper + (Math.min(i, last - i) * step) / Math.min(14, total / 3));
      const h = (w / 2) * end * (1 + noise(k * 5 + i * 0.23) * 0.42);
      L.push(this.warp([p[0] + nx * (off + h), p[1] + ny * (off + h)]));
      R.push(this.warp([p[0] + nx * (off - h), p[1] + ny * (off - h)]));
    });
    this.put(tone, ring(L.concat(R.reverse())));
  }

  /** A ruled-by-eye line: bows a little and overshoots its corners. */
  line(a: Pt, b: Pt, w = 1.8, tone: Tone = 'dark', over = 2) {
    const len = dist(a, b) || 1;
    const ux = (b[0] - a[0]) / len;
    const uy = (b[1] - a[1]) / len;
    const o1 = this.j(-0.3, 1) * over;
    const o2 = this.j(-0.3, 1) * over;
    this.stroke([[a[0] - ux * o1, a[1] - uy * o1], [b[0] + ux * o2, b[1] + uy * o2]], w, tone, Math.min(1.1, len / 60));
  }

  /** Quick flick for hatching, texture, books. Very cheap in bytes. */
  flick(a: Pt, b: Pt, w = 0.8, tone: Tone = 'mid', bow = 0.05) {
    const p = this.warp(a);
    const q = this.warp(b);
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const len = Math.hypot(dx, dy) || 1;
    const c = this.j(-bow, bow) * len;
    const mx = (p[0] + q[0]) / 2;
    const my = (p[1] + q[1]) / 2;
    const nx = -dy / len;
    const ny = dx / len;
    const t = (n: number) => Math.round(n * 10);
    const X = t(q[0]) - t(p[0]);
    const Y = t(q[1]) - t(p[1]);
    const c1 = [t(mx + nx * (c + w)) - t(p[0]), t(my + ny * (c + w)) - t(p[1])];
    const c2 = [t(mx + nx * (c - w)) - t(q[0]), t(my + ny * (c - w)) - t(q[1])];
    this.put(tone, `M${t(p[0])}${num(t(p[1]))}q${[...c1, X, Y, ...c2, -X, -Y].map(num).join('')}z`);
  }

  poly(pts: Pt[], w = 1.8, tone: Tone = 'dark', over = 2) {
    pts.forEach((p, i) => this.line(p, pts[(i + 1) % pts.length], w, tone, over));
  }
  circle(cx: number, cy: number, r: number, w = 1.6, tone: Tone = 'dark') {
    const s = this.j(0, 6.28);
    // Overlaps itself slightly, as a hand-drawn ring does.
    this.stroke(arc(cx, cy, r, r * this.j(0.96, 1.04), s, s + 6.28 + 2.5 / r), w, tone, Math.min(0.8, r / 14));
  }
  dot(p: Pt, r: number, tone: Tone = 'dark') {
    const q = this.warp(p);
    const n = 6;
    const pts = Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 6.28;
      const rr = r * this.j(0.75, 1.25);
      return [q[0] + Math.cos(a) * rr, q[1] + Math.sin(a) * rr] as Pt;
    });
    this.put(tone, ring(pts));
  }
  /** Knock out whatever is behind, so nearer things overlap farther ones. */
  paper(pts: Pt[]) {
    this.marks.push({ kind: 'paper', d: ring(pts.map((p) => this.warp(p))) });
  }
  /** Solid ink shape. */
  blot(pts: Pt[], tone: Tone = 'dark') {
    this.put(tone, ring(pts.map((p) => this.warp(p))));
  }

  /** Hatch a polygon. `keep` < 1 leaves gaps, as a tiring hand would. */
  hatch(poly: Pt[], deg: number, gap: number, w = 0.7, tone: Tone = 'mid', keep = 0.95) {
    const a = (deg * Math.PI) / 180;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const rot = poly.map(([x, y]) => [x * c + y * s, -x * s + y * c] as Pt);
    const back = (x: number, y: number): Pt => [x * c - y * s, x * s + y * c];
    const ys = rot.map((p) => p[1]);
    for (let y = Math.min(...ys) + gap / 2; y < Math.max(...ys); y += gap * this.j(0.75, 1.25)) {
      const xs: number[] = [];
      rot.forEach((p, i) => {
        const q = rot[(i + 1) % rot.length];
        if (p[1] > y !== q[1] > y) xs.push(p[0] + ((y - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
      });
      xs.sort((m, n) => m - n);
      for (let i = 0; i + 1 < xs.length; i += 2) {
        if (this.r() > keep) continue;
        const l = xs[i + 1] - xs[i];
        this.flick(back(xs[i] + this.j(0, 0.1) * l, y), back(xs[i + 1] - this.j(0, 0.14) * l, y + this.j(-0.6, 0.6)), w, tone, 0.02);
      }
    }
  }
}

/* ── Plan walls ────────────────────────────────────────────────────────────
   Walls are a distance field, so rooms that share a wall merge properly and
   doors cut cleanly through. Its contour is then inked by the pen.          */
export type Field = (x: number, y: number) => number; // negative = inside wall

const segD = (x: number, y: number, a: Pt, b: Pt) => {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return [Math.abs(x - a[0] - dx * t), Math.abs(y - a[1] - dy * t)];
};

export class Walls {
  private solid: Field[] = [];
  private gaps: Field[] = [];
  wall(pts: Pt[], t = 9) {
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const straight = a[0] === b[0] || a[1] === b[1];
      this.solid.push((x, y) => {
        const [dx, dy] = segD(x, y, a, b);
        return (straight ? Math.max(dx, dy) : Math.hypot(dx, dy)) - t / 2;
      });
    }
    return this;
  }
  room(x0: number, y0: number, x1: number, y1: number, t = 9) {
    return this.wall([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], t);
  }
  round(cx: number, cy: number, r: number, t = 9) {
    this.solid.push((x, y) => Math.abs(Math.hypot(x - cx, y - cy) - r) - t / 2);
    return this;
  }
  /** Clear a rectangle (doorways, or where a round tower meets a corridor). */
  gap(cx: number, cy: number, w: number, h: number) {
    this.gaps.push((x, y) => Math.max(Math.abs(x - cx) - w / 2, Math.abs(y - cy) - h / 2));
    return this;
  }
  hollow(cx: number, cy: number, r: number) {
    this.gaps.push((x, y) => Math.hypot(x - cx, y - cy) - r);
    return this;
  }
  at: Field = (x, y) => {
    let d = 1e9;
    for (const s of this.solid) d = Math.min(d, s(x, y));
    for (const g of this.gaps) d = Math.max(d, -g(x, y));
    return d;
  };

  ink(pen: Pen, box: [number, number, number, number], w = 1.9) {
    const [x0, y0, x1, y1] = box;
    const s = 3;
    const nx = Math.ceil((x1 - x0) / s);
    const ny = Math.ceil((y1 - y0) / s);
    const v: number[][] = [];
    for (let j = 0; j <= ny; j++) {
      v.push(Array.from({ length: nx + 1 }, (_, i) => this.at(x0 + i * s + 0.013, y0 + j * s + 0.017)));
    }
    // Marching squares; every segment endpoint is keyed by its grid edge.
    const pos = new Map<string, Pt>();
    const link = new Map<string, string[]>();
    const edge = (i: number, j: number, h: boolean) => {
      const key = `${i},${j},${h ? 1 : 0}`;
      if (!pos.has(key)) {
        const a = v[j][i];
        const b = h ? v[j][i + 1] : v[j + 1][i];
        const t = a / (a - b);
        pos.set(key, [x0 + (i + (h ? t : 0)) * s, y0 + (j + (h ? 0 : t)) * s]);
      }
      return key;
    };
    const join = (a: string, b: string) => {
      link.set(a, [...(link.get(a) ?? []), b]);
      link.set(b, [...(link.get(b) ?? []), a]);
    };
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const A = v[j][i] < 0;
        const B = v[j][i + 1] < 0;
        const C = v[j + 1][i + 1] < 0;
        const D = v[j + 1][i] < 0;
        const cut: string[] = [];
        if (A !== B) cut.push(edge(i, j, true));
        if (B !== C) cut.push(edge(i + 1, j, false));
        if (C !== D) cut.push(edge(i, j + 1, true));
        if (D !== A) cut.push(edge(i, j, false));
        if (cut.length >= 2) join(cut[0], cut[1]);
        if (cut.length === 4) join(cut[2], cut[3]);
      }
    }
    const seen = new Set<string>();
    const trace = (start: string) => {
      const loop: Pt[] = [];
      let cur: string | undefined = start;
      while (cur && !seen.has(cur)) {
        seen.add(cur);
        loop.push(pos.get(cur)!);
        cur = link.get(cur)!.find((k) => !seen.has(k));
      }
      return loop;
    };
    const chains: Pt[][] = [];
    for (const [k, l] of link) if (l.length === 1 && !seen.has(k)) chains.push(trace(k));
    for (const k of link.keys()) {
      if (seen.has(k)) continue;
      const loop = trace(k);
      chains.push([...loop, loop[0]]);
    }
    for (const chain of chains) {
      if (chain.length < 4) continue;
      // Lift the pen at corners so each wall face is its own stroke.
      let run: Pt[] = [chain[0]];
      for (let i = 1; i < chain.length; i++) {
        run.push(chain[i]);
        const a = chain[Math.max(0, i - 2)];
        const b = chain[i];
        const c = chain[Math.min(chain.length - 1, i + 2)];
        const turn = Math.abs(
          Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))
        );
        if (turn > 0.75 && run.length > 3) {
          pen.stroke(run, w * pen.j(0.8, 1.2), 'dark', 0.5, 0.6);
          run = [chain[i]];
        }
      }
      if (run.length > 1) pen.stroke(run, w * pen.j(0.8, 1.2), 'dark', 0.5, 0.6);
    }
    // Hatch the wall's thickness.
    for (let c = x0 + y0; c < x1 + y1; c += pen.j(2.6, 4.6)) {
      let from: Pt | null = null;
      for (let x = Math.max(x0, c - y1); x <= Math.min(x1, c - y0); x += 1.2) {
        const y = c - x;
        const inside = this.at(x, y) < -0.4;
        if (inside && !from) from = [x, y];
        if ((!inside || x + 1.2 > Math.min(x1, c - y0)) && from) {
          // Long runs along a diagonal wall get chopped up.
          if (x - from[0] < 40 && pen.r() < 0.93) pen.flick(from, [x, y], 0.6, 'mid');
          from = null;
        }
      }
    }
  }
}
