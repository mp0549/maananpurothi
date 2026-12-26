/** grounds.ts — everything between the destinations: plan, woods, lakes, roads. */
import { Pen, Walls, arc, curve, noise, type Pt } from './pen';
import { pine, rect, tree } from './parts';
import { places, warp } from './places';

const p = new Pen(1893);
p.warp = warp;

/* ── Lakes, with a neck of land between them ──────────────────────────── */
function lake(shore: Pt[]) {
  const c = curve([...shore, shore[0]], 12);
  p.stroke(c, 1.9, 'dark', 1.2);
  // Water lines hug the shore, fading as they leave it.
  const cx = shore.reduce((s, q) => s + q[0], 0) / shore.length;
  const cy = shore.reduce((s, q) => s + q[1], 0) / shore.length;
  for (const [k, tone] of [[0.93, 'mid'], [0.85, 'mid'], [0.75, 'faint']] as const) {
    const ring = c.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k] as Pt);
    for (let i = 0; i + 9 < ring.length; i += 11) if (p.r() < 0.85) p.stroke(ring.slice(i, i + 10), 0.8, tone, 0.6);
  }
  for (let i = 0; i < 9; i++) {
    const x = cx + p.j(-60, 60);
    const y = cy + p.j(-14, 14);
    p.stroke(curve([[x, y], [x + 6, y - 3], [x + 12, y], [x + 18, y - 3], [x + 24, y]], 5), 0.8, 'mid', 0.3);
  }
}
lake([[520, 912], [580, 876], [660, 884], [724, 872], [762, 908], [744, 958], [680, 980], [600, 968], [540, 962]]);
lake([[842, 918], [890, 874], [970, 884], [1060, 862], [1150, 886], [1176, 934], [1110, 974], [990, 966], [900, 980], [856, 956]]);
// a rowing boat
p.paper(arc(1050, 918, 22, 8, 0, 3.14));
p.stroke(arc(1050, 918, 22, 9, 0, 3.14), 1.6);
p.line([1027, 918], [1073, 917], 1.4);
p.line([1040, 912], [1024, 930], 1.1);
p.line([1060, 912], [1078, 928], 1.1);

/* ── Floor plan ───────────────────────────────────────────────────────── */
const w = new Walls();
// The long corridor from the round tower in the west to the east doors.
w.wall([[322, 610], [1236, 610]], 11).wall([[322, 656], [1236, 656]], 11);
w.room(640, 424, 920, 610, 13); // great hall
w.room(430, 452, 540, 610, 9); // music room
w.wall([[540, 452], [640, 452]], 9); // chess room shares both sides
w.room(920, 440, 1068, 520, 9);
w.wall([[1068, 520], [1068, 610]], 9);
w.wall([[1068, 440], [1068, 362]], 9).wall([[1112, 362], [1112, 470]], 9);
w.room(1112, 470, 1212, 610, 14); // the locked wing
w.wall([[430, 656], [430, 752], [560, 752]], 9);
w.room(560, 656, 744, 800, 11); // kitchens
w.round(808, 728, 46, 10); // stair tower
w.room(872, 656, 1056, 808, 9); // training yard
w.wall([[1056, 766], [1168, 766], [1168, 656]], 9);
w.wall([[1108, 656], [1108, 766]], 7);
// A crooked way up to the owls.
w.wall([[540, 452], [540, 368], [300, 368], [300, 282]], 7).wall([[576, 452], [576, 332], [336, 332], [336, 276]], 7);
// A passage that gives up.
w.wall([[430, 500], [372, 500], [372, 432]], 7).wall([[430, 532], [340, 532], [340, 440]], 7);
// Hedge maze.
w.room(676, 220, 852, 368, 5).room(700, 242, 828, 346, 4).room(724, 264, 804, 324, 4);
w.wall([[676, 294], [700, 294]], 4).wall([[764, 220], [764, 242]], 4).wall([[804, 294], [828, 294]], 4).wall([[764, 346], [764, 324]], 4);

