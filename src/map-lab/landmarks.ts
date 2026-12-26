/**
 * landmarks.ts — one drawing per destination, all roughly the same size.
 * Each is drawn around its own origin: (0, 0) is the middle of its base.
 */
import { Pen, arc, curve, noise, type Mark, type Pt } from './pen';
import { books, chimney, owl, rect, slit, smoke, tiles, tower } from './parts';
import { places, warp } from './places';

const ground = (p: Pen, x0: number, x1: number, y = 0) => {
  for (let x = x0; x < x1; x += p.j(5, 9)) p.flick([x, y + 1], [x - p.j(5, 10), y + p.j(5, 10)], 0.7, 'mid');
};

function owlery(p: Pen) {
  // A bare hill
  p.paper(curve([[-96, 14], [-60, -18], [-20, -34], [30, -34], [64, -14], [96, 14]], 8));
  p.stroke(curve([[-98, 14], [-60, -18], [-26, -32]], 10), 1.8);
  p.stroke(curve([[32, -32], [66, -14], [98, 14]], 10), 2.1);
  for (let i = 0; i < 16; i++) {
    const x = p.j(20, 84);
    p.flick([x, -26 + x * 0.42], [x + 7, -16 + x * 0.42 + p.j(4, 12)], 0.8, 'mid', 0.2);
  }
  tower(p, 0, 31, -28, -132, -206);
  // Open loft full of owls
  for (const x of [-17, 1, 18]) {
    const a: Pt[] = [[x - 7, -98], ...arc(x, -114, 7, 9, 3.14, 6.28), [x + 7, -98]];
    p.paper(a);
    p.hatch(a, 60, 2.4, 0.8, 'dark', 1);
    p.stroke(a, 1.3, 'dark', 0.2);
  }
  p.paper(rect(-38, -98, 38, -93));
  p.poly(rect(-38, -98, 38, -93), 1.5);
  owl(p, -17, -98, 0.8);
  owl(p, 19, -98, 0.8);
  slit(p, 2, -74, 5, 16);
  p.line([-31, -64], [-54, -66], 1.7);
  owl(p, -46, -66, 0.95);
  p.stroke(curve([[-8, -28], [-8, -44], [0, -50], [8, -44], [8, -28]], 6), 1.6);
  p.hatch(rect(-6, -43, 7, -29), 90, 3, 0.7, 'mid');
  for (const [x, y, s] of [[62, -150, 1], [84, -172, 0.7], [-70, -134, 0.8]]) {
    p.stroke(curve([[x - 13 * s, y - 4 * s], [x - 6 * s, y - 8 * s], [x, y], [x + 6 * s, y - 8 * s], [x + 14 * s, y - 3 * s]], 6), 1.7, 'dark', 0.2);
  }
  // one of them has post
  p.poly(rect(57, -146, 68, -139), 1, 'dark', 0.5);
  p.flick([57, -146], [62, -142], 0.7, 'dark');
  p.flick([68, -146], [62, -142], 0.7, 'dark');
}

function commonRoom(p: Pen) {
  chimney(p, 38, -104, -166, 20);
  smoke(p, 36, -174, 40);
  // Low wing on the right, then the fat round tower
  p.paper([[56, 0], [56, -58], [84, -66], [112, -44], [112, 0]]);
  p.line([56, -66], [116, -40], 2);
  p.line([110, -42], [111, 0], 2.2);
  tiles(p, 60, 112, -62, -42, 4, 7);
  p.poly(rect(82, -28, 98, -12), 1.2);
  p.flick([90, -28], [90, -12], 0.9, 'dark');
  tower(p, -8, 68, 0, -92, -160);
  // A big warm window
  const win: Pt[] = [[-34, -22], ...arc(-10, -56, 24, 26, 3.14, 6.28), [14, -22]];
  p.paper(win);
  p.stroke(win, 2);
  p.line([-39, -21], [19, -21], 2.3);
  for (const x of [-22, -10, 2]) p.line([x, -80 + Math.abs(x + 10) * 0.4], [x, -22], 1.1);
  for (const y of [-62, -48, -35]) p.line([-33, y], [13, y], 0.9, 'mid');
  // armchair silhouette against the light
  p.blot(curve([[-30, -23], [-30, -36], [-26, -44], [-19, -43], [-17, -33], [-10, -33], [-9, -23]], 5), 'mid');
  const door: Pt[] = [[30, 0], [30, -26], [38, -36], [47, -26], [47, 0]];
  p.paper(door);
  p.stroke(door, 1.7);
  p.hatch(door, 88, 3, 0.7, 'mid');
  // ivy
  for (let i = 0; i < 46; i++) {
    const y = -p.j(0, 84);
    const x = -76 + p.j(0, 24) * (1 + y / 110);
    p.stroke(arc(x, y, 2.6, 2.4, p.j(0, 3), p.j(4, 6)), 0.9, 'dark', 0.1);
  }
  ground(p, -70, 116);
}

