/** parts.ts — small drawings reused across the map. */
import { arc, curve, type Pen, type Pt } from './pen';

export const rect = (x0: number, y0: number, x1: number, y1: number): Pt[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];

export function tree(p: Pen, x: number, y: number, s: number) {
  const lobes = 7 + Math.floor(p.r() * 3);
  const edge: Pt[] = [];
  for (let i = 0; i < lobes; i++) {
    const a0 = (i / lobes) * 6.283 - 1.4;
    const a1 = ((i + 1) / lobes) * 6.283 - 1.4;
    const m = (a0 + a1) / 2;
    edge.push(...arc(x + Math.cos(m) * s * 0.7, y + Math.sin(m) * s * 0.62, s * 0.4, s * 0.36, m - 1.5, m + 1.5));
  }
  p.paper(edge);
  p.line([x - s * 0.1, y + s * 0.8], [x - s * 0.13, y + s * 1.6], 1.5);
  p.line([x + s * 0.12, y + s * 0.85], [x + s * 0.16, y + s * 1.58], 1.1);
  const n = Math.floor(edge.length / lobes);
  for (let i = 0; i < lobes; i++) p.stroke(edge.slice(i * n, (i + 1) * n), 1.4, 'dark', 0.5, 0.2);
  for (let i = 0; i < 9; i++) {
    const a = p.j(-0.7, 1.7);
    const r = s * p.j(0.3, 0.92);
    const c: Pt = [x + Math.cos(a) * r, y + Math.sin(a) * r * 0.85];
    p.flick(c, [c[0] - s * 0.24, c[1] + s * 0.2], 0.8, 'mid', 0.25);
  }
  for (let i = 0; i < 6; i++) p.flick([x + s * 0.1 + i * 4, y + s * 1.6], [x + s * 0.5 + i * 5, y + s * 1.6 + p.j(-1, 1)], 0.6, 'mid');
}

export function pine(p: Pen, x: number, y: number, s: number) {
  p.paper([[x, y - s * 1.3], [x + s * 0.55, y + s * 0.8], [x - s * 0.55, y + s * 0.8]]);
  p.line([x, y - s * 1.35], [x, y + s * 1.15], 1.2);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const yy = y - s * 1.2 + t * s * 2;
    const r = s * (0.1 + t * 0.52);
    p.flick([x, yy - s * 0.1], [x - r, yy + r * 0.4], 1.1, 'dark', 0.15);
    p.flick([x, yy - s * 0.1], [x + r, yy + r * 0.4], 1.5, 'dark', 0.15);
    if (i > 2) p.flick([x + r * 0.3, yy], [x + r * 0.8, yy + r * 0.45], 0.8, 'mid');
  }
}

export function books(p: Pen, x0: number, x1: number, y: number, h: number) {
  let x = x0 + 1.5;
  while (x < x1 - 5) {
    const roll = p.r();
    if (roll < 0.06) {
      // lying flat, in a small pile
      let yy = y;
      for (let i = 0; i < 3 && x + 14 < x1; i++) {
        p.poly(rect(x, yy - 3.4, x + p.j(11, 14), yy), 0.7, 'dark', 0.5);
        yy -= 3.6;
      }
      x += 16;
    } else if (roll < 0.11) x += p.j(4, 8);
    else {
      const w = p.j(3, 6.4);
      const t = h * p.j(0.62, 0.95);
      const lean = roll > 0.92 ? p.j(2, 5) : p.j(-0.4, 0.4);
      const b: Pt[] = [[x, y], [x + lean, y - t], [x + w + lean, y - t], [x + w, y]];
      const kind = p.r();
      if (kind < 0.2) p.blot(b, 'dark');
      else {
        p.flick(b[0], b[1], 0.8, 'dark');
        p.flick(b[1], b[2], 0.8, 'dark');
        p.flick(b[2], b[3], 0.8, 'dark');
        if (kind < 0.5) p.hatch(b, 70, 2, 0.45, 'mid');
        else if (kind < 0.8) p.flick([x + lean * 0.7 + 0.6, y - t * 0.72], [x + w + lean * 0.7 - 0.6, y - t * 0.72], 0.8, 'dark');
      }
      x += w + 0.7 + Math.max(0, lean * 0.6);
    }
  }
}