w.gap(480, 610, 22, 22).gap(590, 610, 22, 22).gap(700, 610, 26, 24).gap(860, 610, 26, 24);
w.gap(1090, 610, 32, 24).gap(990, 520, 22, 18).gap(1030, 610, 22, 22).gap(1068, 482, 18, 22).gap(558, 452, 27, 18);
w.gap(490, 656, 22, 22).gap(650, 656, 26, 22).gap(808, 656, 28, 22).gap(808, 688, 28, 24).gap(930, 656, 24, 22).gap(1082, 656, 22, 22).gap(1140, 656, 22, 22);
w.gap(460, 752, 24, 20).gap(430, 516, 20, 26).gap(1168, 720, 20, 24).gap(560, 720, 22, 22).gap(964, 808, 40, 20);
w.gap(726, 368, 14, 14).gap(790, 346, 12, 12).gap(724, 300, 12, 14).gap(690, 232, 0, 0);
w.ink(p, [290, 214, 1250, 830], 1.8);

/* Flagstones */
for (let x = 336; x < 1230; x += p.j(18, 30)) {
  if (p.r() < 0.5) p.flick([x, 617], [x + p.j(-2, 2), 617 + p.j(7, 14)], 0.5, 'faint');
  if (p.r() < 0.5) p.flick([x, 649], [x + p.j(-2, 2), 649 - p.j(5, 12)], 0.5, 'faint');
  if (p.r() < 0.3) p.flick([x, 633], [x + p.j(12, 28), 633 + p.j(-3, 3)], 0.5, 'faint');
}
/* Door leaves */
for (const [x, y, d] of [[469, 604, -1], [579, 604, -1], [479, 662, 1], [637, 662, 1], [918, 662, 1], [1071, 662, 1], [1019, 604, -1]] as const) {
  p.stroke(arc(x, y, 20, 20 * d, 0, 1.4), 0.7, 'faint', 0.3);
  p.line([x, y], [x + 4, y + 20 * d], 1.2, 'mid', 0);
}

/* Great hall: four long tables, one high one, columns, a hearth. */
for (const y of [478, 506, 534, 562]) {
  p.poly(rect(672, y, 856, y + 9), 1.1, 'dark', 2);
  for (let x = 680; x < 852; x += p.j(9, 14)) {
    p.dot([x, y - 4], 1.2, 'mid');
    p.dot([x + 3, y + 13], 1.2, 'mid');
    if (p.r() < 0.4) p.circle(x, y + 4.5, 2.2, 0.7, 'mid');
  }
}
p.poly(rect(880, 470, 892, 576), 1.3, 'dark', 2);
for (const x of [672, 718, 764, 810, 856]) for (const y of [446, 592]) p.circle(x, y, 4.5, 1.2);
p.hatch(rect(652, 498, 662, 548), 30, 3, 0.8, 'dark');

/* Music room: a grand piano and a guitar. */
const piano: Pt[] = curve([[448, 470], [448, 512], [462, 522], [482, 514], [494, 494], [512, 486], [512, 470]], 8);
p.stroke(piano, 1.7);
p.line([448, 470], [512, 470], 1.8);
p.line([448, 463], [512, 463], 1.1);
for (let x = 451; x < 512; x += 3.6) p.flick([x, 463], [x, 470], 0.6, 'dark');
p.hatch(piano, 65, 5, 0.6, 'mid');
p.circle(480, 540, 5, 1);
p.stroke(curve([[494, 590], [484, 584], [488, 574], [496, 570], [494, 562], [502, 556], [510, 562], [508, 570], [516, 576], [514, 588], [504, 592], [494, 590]], 8), 1.5, 'dark', 0.3);
p.circle(502, 573, 3.4, 1.1);
p.line([503, 558], [508, 530], 2.6);
p.line([506, 530], [511, 530], 3);

/* Chess: a game left mid-move. */
p.poly(rect(564, 510, 612, 558), 1.6);
for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) if ((i + k) % 2) p.hatch(rect(564 + i * 6, 510 + k * 6, 570 + i * 6, 516 + k * 6), 45, 1.7, 0.6, 'mid', 1);
for (const [i, k] of [[1, 6], [2, 5], [4, 4], [6, 7], [3, 3], [5, 2], [6, 1], [2, 0]]) p.dot([567 + i * 6, 513 + k * 6], 2);
p.circle(588, 496, 6, 1.1);
p.stroke(arc(600, 576, 7, 6, 0.4, 5.2), 1.2); // one chair pushed back