function greenhouses(p: Pen) {
  // Long low house behind
  const roof = (x: number) => -44 - Math.sin(((x + 134) / 130) * 3.14) * 20;
  const low: Pt[] = [[-134, 0], [-134, -44], ...Array.from({ length: 14 }, (_, i) => [-134 + i * 10, roof(-134 + i * 10)] as Pt), [-4, -44], [-4, 0]];
  p.paper(low);
  p.stroke(low, 1.9, 'dark', 0.5);
  p.line([-134, -44], [-4, -44], 1.3);
  for (let x = -121; x < -8; x += 13) p.line([x, roof(x)], [x, 0], 0.8, 'mid', 0);
  p.line([-134, -22], [-4, -22], 0.8, 'mid');
  // Tall domed house in front
  const half: Pt[] = [[62, -62], [58, -88], [40, -108], [14, -120], [0, -136]];
  const dome = curve([...half.map(([x, y]) => [-x, y] as Pt), ...half.slice(0, -1).reverse()], 8);
  const at = 56;
  const sh = (q: Pt[]) => q.map(([x, y]) => [x + at, y] as Pt);
  p.paper(sh([[-62, 0], ...dome, [62, 0]]));
  p.stroke(sh([[-62, 0], ...dome, [62, 0]]), 2.2, 'dark', 0.5);
  p.line([-6, -62], [118, -62], 1.8);
  p.line([-6, -57], [118, -57], 0.9);
  for (const x of [-42, -21, 0, 21, 42]) {
    p.line([x + at, -57], [x + at, 0], 0.9, 'mid', 0);
    p.stroke(curve([[x + at, -62], [x * 0.92 + at, -86], [x * 0.5 + at, -110], [at, -134]], 7), 0.9, 'mid', 0.3);
  }
  for (const y of [-19, -38]) p.line([-6, y], [118, y], 0.8, 'mid', 0);
  p.line([at, -136], [at, -150], 1.4);
  p.circle(at, -152, 3, 1.3);
  // Growing things, pressed against the glass
  const frond = (x: number, h: number, n: number) => {
    p.stroke(curve([[x, 0], [x + p.j(-4, 4), -h * 0.5], [x + p.j(-7, 7), -h]], 6), 1.2);
    for (let i = 1; i <= n; i++) {
      const y = (-h * i) / n;
      const s = p.j(6, 12);
      p.flick([x, y + 3], [x - s, y - s * 0.5], 2.2, 'dark', 0.3);
      p.flick([x, y + 3], [x + s, y - s * 0.4], 2.2, 'dark', 0.3);
    }
  };
  for (const [x, h, n] of [[12, 44, 5], [36, 84, 7], [80, 66, 6], [102, 38, 4], [-120, 26, 3], [-94, 36, 4], [-66, 24, 3], [-40, 38, 4], [-18, 22, 3]]) frond(x, h, n);
  // Door
  p.paper(rect(46, -40, 67, 0));
  p.poly(rect(46, -40, 67, 0), 1.6);
  p.flick([56.5, -40], [56.5, 0], 0.9, 'dark');
  // Pots of plain soil
  for (const x of [-122, -106, -90, -74, 98, 114]) {
    const pot: Pt[] = [[x - 6, 2], [x - 4, 12], [x + 4, 12], [x + 6, 2]];
    p.paper(pot);
    p.poly(pot, 1.2, 'dark', 0.5);
    p.dot([x - 1.5, 2], 1.4);
    p.dot([x + 2, 2.4], 1.2);
  }
  ground(p, -64, 40);
}

