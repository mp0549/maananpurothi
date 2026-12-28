/**
 * make-favicons.mjs: rasterise public/favicon.svg. Google Search doesn't accept
 * SVG favicons, so it needs these. Rerun after changing the SVG:
 *   node scripts/make-favicons.mjs
 */
import { readFile, writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const svg = await readFile('public/favicon.svg');
const png = (size) => sharp(svg, { density: (72 * size) / 32 }).resize(size, size).png();

await png(192).toFile('public/favicon-192.png');
// iOS fills transparent corners with black, so this one gets a parchment square
await png(180).flatten({ background: '#F5ECD7' }).toFile('public/apple-touch-icon.png');

// An .ico is a small directory followed by the PNGs themselves.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(s).toBuffer()));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
images.forEach((img, i) => {
  const at = 6 + 16 * i;
  head[at] = head[at + 1] = sizes[i];
  head.writeUInt16LE(1, at + 4);
  head.writeUInt16LE(32, at + 6);
  head.writeUInt32LE(img.length, at + 8);
  head.writeUInt32LE(offset, at + 12);
  offset += img.length;
});
await writeFile('public/favicon.ico', Buffer.concat([head, ...images]));