/* Kitchens: range, wok, tin, sacks, and a pot that feeds a very long pipe. */
p.poly(rect(578, 770, 672, 792), 1.4);
for (const x of [592, 656]) p.circle(x, 781, 7, 1, 'mid');
p.paper(arc(624, 778, 15, 13, 0, 6.28));
p.circle(624, 778, 14, 1.8);
p.circle(624, 778, 9, 0.8, 'mid');
p.line([635, 770], [652, 757], 2.4);
for (let i = 0; i < 9; i++) p.flick([624 + p.j(-7, 7), 778 + p.j(-6, 6)], [624 + p.j(-7, 7), 778 + p.j(-6, 6)], 0.8, 'dark');
p.poly(rect(596, 700, 650, 726), 1.3);
p.circle(612, 713, 9.5, 1.3);
for (const [dx, dy] of [[-3.6, -2.5], [3.4, -2.8], [0, 4]]) {
  p.dot([612 + dx, 713 + dy], 3.3);
  p.paper(arc(612 + dx, 713 + dy, 1.5, 1.5, 0, 6.28));
}
for (let i = 0; i < 4; i++) p.flick([628 + i * 5, 706], [630 + i * 5, 720], 0.8, 'mid');
for (const [x, y] of [[572, 676], [584, 684], [572, 692]]) p.circle(x, y, 6, 1, 'mid');
p.circle(716, 690, 12, 1.7);
p.hatch(arc(716, 690, 9, 9, 0, 6.28), 45, 2.2, 0.8, 'dark', 1);
// the pipe
const pipe: Pt[] = [[728, 688], [756, 688], [756, 822], [1224, 822], [1224, 552], [1266, 552]];
for (let i = 0; i + 1 < pipe.length; i++) {
  const [a, b] = [pipe[i], pipe[i + 1]];
  const flat = a[1] === b[1];
  p.line(flat ? [a[0], a[1] - 2.6] : [a[0] - 2.6, a[1]], flat ? [b[0], b[1] - 2.6] : [b[0] - 2.6, b[1]], 1, 'dark', 1);
  p.line(flat ? [a[0], a[1] + 2.6] : [a[0] + 2.6, a[1]], flat ? [b[0], b[1] + 2.6] : [b[0] + 2.6, b[1]], 1.2, 'dark', 1);
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 62));
  for (let k = 1; k < n; k++) {
    const x = a[0] + ((b[0] - a[0]) * k) / n;
    const y = a[1] + ((b[1] - a[1]) * k) / n;
    p.flick(flat ? [x, y - 5] : [x - 5, y], flat ? [x, y + 5] : [x + 5, y], 1.8, 'dark');
  }
  if (i) p.circle(a[0], a[1], 4.6, 1.3);
}
for (let i = 0; i < 3; i++) p.dot([1008 + i, 831 + i * 5], 1.5 - i * 0.3);

/* Stair tower */
for (let a = 0.2; a < 5.9; a += 0.36) p.flick([808 + Math.cos(a) * 9, 728 + Math.sin(a) * 9], [808 + Math.cos(a + 0.2) * 40, 728 + Math.sin(a + 0.2) * 40], 0.9, a < 3 ? 'dark' : 'mid');
p.circle(808, 728, 8, 1.3);

/* Training yard: a mat, and half a court. */
p.poly(rect(888, 688, 954, 754), 1.4);
p.poly(rect(897, 697, 945, 745), 0.9, 'mid');
for (const y of [712, 730]) p.line([897, y], [945, y], 0.6, 'faint');
p.stroke(curve([[904, 772], [916, 766], [928, 774], [944, 768], [936, 778], [926, 772], [918, 782]], 6), 1.8);
p.poly(rect(974, 676, 1046, 796), 1.1, 'mid');
p.stroke(arc(1010, 796, 30, 52, 3.14, 6.28), 1, 'mid');
p.poly(rect(998, 762, 1022, 796), 0.9, 'mid');
p.line([1000, 790], [1020, 790], 1.9);
p.circle(1010, 784, 5, 1.4);
p.circle(988, 706, 5.5, 1.3);
p.flick([983, 704], [993, 708], 0.8, 'dark');
p.flick([989, 700], [987, 712], 0.8, 'dark');

