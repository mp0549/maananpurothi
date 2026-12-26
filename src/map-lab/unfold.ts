/**
 * unfold.ts — the clock behind Unfold.astro.
 * `pose(t)` is a pure function of time: every fold, shadow and word is derived
 * from it, so it can be scrubbed, skipped or replayed without leftovers.
 */
import { InkIn } from './ink-in';

const root = document.documentElement;
const box = document.querySelector<HTMLElement>('#unfold')!;
const one = <T extends Element = HTMLElement>(s: string) => box.querySelector<T & HTMLElement>(s)!;
const all = <T extends Element = HTMLElement>(s: string) => [...box.querySelectorAll<T & HTMLElement>(s)];

const clamp = (n: number) => Math.min(1, Math.max(0, n));
/** Progress through [from, from + len]. */
const span = (t: number, from: number, len: number) => clamp((t - from) / len);
const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2);
const out = (x: number) => 1 - (1 - x) ** 3;
/** Stiff paper: accelerates over the top, overshoots flat, settles. */
const flop = (x: number) => {
  if (x >= 1) return 1;
  const e = inOut(clamp(x / 0.8));
  return e - (x > 0.62 ? Math.sin(((x - 0.62) / 0.38) * Math.PI * 2) * 0.012 * (1 - x) * 2.6 : 0);
};

interface Beats {
  words: number; wordGap: number; crack: number;
  right: number; left: number; doors: number;
  foot: number; top: number; flaps: number;
  ink: number; inkLen: number;
}
const FIRST: Beats = { words: 650, wordGap: 420, crack: 2750, right: 3080, left: 3230, doors: 1000, foot: 3900, top: 4060, flaps: 900, ink: 4950, inkLen: 3000 };
const AGAIN: Beats = { words: -2000, wordGap: 0, crack: 520, right: 700, left: 800, doors: 760, foot: 1260, top: 1360, flaps: 680, ink: 2020, inkLen: 1700 };

const rig = one('.paper-rig');
const shadow = one('.shadow');
const desk = one('.desk');
const stage = one('.stage');
const skip = one('.skip');
const cols = { left: one('.col.left'), right: one('.col.right') };
const flaps = all('.cell.top, .cell.foot').map((el) => ({
  el, foot: el.classList.contains('foot'),
  front: el.querySelector<HTMLElement>('.front > .shade')!, back: el.querySelector<HTMLElement>('.back > .shade')!,
}));
const doors = (['left', 'right'] as const).map((side) => ({
  side, el: cols[side],
  front: cols[side].querySelector<HTMLElement>('.body > .front > .shade')!, back: cols[side].querySelector<HTMLElement>('.body > .back > .shade')!,
}));
const midShade = one('.col.mid .body > .front > .shade');
const covers = all('.cover').map((c) => ({
  words: [...c.querySelectorAll<HTMLElement>('p')], seal: c.querySelector<SVGElement>('.seal')!, crack: c.querySelector<SVGPathElement>('.crack')!,
}));

function pose(t: number, b: Beats) {
  const r = flop(span(t, b.right, b.doors));
  const l = flop(span(t, b.left, b.doors));
  const f = flop(span(t, b.foot, b.flaps));
  const u = flop(span(t, b.top, b.flaps));
  const open = (r + l) / 2;
  const tall = (f + u) / 2;

  // Arrives with a little drop, then the camera pulls back as it grows.
  const land = out(span(t, 60, 520));
  const portrait = innerHeight > innerWidth;
  const near = portrait ? 1.5 : 1.12;
  const mid = portrait ? 0.92 : 0.9;
  const scale = near + (mid - near) * inOut(clamp(open * 1.15)) + (1 - mid) * inOut(tall);
  const shiver = Math.sin(t / 17) * 1.6 * Math.sin(span(t, b.crack - 40, 260) * Math.PI);
  const still = (1 - open) * land;
  rig.style.transform = `translate3d(${shiver}px, ${(1 - land) * -46}px, 0) scale(${scale * (1 + (1 - land) * 0.09)}) rotateZ(${-1.4 * still}deg) rotateX(${7 * (1 - tall) * land}deg)`;
  rig.style.opacity = String(span(t, 60, 260));

  // Everything flat sits in the shade of the flaps still leaning over it.
  const under = 0.12 * Math.sin(Math.PI * clamp(tall));
  for (const d of doors) {
    const p = d.side === 'left' ? l : r;
    const sign = d.side === 'left' ? 1 : -1;
    const angle = 179 * (1 - p);
    // Lifted a hair off the folds beneath, as thickness would.
    d.el.style.transform = `translateZ(${12 * clamp(1 - p)}px) rotateY(${sign * angle}deg)`;
    // Light comes from the upper left: the right door shades itself longer.
    const lit = Math.sin((angle * Math.PI) / 180);
    d.front.style.opacity = String(clamp(lit * (d.side === 'left' ? 0.5 : 0.34) + under));
    d.back.style.opacity = String(clamp(lit * (d.side === 'left' ? 0.22 : 0.46)));
  }
  for (const k of flaps) {
    const p = k.foot ? f : u;
    const angle = 179 * (1 - p);
    k.el.style.transform = `translateZ(${3 * clamp(1 - p)}px) rotateX(${(k.foot ? 1 : -1) * angle}deg)`;
    const lit = Math.sin((angle * Math.PI) / 180);
    k.front.style.opacity = String(clamp(lit * (k.foot ? 0.24 : 0.5)));
    k.back.style.opacity = String(clamp(0.05 + lit * (k.foot ? 0.42 : 0.2)));
  }
  midShade.style.opacity = String(clamp(0.3 * (1 - open) + under));

  shadow.style.transform = `translate(${10 + 8 * open}px, ${20 + 10 * Math.sin(open * Math.PI)}px) scale(${scale * (1 + open)}, ${scale * (1 + tall)})`;
  shadow.style.opacity = String(land);

  for (const c of covers) {
    c.words.forEach((w, i) => {
      const k = span(t, b.words + i * b.wordGap, i === 3 ? 760 : 520);
      w.style.opacity = String(k);
      w.style.filter = k < 1 && k > 0 ? `blur(${(1 - out(k)) * 5}px)` : '';
    });
    c.crack.style.strokeDashoffset = String(1 - out(span(t, b.crack, 240)));
  }

  desk.style.opacity = String(span(t, 0, 320));
  skip.style.opacity = String(0.75 * span(t, 700, 500) * (1 - span(t, b.top, 400)));
}