function library(p: Pen) {
  const [L, R, eave, ridge] = [-112, 100, -108, -172];
  chimney(p, 62, -150, -194, 17);
  smoke(p, 60, -200, 32);
  p.paper([[L, 0], [L, eave], [L + 26, ridge], [R - 24, ridge], [R, eave], [R, 0]]);
  tiles(p, L - 6, R + 8, ridge + 4, eave, 30, 8);
  p.stroke([[L + 24, ridge], [0, ridge + 5], [R - 22, ridge - 1]], 2.4);
  p.line([L + 24, ridge], [L - 10, eave + 2], 2);
  p.line([R - 22, ridge], [R + 10, eave + 2], 2.4);
  p.line([L - 12, eave + 2], [R + 12, eave + 2], 2.3);
  p.line([L - 8, eave + 7], [R + 8, eave + 7], 1.2);
  for (const x of [-44, 26]) {
    p.paper([[x - 12, -122], [x - 12, -140], [x, -154], [x + 12, -140], [x + 12, -122]]);
    p.line([x - 16, -137], [x + 1, -156], 1.8);
    p.line([x + 17, -137], [x - 1, -156], 2.1);
    p.poly(rect(x - 11, -140, x + 11, -122), 1.2);
    p.hatch(rect(x - 6, -137, x + 6, -125), 50, 2.4, 0.8, 'dark', 1);
  }
  p.line([L, eave + 6], [L, 0], 2.2);
  p.line([R, eave + 6], [R, 0], 2.5);
  // Cut away to the shelves
  p.line([L, -54], [R, -54], 2);
  p.line([L, -50], [R, -50], 1);
  const bay = (x0: number, x1: number, y: number, top: number) => {
    p.line([x0, y], [x0, top], 1.3);
    p.line([x1, y], [x1, top], 1.5);
    for (let k = 0; k < 2; k++) {
      const yy = y - (k * (y - top)) / 2 - 1;
      p.line([x0, yy], [x1, yy], 1, 'dark', 0);
      books(p, x0, x1, yy, (y - top) / 2 - 3);
    }
  };
  for (const [a, b] of [[L + 3, -42], [-39, 22], [25, R - 3]]) bay(a, b, -55, -98);
  for (const [a, b] of [[L + 3, -30], [22, R - 3]]) bay(a, b, -1, -47);
  p.line([58, 0], [70, -50], 1.5);
  p.line([67, 0], [79, -50], 1.6);
  for (let i = 1; i < 6; i++) p.flick([58 + i * 2, -i * 8.4], [67 + i * 2, -i * 8.4], 1.1, 'dark');
  const door: Pt[] = curve([[-26, 0], [-26, -32], [-18, -48], [-4, -58], [10, -48], [18, -32], [18, 0]], 6);
  p.paper(door);
  p.stroke(door, 2.2, 'dark', 0.4);
  p.line([-4, -56], [-4, 0], 1.5);
  p.hatch(door, 86, 3.6, 0.6, 'mid', 0.8);
  p.dot([-8, -24], 1.7);
  p.dot([0, -24], 1.7);
  p.line([-32, 4], [24, 4], 1.7);
  p.line([-38, 9], [30, 9], 1.7);
  tower(p, -124, 22, 4, -122, -204);
  slit(p, -126, -96, 4, 14);
  slit(p, -122, -52, 4, 14);
  p.stroke(curve([[-121, -224], [-110, -227], [-100, -221], [-90, -225]], 6), 1.6);
  p.stroke(curve([[-121, -215], [-110, -217], [-100, -212], [-90, -225]], 6), 1.5);
  for (let i = 0; i < 4; i++) {
    const b = rect(-68 + p.j(-3, 3), 3 - i * 5, -48 + p.j(-3, 3), 8 - i * 5);
    p.paper(b);
    p.poly(b, 1.1, 'dark', 0.6);
  }
  ground(p, 34, 112);
}