/* Study, map room, stores */
p.poly(rect(938, 456, 984, 474), 1.1, 'mid');
p.circle(960, 484, 5, 1, 'mid');
for (let i = 0; i < 4; i++) {
  p.poly(rect(1000 + i * 15, 452, 1009 + i * 15, 500), 0.9, 'mid', 1);
  p.hatch(rect(1000 + i * 15, 452, 1009 + i * 15, 500), 0, 4, 0.5, 'mid');
}
p.stroke(arc(972, 566, 26, 18, 0, 6.4), 1.2);
for (let i = 0; i < 6; i++) p.circle(972 + Math.cos(i * 1.05) * 34, 566 + Math.sin(i * 1.05) * 26, 4.2, 0.9, 'mid');
p.hatch(rect(1020, 534, 1058, 552), 90, 4, 0.6, 'mid');
p.poly(rect(446, 676, 470, 740), 1, 'mid');
p.hatch(rect(446, 676, 470, 740), 0, 5, 0.6, 'mid');
for (let i = 0; i < 4; i++) {
  p.line([516 + i * 9, 688], [517 + i * 9, 722], 0.9);
  for (let k = -1; k < 2; k++) p.flick([517 + i * 9, 721], [517 + i * 9 + k * 3, 735], 0.8, 'dark');
}
p.circle(1082, 724, 14, 1.2);
p.stroke(arc(1082, 724, 14, 5, 0, 6.3), 0.7, 'mid');
p.stroke(arc(1082, 724, 5, 14, 0, 6.3), 0.7, 'mid');
for (let i = 0; i < 3; i++) p.poly(rect(1120, 680 + i * 26, 1138, 698 + i * 26), 1, 'mid');

/* The room with far too many locks. */
for (let i = 0; i < 6; i++) {
  const y = 492 + i * 19;
  p.paper(rect(1102, y, 1116, y + 10));
  p.poly(rect(1102, y, 1114, y + 9), 1.3, 'dark', 0.5);
  p.stroke(arc(1108, y, 4, 5, 3.14, 6.28), 1.4, 'dark', 0.1);
  p.dot([1108, y + 4.5], 1.3);
}
for (const [x, y, s] of [[1134, 490, 22], [1166, 494, 28], [1140, 532, 26], [1176, 540, 20], [1150, 572, 24]]) {
  p.poly(rect(x, y, x + s, y + s * 0.8), 1.1, 'mid', 1);
  p.flick([x, y], [x + s, y + s * 0.8], 0.7, 'mid');
  p.flick([x + s, y], [x, y + s * 0.8], 0.7, 'mid');
}
/* Middle of the maze; foliage on the hedges. */
p.circle(764, 294, 9, 1.3);
p.circle(764, 294, 4, 1, 'mid');
for (let i = 0; i < 120; i++) {
  const x = p.j(676, 852);
  const y = p.j(220, 368);
  if (w.at(x, y) < 3 && w.at(x, y) > -3) p.stroke(arc(x, y, 3, 2.6, 2.6, 6.6), 0.8, 'mid', 0.1);
}
/* Something small, asleep in a warm spot. */
p.stroke(curve([[850, 456], [842, 450], [832, 452], [828, 460], [834, 467], [846, 467], [851, 460], [846, 455], [838, 458]], 7), 1.7, 'dark', 0.2);
p.flick([832, 453], [830, 448], 1.3, 'dark');
p.flick([836, 451], [836, 446], 1.3, 'dark');

