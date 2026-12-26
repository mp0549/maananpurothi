/** places.ts — every home page destination, where it stands, and who walks by. */
import mapData from '@/data/map.json';
import hero from '@/data/hero.json';
import { curve, noise, type Pt } from './pen';

export const VIEW = { w: 1600, h: 1000 };

/** The whole survey leans and sags together, so nothing is quite square. */
export const warp = ([x, y]: Pt): Pt => [
  x + noise(y / 170 + 3) * 5 + noise(x / 90 + 60) * 1.6,
  y + noise(x / 210 + 9) * 6 + noise(y / 95 + 31) * 1.6,
];

export interface Place {
  id: string;
  name: string;
  /** Plain-English nav label, shown small under the place name. */
  label?: string;
  desc?: string;
  href: string;
  external: boolean;
  /** Centre of the drawing's base. */
  at: Pt;
  /** Hover area around `at`: half width, height. */
  size: [number, number];
  /** Emphasis: above 1 is larger with a bolder sign, below 1 recedes. */
  scale?: number;
}
type Spot = Pick<Place, 'at' | 'size' | 'scale'>;

const stand: Record<string, Spot> = {
  owlery: { at: [200, 226], size: [74, 176], scale: 0.8 },
  about: { at: [186, 590], size: [146, 245], scale: 1.3 },
  garden: { at: [290, 874], size: [140, 150] },
  codex: { at: [1010, 338], size: [150, 215] },
  portfolio: { at: [1420, 232], size: [95, 150] },
  now: { at: [1400, 588], size: [168, 236], scale: 1.27 },
  lab: { at: [1390, 880], size: [80, 210] },
};
const links: Record<string, Spot> = {
  GitHub: { at: [500, 276], size: [58, 118], scale: 0.7 },
  Email: { at: [800, 912], size: [45, 80] },
};

export const places: Place[] = [
  ...mapData.map((d) => ({ ...d, ...stand[d.id] })),
  ...hero.connect
    .filter((c) => links[c.label])
    .map((c) => ({ id: c.label.toLowerCase(), name: c.label, href: c.href, external: c.external, ...links[c.label] })),
];

/** People (and one cat) on the move. Friends could join here; see README.md. */
const route = (pts: Pt[]) =>
  'M' + curve(pts, 14).map(warp).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

export const walkers = [
  { name: 'you', gait: 'foot', start: 0.05, d: route([[318, 634], [440, 630], [560, 636], [700, 630], [850, 636], [990, 630], [1080, 628], [1090, 590], [1090, 500], [1088, 420], [1050, 372], [1012, 350]]) },
  { name: 'Maanan', gait: 'foot', start: 0.3, d: route([[1236, 634], [1150, 638], [1040, 630], [960, 640], [800, 634], [660, 640], [650, 668], [650, 700], [690, 724]]) },
  { name: '', gait: 'paw', start: 0.4, d: route([[470, 720], [430, 770], [392, 800], [330, 700], [360, 660], [440, 640], [590, 628], [610, 596], [600, 540], [575, 480], [560, 430], [558, 354], [440, 350], [330, 346], [318, 290]]) },
] as const;