function gallery(p: Pen) {
  // Far off, on its own ridge
  p.paper(curve([[-108, 26], [-70, 4], [0, -6], [70, 2], [112, 26]], 8));
  p.stroke(curve([[-128, 34], [-74, 5], [0, -5], [72, 3], [126, 32]], 10), 1.7, 'dark', 1);
  for (let i = 0; i < 4; i++) p.stroke(curve([[-90 + i * 40, 16 + (i % 2) * 5], [-70 + i * 40, 10], [-50 + i * 42, 13]], 6), 0.8, 'mid', 0.6);
  p.paper([[-62, -4], [-62, -58], [0, -92], [62, -58], [62, -4]]);
  // dome behind the pediment
  p.stroke(arc(0, -78, 27, 30, 3.14, 6.28), 1.9);
  for (const x of [-14, 0, 14]) p.stroke(curve([[x, -80], [x * 0.8, -96], [0, -108]], 5), 0.8, 'mid', 0.2);
  p.hatch(arc(0, -80, 25, 27, 5, 6.28).concat([[8, -80]]), 60, 3, 0.7, 'mid');
  p.line([0, -108], [0, -122], 1.4);
  p.circle(0, -124, 2.6, 1.2);
  const ped: Pt[] = [[-66, -60], [0, -88], [66, -60]];
  p.paper(ped);
  p.line(ped[0], ped[1], 2);
  p.line(ped[1], ped[2], 2.3);
  p.line([-68, -60], [68, -60], 2.1);
  p.line([-64, -54], [64, -54], 1.2);
  p.circle(0, -70, 6, 1.2);
  // Pictures hung between the columns
  for (const [x, h] of [[-32, 24], [0, 28], [32, 22]]) {
    p.poly(rect(x - 9, -46, x + 9, -46 + h), 1.3);
    p.poly(rect(x - 6, -43, x + 6, -49 + h), 0.7, 'mid', 0.5);
  }
  p.stroke(curve([[-37, -30], [-33, -36], [-30, -32], [-27, -37]], 4), 0.9, 'dark', 0.1);
  p.circle(0, -34, 3.4, 0.9);
  p.hatch(rect(27, -42, 37, -28), 45, 2.6, 0.7, 'dark');
  for (const x of [-52, -17, 17, 52]) {
    p.paper(rect(x - 5, -54, x + 5, -8));
    p.line([x - 4, -53], [x - 5, -8], 1.6);
    p.line([x + 4, -53], [x + 5, -8], 1.9);
    p.flick([x + 1.5, -51], [x + 1.5, -10], 0.8, 'mid');
    p.line([x - 7, -53], [x + 7, -53], 1.5);
    p.line([x - 7, -8], [x + 7, -8], 1.5);
  }
  for (let i = 0; i < 3; i++) p.line([-62 - i * 5, -6 + i * 5], [62 + i * 5, -6 + i * 5], 1.6);
}