/* ── Roads ────────────────────────────────────────────────────────────── */
const roads: Pt[] = [];
function lane(pts: Pt[], half: number) {
  const c = curve(pts, 12);
  roads.push(...c);
  for (const side of [-1, 1])
    for (let i = 0; i + 7 < c.length; i += 8) {
      if (p.r() > 0.9) continue;
      p.stroke(
        c.slice(i, i + 8).map(([x, y], k) => {
          const a = c[Math.max(0, i + k - 1)];
          const b = c[Math.min(c.length - 1, i + k + 1)];
          const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
          return [x - ((b[1] - a[1]) / l) * side * half, y + ((b[0] - a[0]) / l) * side * half] as Pt;
        }),
        1.1, 'mid', 0.7
      );
    }
}
lane([[1130, 380], [1180, 396], [1240, 372], [1290, 330], [1360, 320], [1404, 300]], 7);
lane([[1178, 720], [1230, 732], [1270, 780], [1300, 850], [1340, 872]], 7);
lane([[460, 764], [452, 796], [428, 830]], 7);
lane([[964, 836], [900, 850], [830, 850], [806, 868]], 7);
lane([[800, 958], [806, 980], [800, 1010]], 9);
lane([[596, 296], [634, 330], [668, 372], [724, 384]], 6);
// A trail for walking, not for getting anywhere.
const trail = curve([[120, 640], [66, 690], [96, 760], [40, 820], [80, 900], [150, 950], [250, 962], [360, 950], [470, 968]], 14);
for (let i = 0; i + 3 < trail.length; i += 4) p.stroke(trail.slice(i, i + 3), 1.5, 'mid', 0.3);

/* ── Woods ────────────────────────────────────────────────────────────── */
const keepOut = (x: number, y: number, s: number) => {
  for (const q of places) {
    const [cx, cy] = q.at;
    const half = q.size[0] + s * 0.7;
    if (Math.abs(x - cx) < half && y > cy - q.size[1] - s && y < cy + 74 + s) return true;
  }
  const boxes = [
    [290, 270, 350, 380], [290, 320, 590, 380], [325, 420, 440, 540], [420, 425, 1230, 840], [660, 200, 870, 385], [530, 320, 590, 460], [1050, 350, 1130, 470],
    [600, 0, 1000, 130], [500, 850, 1200, 1000], [300, 590, 430, 670], [1180, 540, 1240, 830],
  ];
  if (boxes.some(([a, b, c, d]) => x > a - s && x < c + s && y > b - s * 1.6 && y < d + s)) return true;
  return [...trail, ...roads].some(([a, b]) => Math.abs(x - a) < s + 8 && b > y - s && b < y + s * 1.7 + 6);
};
const woods: [number, number, number][] = [];
for (let i = 0; i < 2600 && woods.length < 118; i++) {
  const x = p.j(16, 1584);
  const y = p.j(36, 966);
  const s = p.j(14, 25);
  if (keepOut(x, y, s)) continue;
  // Thicker toward the edges of the sheet, thinning near the walls.
  const edge = Math.min(x, 1600 - x, y * 1.3, (1000 - y) * 1.3) / 330;
  if (p.r() < edge * 0.75) continue;
  if (woods.some(([a, b, c]) => Math.hypot(a - x, (b - y) * 1.1) < (c + s) * 0.92)) continue;
  woods.push([x, y, s]);
}
woods.sort((a, b) => a[1] + a[2] - b[1] - b[2]).forEach(([x, y, s]) => (noise(x / 130 + y / 90) > 0.15 ? pine(p, x, y, s) : tree(p, x, y, s)));
for (let i = 0; i < 150; i++) {
  const x = p.j(20, 1580);
  const y = p.j(40, 980);
  if (keepOut(x, y, 4)) continue;
  for (let k = -1; k < 2; k++) p.flick([x + k * 2, y], [x + k * 4.5, y - p.j(4, 8)], 0.7, 'mid', 0.2);
}

/* Compass, bottom right corner */
const [ox, oy] = [1530, 742];
p.paper(arc(ox, oy, 46, 46, 0, 6.28));
p.circle(ox, oy, 34, 1.4);
p.circle(ox, oy, 30, 0.7, 'mid');
for (let i = 0; i < 8; i++) {
  const a = (i * Math.PI) / 4 - Math.PI / 2;
  const r = i % 2 ? 22 : 42;
  const tip: Pt = [ox + Math.cos(a) * r, oy + Math.sin(a) * r];
  const l: Pt = [ox + Math.cos(a - 0.6) * 8, oy + Math.sin(a - 0.6) * 8];
  const m: Pt = [ox + Math.cos(a + 0.6) * 8, oy + Math.sin(a + 0.6) * 8];
  p.paper([l, tip, m]);
  p.line(l, tip, 1.1);
  p.line(m, tip, 1.1);
  p.blot([[ox, oy], tip, m], i % 2 ? 'mid' : 'dark');
}

export const marks = p.marks;
