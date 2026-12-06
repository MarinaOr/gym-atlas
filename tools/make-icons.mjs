// Generates the app icons (PNG) without any dependencies: node tools/make-icons.mjs
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const out = fileURLToPath(new URL('../icons/', import.meta.url));
mkdirSync(out, { recursive: true });

const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = buf => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, px) {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) { raw[y * (size * 4 + 1)] = 0; px.copy(raw, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4); }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

const rr = (x, y, x0, y0, x1, y1, r) => {
  const cx = Math.max(x0 + r, Math.min(x, x1 - r)), cy = Math.max(y0 + r, Math.min(y, y1 - r));
  return (x - cx) ** 2 + (y - cy) ** 2 <= r * r && x >= x0 && x <= x1 && y >= y0 && y <= y1;
};
const BG = [156, 26, 33], ACC = [255, 255, 255], BAR = [246, 196, 199];   // dark red brand, white dumbbell
function colorAt(x, y, maskable) {
  // shapes in unit square, top-most first
  const k = maskable ? 0.8 : 1, X = 0.5 + (x - 0.5) / k, Y = 0.5 + (y - 0.5) / k;
  for (const [x0, x1] of [[0.215, 0.285], [0.715, 0.785]]) if (rr(X, Y, x0, 0.37, x1, 0.63, 0.025)) return ACC;
  for (const [x0, x1] of [[0.285, 0.365], [0.635, 0.715]]) if (rr(X, Y, x0, 0.3, x1, 0.7, 0.03)) return ACC;
  if (rr(X, Y, 0.36, 0.47, 0.64, 0.53, 0.015)) return BAR;
  if (maskable || rr(x, y, 0, 0, 1, 1, 0.22)) return BG;
  return null;
}
function draw(size, maskable) {
  const S = 4, px = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < S; sy++) for (let sx = 0; sx < S; sx++) {
      const c = colorAt((x + (sx + 0.5) / S) / size, (y + (sy + 0.5) / S) / size, maskable);
      if (c) { r += c[0]; g += c[1]; b += c[2]; a++; }
    }
    const i = (y * size + x) * 4;
    if (a) { px[i] = r / a; px[i + 1] = g / a; px[i + 2] = b / a; px[i + 3] = 255 * a / (S * S); }
  }
  return png(size, px);
}
writeFileSync(out + 'icon-192.png', draw(192, false));
writeFileSync(out + 'icon-512.png', draw(512, false));
writeFileSync(out + 'maskable-512.png', draw(512, true));
console.log('icons written to', out);