function workshop(p: Pen) {
  chimney(p, 82, -80, -146, 24);
  smoke(p, 80, -152, 38);
  // Saw-tooth roof, glazed on the short faces
  p.paper([[-88, 0], [-88, -72], [-88, -104], [-30, -72], [-30, -104], [28, -72], [28, -104], [90, -72], [90, 0]]);
  for (const x of [-88, -29, 30]) {
    const face: Pt[] = [[x, -72], [x, -106], [x + 59, -72]];
    p.paper(face);
    p.line([x, -72], [x, -106], 2);
    p.line([x - 3, -108], [x + 60, -71], 2.2);
    for (let i = 1; i < 6; i++) p.flick([x + i * 9, -104 + i * 5.8], [x + i * 9 - 2, -74], 0.7, i > 3 ? 'dark' : 'mid');
    p.hatch([[x + 1, -103], [x + 9, -97], [x + 9, -73], [x + 1, -73]], 0, 6, 0.8, 'dark');
  }
  p.line([-92, -72], [94, -72], 2.2);
  p.line([-88, -72], [-89, 0], 2.1);
  p.line([90, -72], [91, 0], 2.5);
  for (let y = -62; y < -3; y += 9) for (let x = -84; x < 84; x += p.j(12, 24)) if (p.r() < 0.35) p.flick([x, y], [x + p.j(6, 12), y - 0.5], 0.7, 'mid');
  p.hatch(rect(74, -70, 90, 0), 75, 3.4, 0.7, 'mid');
  // Open doors, dark inside, something glowing
  p.paper(rect(-28, -50, 30, 0));
  p.hatch(rect(-27, -49, 29, -1), 60, 2.6, 0.9, 'dark', 0.95);
  p.hatch(rect(-27, -49, 29, -20), 10, 3.4, 0.8, 'dark', 0.9);
  p.poly(rect(-28, -50, 30, 0), 1.9);
  p.paper(arc(2, -11, 11, 9, 0, 6.28));
  p.circle(2, -11, 6, 1.2);
  for (let i = 0; i < 9; i++) p.flick([2 + Math.cos(i * 0.7) * 8, -11 + Math.sin(i * 0.7) * 7], [2 + Math.cos(i * 0.7) * 13, -11 + Math.sin(i * 0.7) * 11], 0.9, 'dark');
  for (const s of [-1, 1]) {
    const d: Pt[] = [[s * 28 + 1, -50], [s * 46 + 1, -44], [s * 46 + 1, 6], [s * 28 + 1, 0]];
    p.paper(d);
    p.poly(d, 1.6);
    p.line(d[0], d[2], 0.9, 'mid');
  }
  // Gears bolted to the outside
  const gear = (x: number, y: number, r: number, n: number) => {
    const g: Pt[] = [];
    for (let i = 0; i < n * 4; i++) {
      const a = (i / (n * 4)) * 6.283;
      const q = i % 4 < 2 ? r : r * 0.8;
      g.push([x + Math.cos(a) * q, y + Math.sin(a) * q]);
    }
    p.paper(g);
    p.poly(g, 1.3, 'dark', 0.4);
    p.circle(x, y, r * 0.5, 1);
    p.dot([x, y], r * 0.13);
  };
  gear(66, -44, 17, 9);
  gear(-64, -48, 12, 8);
  gear(-79, -30, 9, 7);
  // Water wheel
  p.paper(arc(-106, -26, 27, 27, 0, 6.28));
  p.circle(-106, -26, 27, 1.9);
  p.circle(-106, -26, 21, 1);
  p.circle(-106, -26, 4, 1.4);
  for (let i = 0; i < 10; i++) {
    const a = i * 0.628;
    p.line([-106 + Math.cos(a) * 4, -26 + Math.sin(a) * 4], [-106 + Math.cos(a) * 31, -26 + Math.sin(a) * 31], 1.2, 'dark', 0);
  }
  for (const [x, y] of [[70, -160], [98, -158], [64, -176], [104, -178], [88, -190]]) {
    p.flick([x - 4, y], [x + 4, y], 1, 'dark');
    p.flick([x, y - 4], [x, y + 4], 1, 'dark');
  }
  ground(p, -76, 110);
}