let frame = 0;
let ink: InkIn | null = null;
let playing = false;
let away = false;
document.addEventListener('visibilitychange', () => {
  if (document.hidden) away = true;
});

function finish() {
  if (!playing) return;
  playing = false;
  cancelAnimationFrame(frame);
  box.removeEventListener('click', finish);
  document.removeEventListener('keydown', onKey);
  removeEventListener('resize', onResize);
  ink?.finish();
  ink = null;
  document.querySelector<HTMLElement>('.sheet')!.inert = false;
  root.classList.remove('unfolding');
  root.dataset.archivesState = 'map';
  stage.style.visibility = desk.style.visibility = '';
  document.dispatchEvent(new CustomEvent('archives:unfolded'));
}
/** The drawing is sized to the window, so a new width means going straight to
    the map. Height alone changes whenever a phone's address bar hides. */
let width = 0;
function onResize() {
  if (innerWidth !== width) finish();
}
function onKey(e: KeyboardEvent) {
  if (!['Escape', 'Enter', ' '].includes(e.key)) return;
  e.preventDefault();
  finish();
}

async function play(first: boolean) {
  if (playing) return;
  playing = true;
  const b = first ? FIRST : AGAIN;
  root.classList.add('unfolding');
  root.dataset.archivesState = 'intro';
  document.querySelector<HTMLElement>('.sheet')!.inert = true;
  pose(0, b);
  box.addEventListener('click', finish);
  document.addEventListener('keydown', onKey);
  width = innerWidth;
  addEventListener('resize', onResize);

  // Words must not arrive in a fallback face, but never wait long for them.
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]);
  if (!playing) return;
  ink = new InkIn(document.querySelector<SVGSVGElement>('.sheet svg')!);

  let start = 0;
  let last = 0;
  let patience = 1200;
  const tick = (now: number) => {
    if (!start) start = last = now;
    // Carry on from here after a hidden tab or a brief stall, instead of jumping.
    // Stalls are only forgiven so far: a slow device gets fewer frames, not a
    // longer wait.
    const gap = now - last;
    if (away) start += gap;
    else if (gap > 120 && patience > 0) {
      const pardon = Math.min(gap - 16, patience);
      patience -= pardon;
      start += pardon;
    }
    away = false;
    last = now;
    const t = now - start;
    if (t < b.ink) pose(t, b);
    else {
      if (stage.style.visibility !== 'hidden') {
        // The sheet is flat and identical to the page beneath: swap them.
        pose(b.ink, b);
        stage.style.visibility = desk.style.visibility = 'hidden';
      }
      ink!.draw((t - b.ink) / b.inkLen);
      if (t > b.ink + b.inkLen) return finish();
    }
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
}

if (root.classList.contains('unfolding')) {
  let first = true;
  try {
    first = !localStorage.getItem('archives-visited');
    localStorage.setItem('archives-visited', '1');
  } catch {}
  history.replaceState(null, '', location.pathname);
  play(first);
}

// Dev only: hold any frame, e.g. __unfold(3400), to inspect it.
if (import.meta.env.DEV) {
  (window as any).__unfold = (t: number, first = true) => {
    root.classList.add('unfolding');
    pose(t, first ? FIRST : AGAIN);
  };
}