export function tower(p: Pen, cx: number, half: number, base: number, top: number, peak: number) {
  const l = cx - half;
  const r = cx + half;
  p.paper([[l, base], [l, top], [cx, peak], [r, top], [r, base]]);
  p.line([l, top], [l - 2, base], 2.3);
  p.line([r, top], [r + 2, base], 2.8);
  // stone courses, denser toward the shaded side
  for (let y = top + 12; y < base - 4; y += p.j(9, 12)) {
    for (let x = l + 3; x < r - 4; x += p.j(9, 16)) {
      const t = (x - l) / (r - l);
      if (p.r() < 0.25 + t * 0.5) {
        const wd = p.j(6, 11);
        p.flick([x, y + Math.sin(t * 3.14) * 3], [Math.min(r - 1, x + wd), y + Math.sin(t * 3.14) * 3], 0.7, 'mid');
        if (p.r() < 0.5) p.flick([x, y + 1], [x, y + 9], 0.6, 'mid');
      }
    }
  }
  p.hatch([[r - half * 0.55, top + 5], [r, top + 5], [r, base], [r - half * 0.4, base]], 78, 3.4, 0.65, 'mid', 0.9);
  p.hatch([[r - half * 0.28, top + 5], [r, top + 5], [r, base], [r - half * 0.22, base]], 20, 4, 0.6, 'mid', 0.85);
  // eave + cone
  const o = half * 0.28;
  p.stroke(arc(cx, top, half + o, 6, 3.14, 0), 1.8);
  const lean = half * 0.12;
  p.stroke(curve([[l - o, top], [l + half * 0.42, top - (top - peak) * 0.46], [cx + lean, peak]], 10), 2.1, 'dark', 0.8);
  p.stroke(curve([[r + o, top], [r - half * 0.36, top - (top - peak) * 0.46], [cx + lean, peak]], 10), 2.6, 'dark', 0.8);
  for (let y = top - 8; y > peak + 16; y -= 8) {
    const t = (top - y) / (top - peak);
    const hw = (half + o) * (1 - t) * (1 - 0.35 * t);
    for (let x = cx - hw + 2; x < cx + hw - 3; x += 7) {
      const s = (x - cx + hw) / (2 * hw);
      if (p.r() < 0.45 + s * 0.5) p.stroke(arc(x + 3 + lean * t, y - 1, 3.6, 4, 0.1, 3.04), 0.8 + s * 0.5, s > 0.6 ? 'dark' : 'mid', 0.2, 0.6);
    }
  }
  p.hatch([[cx + half * 0.35, top - 3], [r + o - 4, top - 3], [cx + lean + 1, peak + 12]], 70, 3.6, 0.7, 'dark', 0.85);
  p.line([cx + lean, peak + 2], [cx + lean, peak - 20], 1.4);
}

export function slit(p: Pen, x: number, y: number, w: number, h: number) {
  const s: Pt[] = [[x - w, y + h], ...arc(x, y, w, w * 1.5, 3.14, 6.28), [x + w, y + h]];
  p.paper(s);
  p.blot(s.map(([a, b]) => [x + (a - x) * 0.72, y + (b - y) * 0.9 + 1] as Pt), 'dark');
  p.stroke(s, 1.4, 'dark', 0.4);
  p.line([x - w - 2, y + h], [x + w + 3, y + h], 1.6);
}

export function owl(p: Pen, x: number, y: number, s = 1) {
  const body = arc(x, y - 8 * s, 5.5 * s, 8 * s, 0, 6.28);
  p.paper(body);
  p.stroke(body, 1.4, 'dark', 0.2);
  p.flick([x - 5 * s, y - 13 * s], [x - 5 * s, y - 18 * s], 1.3, 'dark');
  p.flick([x + 5 * s, y - 13 * s], [x + 5 * s, y - 18 * s], 1.3, 'dark');
  p.dot([x - 2.2 * s, y - 11 * s], 1.3 * s);
  p.dot([x + 2.2 * s, y - 11 * s], 1.3 * s);
  p.flick([x, y - 9.5 * s], [x, y - 7 * s], 1, 'dark');
  for (let i = -1; i < 2; i++) p.flick([x + i * 2.4 * s, y - 5 * s], [x + i * 2.4 * s, y - 2 * s], 0.8, 'mid');
}

export function smoke(p: Pen, x: number, y: number, h: number) {
  for (const [dx, k] of [[0, 1], [5, 0.75], [-4, 0.6]] as const)
    p.stroke(curve([[x + dx, y], [x + 8 + dx, y - h * 0.3], [x - 4 + dx, y - h * 0.6], [x + 9 + dx * 2, y - h * k]], 10), 1.1 * k, 'mid', 1);
}

export function chimney(p: Pen, x: number, foot: number, top: number, w = 20) {
  p.paper([[x - w / 2, foot], [x - w / 2 - 3, top], [x + w / 2 - 2, top - 2], [x + w / 2, foot]]);
  p.line([x - w / 2, foot], [x - w / 2 - 3, top], 1.6);
  p.line([x + w / 2, foot], [x + w / 2 - 2, top - 2], 2);
  p.poly(rect(x - w / 2 - 6, top - 6, x + w / 2 + 2, top), 1.4, 'dark', 1);
  for (let y = top + 7; y < foot - 3; y += 7) p.flick([x - w / 2 + p.j(1, 5), y], [x + p.j(-2, 5), y - 0.5], 0.7, 'mid');
  p.hatch([[x + 1, top], [x + w / 2 - 2, top], [x + w / 2, foot], [x + 2, foot]], 60, 3, 0.7, 'mid');
}

/** Rows of scalloped tiles, sparse where the light falls. */
export function tiles(p: Pen, x0: number, x1: number, y0: number, y1: number, inset: number, size = 8) {
  const rows = Math.floor((y1 - y0) / (size * 0.9));
  for (let r = 0; r < rows; r++) {
    const y = y1 - 2 - r * size * 0.9;
    const t = (y1 - y) / (y1 - y0);
    const a = x0 + inset * t;
    const b = x1 - inset * t;
    for (let x = a + (r % 2) * size * 0.5; x < b - size; x += size) {
      const s = (x - a) / (b - a);
      if (p.r() > 0.25 + s * 0.85) continue;
      p.stroke(arc(x + size / 2, y - 1, size * 0.5, size * 0.52, 0.1, 3.04), 0.7 + s * 0.6, s > 0.6 ? 'dark' : 'mid', 0.15, 0.6);
    }
  }
}