function folly(p: Pen) {
  // Four storeys that never met before
  const box = (x: number, y: number, hw: number, h: number, tilt: number): Pt[] => {
    const c = Math.cos(tilt);
    const s = Math.sin(tilt);
    return ([[-hw, 0], [-hw + 3, -h], [hw - 2, -h], [hw, 0]] as Pt[]).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  };
  const wall = (b: Pt[]) => {
    p.paper(b);
    p.poly(b, 2);
    const m: Pt = [(b[2][0] * 2 + b[1][0]) / 3, (b[2][1] * 2 + b[1][1]) / 3];
    const n: Pt = [(b[3][0] * 2 + b[0][0]) / 3, (b[3][1] * 2 + b[0][1]) / 3];
    p.hatch([m, b[2], b[3], n], 70, 3.4, 0.7, 'mid');
  };
  wall(box(0, 0, 38, 52, 0.03));
  for (let y = -44; y < -4; y += 9) for (let x = -32; x < 20; x += 14) if (p.r() < 0.55) p.flick([x, y], [x + 9, y], 0.7, 'mid');
  wall(box(6, -51, 28, 40, -0.09));
  wall(box(-3, -90, 33, 34, 0.1));
  wall(box(8, -122, 19, 30, -0.12));
  // brims between floors
  p.line([-40, -52], [40, -50], 2.6);
  p.line([-28, -88], [34, -94], 2.6);
  p.line([-34, -126], [36, -119], 2.4);
  // bent hat
  const hat: Pt[] = curve([[-18, -148], [-4, -166], [-2, -184], [16, -196], [12, -178], [22, -164], [30, -154]], 6);
  p.paper(hat);
  p.stroke(hat, 2.1);
  p.line([-20, -147], [32, -154], 2.2);
  p.hatch(hat, 65, 4, 0.7, 'mid');
  p.circle(17, -199, 3, 1.4);
  // doors and windows, none alike
  const door: Pt[] = curve([[-14, 0], [-15, -22], [-4, -34], [7, -22], [7, 0]], 6);
  p.paper(door);
  p.stroke(door, 1.7);
  p.hatch(door, 85, 3, 0.7, 'mid');
  p.circle(6, -70, 10, 1.6);
  p.flick([-4, -70], [16, -70], 1, 'dark');
  p.flick([6, -80], [6, -60], 1, 'dark');
  p.poly([[-18, -112], [-6, -114], [-5, -100], [-16, -98]], 1.4);
  p.poly([[8, -110], [15, -118], [21, -108]], 1.4);
  p.poly(rect(3, -142, 12, -130), 1.3);
  // a door high up, and stairs that nearly reach it
  p.poly(rect(28, -112, 36, -96), 1.4, 'dark', 1);
  for (let i = 0; i < 8; i++) {
    const x = 74 - i * 5;
    const y = -i * 10;
    p.line([x, y], [x - 8, y], 1.4, 'dark', 1);
    p.line([x - 5, y], [x - 5, y - 10], 1, 'dark', 0);
  }
  // spyglass and spinning thing
  p.line([-32, -108], [-56, -122], 3.4);
  p.line([-54, -126], [-59, -118], 1.6);
  p.line([-31, -122], [-34, -146], 1.4);
  for (const a of [0.4, 2.5, 4.6]) p.stroke(curve([[-34, -146], [-34 + Math.cos(a) * 9 + 3, -146 + Math.sin(a) * 9], [-34 + Math.cos(a + 0.5) * 15, -146 + Math.sin(a + 0.5) * 15], [-34, -146]], 5), 1.2, 'dark', 0.2);
  // tethered balloon
  p.stroke(curve([[38, -96], [50, -120], [58, -146]], 8), 0.9, 'mid', 0.4);
  p.paper(arc(60, -168, 16, 19, 0, 6.28));
  p.stroke(arc(60, -168, 16, 19, 0, 6.5), 1.8, 'dark', 0.4);
  for (const k of [0.35, 0.8]) p.stroke(arc(60, -168, 16 * k, 19, 1.57, 4.71), 0.8, 'mid', 0.2);
  p.stroke(arc(60, -168, 8, 19, -1.57, 1.57), 0.8, 'mid', 0.2);
  p.poly(rect(55, -146, 62, -140), 1.2, 'dark', 0.4);
  ground(p, -38, 60);
}

