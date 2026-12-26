/**
 * ink-in.ts — draws the map one pen stroke at a time.
 *
 * The map's strokes are filled shapes, so they can't use the dash-offset trick.
 * But they are stored in the order they were drawn, so replaying them onto a
 * canvas *is* drawing the map. Each stroke is painted once and left alone, which
 * keeps every frame cheap. The real SVG takes over at the end.
 */
const FILL = '#2a1809';
const PAPER = '#f1e4c6';
/** Destinations sit on brighter paper; must match .art .paper in the page. */
const LIT = '#fff9e8';
const LIT_QUIET = '#f8eed3';
const ALPHA: Record<string, number> = { dark: 0.94, mid: 0.68, faint: 0.42 };

interface Stroke { d: string; paper: boolean; fill: string; alpha: number; at: number }
interface Layer { ctx: CanvasRenderingContext2D; el: HTMLCanvasElement; strokes: Stroke[]; next: number }

const HEART = [780, 540]; // the great hall: ink spreads from here
const REACH = 900;
const START = /^M\s*(-?\d+)\s*(-?\d+)/;

export class InkIn {
  private layers: Layer[] = [];
  private host: HTMLElement;
  private signs: { el: SVGElement; at: number }[] = [];

  constructor(private svg: SVGSVGElement) {
    this.host = svg.parentElement!;
    this.host.classList.add('inking');

    const ground = this.collect([...svg.querySelectorAll<SVGPathElement>('.ground path')]);
    this.timeGround(ground);

    const art: Stroke[] = [];
    svg.querySelectorAll<SVGAElement>('a.place').forEach((a) => {
      const quiet = !!a.querySelector('.quiet');
      const strokes = this.collect([...a.querySelectorAll<SVGPathElement>('.art path')], quiet, quiet ? LIT_QUIET : LIT);
      const hit = a.querySelector('rect')!.getBBox();
      const far = Math.hypot(hit.x + hit.width / 2 - HEART[0], hit.y + hit.height / 2 - HEART[1]) / REACH;
      const from = 0.16 + far * 0.34;
      // In the order they were drawn: foundations first, details last.
      strokes.forEach((s, i) => (s.at = from + 0.34 * (i / strokes.length)));
      art.push(...strokes);
      this.signs.push({ el: a.querySelector<SVGElement>('.sign')!, at: from + 0.27 });
    });
    this.signs.push({ el: svg.querySelector<SVGElement>('.title')!, at: 0.8 });

    art.sort((a, b) => a.at - b.at);
    this.layers = [this.layer(ground, 'ink-ground'), this.layer(art, 'ink-art')];
  }

  /** Split batched marks back into single strokes. */
  private collect(paths: SVGPathElement[], quiet = false, sheet = PAPER): Stroke[] {
    const out: Stroke[] = [];
    for (const path of paths) {
      const tone = path.classList[0];
      const paper = tone === 'paper';
      const alpha = quiet && tone === 'dark' ? 0.74 : ALPHA[tone] ?? 1;
      for (const d of path.getAttribute('d')!.split(/(?=M)/)) out.push({ d, paper, fill: paper ? sheet : FILL, alpha, at: 0 });
    }
    return out;
  }

  /** Ink spreads outward, but nothing is drawn before the paper it sits on. */
  private timeGround(strokes: Stroke[]) {
    const knocked: { x: number; y: number; i: number; at: number }[] = [];
    strokes.forEach((s, i) => {
      const m = START.exec(s.d);
      const x = m ? +m[1] / 10 : HEART[0];
      const y = m ? +m[2] / 10 : HEART[1];
      s.at = 0.72 * Math.min(1, Math.hypot(x - HEART[0], (y - HEART[1]) * 1.25) / REACH) + 0.2 * (i / strokes.length);
      for (let k = knocked.length - 1; k >= 0 && i - knocked[k].i < 90; k--) {
        const q = knocked[k];
        if (Math.abs(q.x - x) < 70 && Math.abs(q.y - y) < 70 && s.at <= q.at) s.at = q.at + 0.0001;
      }
      if (s.paper) knocked.push({ x, y, i, at: s.at });
    });
    strokes.sort((a, b) => a.at - b.at);
  }

  private layer(strokes: Stroke[], cls: string): Layer {
    const el = document.createElement('canvas');
    el.className = cls;
    const frame = this.svg.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    el.width = Math.round(frame.width * dpr);
    el.height = Math.round(frame.height * dpr);
    Object.assign(el.style, { width: `${frame.width}px`, height: `${frame.height}px` });
    // Under the grain, so bare paper is indistinguishable from the sheet.
    this.host.insertBefore(el, this.host.querySelector('.map-grain'));
    const ctx = el.getContext('2d')!;
    const m = this.svg.getScreenCTM()!;
    ctx.setTransform((m.a * dpr) / 10, 0, 0, (m.d * dpr) / 10, (m.e - frame.left) * dpr, (m.f - frame.top) * dpr);
    return { ctx, el, strokes, next: 0 };
  }

  draw(progress: number) {
    // Starts eagerly, eases into the last strokes.
    const p = 1 - (1 - Math.min(1, progress)) ** 1.35;
    for (const l of this.layers) {
      while (l.next < l.strokes.length && l.strokes[l.next].at <= p) {
        const s = l.strokes[l.next++];
        l.ctx.globalAlpha = s.paper ? 1 : s.alpha;
        l.ctx.fillStyle = s.fill;
        l.ctx.fill(new Path2D(s.d));
      }
    }
    for (const s of this.signs) if (p >= s.at) s.el.classList.add('shown');
  }

  /** Hand over to the real map. Safe at any moment. */
  finish() {
    this.host.classList.remove('inking');
    this.signs.forEach((s) => s.el.classList.remove('shown'));
    this.layers.forEach((l) => l.el.remove());
    this.layers = [];
  }
}