/** A tree that branches, and branches, with a knot at every fork. */
function branches(p: Pen) {
  const knots: [Pt, number][] = [];
  const grow = (a: Pt, ang: number, len: number, w: number, depth: number) => {
    const b: Pt = [a[0] + Math.cos(ang) * len, a[1] + Math.sin(ang) * len];
    const m: Pt = [(a[0] + b[0]) / 2 + p.j(-4, 4), (a[1] + b[1]) / 2 + p.j(-3, 3)];
    p.stroke(curve([a, m, b], 6), w, 'dark', 0.5, 0.8);
    if (depth) knots.push([b, depth]);
    if (!depth) {
      knots.push([b, 0]);
      return;
    }
    const s = p.j(0.36, 0.5);
    grow(b, ang - s, len * p.j(0.7, 0.84), w * 0.66, depth - 1);
    grow(b, ang + s * p.j(0.8, 1.1), len * p.j(0.7, 0.84), w * 0.66, depth - 1);
  };
  p.paper(curve([[-14, 0], [-7, -20], [-6, -44], [6, -44], [7, -20], [16, 0]], 5));
  p.stroke(curve([[-20, 2], [-8, -12], [-6, -46]], 8), 2.2);
  p.stroke(curve([[22, 3], [9, -12], [6, -46]], 8), 2.6);
  p.hatch(rect(0, -44, 6, -6), 80, 2.4, 0.8, 'mid');
  p.stroke(curve([[-1, -8], [-3, -24], [0, -40]], 5), 0.8, 'mid', 0.4);
  grow([-2, -42], -2.25, 34, 5, 3);
  grow([1, -44], -1.57, 38, 5, 3);
  grow([3, -42], -0.88, 34, 5, 3);
  for (const [q, d] of knots) {
    const r = d ? 3.4 : 4.6;
    p.paper(arc(q[0], q[1], r, r, 0, 6.28));
    p.circle(q[0], q[1], r, 1.4);
    if (d || noise(q[0]) > 0.1) p.dot(q, r * 0.45);
  }
  ground(p, -12, 40, 2);
}

function postbox(p: Pen) {
  // lantern-topped pillar box with a few letters it couldn't fit
  const body: Pt[] = [[-15, 0], [-14, -52], [14, -52], [15, 0]];
  p.paper(body);
  p.poly(body, 2);
  p.hatch([[4, -50], [14, -50], [15, 0], [5, 0]], 75, 3, 0.7, 'mid');
  p.paper(arc(0, -52, 18, 14, 3.14, 6.28));
  p.stroke([[-18, -52], ...arc(0, -52, 18, 14, 3.14, 6.28), [18, -52]], 1.9);
  p.line([-20, -52], [20, -52], 2.2);
  p.circle(0, -69, 3, 1.3);
  p.line([-9, -41], [9, -41], 3);
  p.poly(rect(-8, -32, 7, -14), 1.2);
  p.dot([4, -23], 1.3);
  p.line([-19, 1], [20, 1], 2.4);
  for (const [x, y, t] of [[-34, 0, -0.2], [30, -2, 0.15], [36, 6, -0.1]]) {
    const c = Math.cos(t);
    const s = Math.sin(t);
    const e = ([[-9, -6], [9, -6], [9, 6], [-9, 6]] as Pt[]).map(([a, b]) => [x + a * c - b * s, y + a * s + b * c] as Pt);
    p.paper(e);
    p.poly(e, 1.2, 'dark', 0.6);
    p.flick(e[0], [x, y + 1], 0.8, 'dark');
    p.flick(e[1], [x, y + 1], 0.8, 'dark');
  }
}

const artist: Record<string, (p: Pen) => void> = {
  owlery, about: commonRoom, garden: greenhouses, codex: library, portfolio: gallery, now: workshop, lab: folly, github: branches, email: postbox,
};

export const landmarks: Record<string, Mark[]> = Object.fromEntries(
  places.map((place, i) => {
    const p = new Pen(700 + i * 31);
    const [ox, oy] = place.at;
    const k = place.scale ?? 1;
    p.warp = ([x, y]) => warp([x * k + ox, y * k + oy]);
    artist[place.id](p);
    return [place.id, p.marks];
  })
);
