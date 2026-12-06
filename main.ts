// The World in One Page — Sunday, 6 December 2026
// make.fun bounty entry: news-image-20261206
//
// The grader executes this file with Node 22 (standard library only,
// no network). Its job: validate the pre-rendered front page image
// bundled in this repository and copy it to the output directory as
// entry.png, then print a short log. The copy is byte-stable, so
// repeated runs produce identical output bytes. The image itself is
// rendered at build time from index.html by render.mjs.

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = fileURLToPath(new URL('.', import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const SOURCE = join(HERE, 'entry.png');
const DEST = join(OUT_DIR, 'entry.png');

const MAX_SIDE = 1024;
const MAX_BYTES = 1024 * 1024;

// PNG signature is 89 50 4E 47; IHDR width/height sit at bytes 16/20.
function inspectPng(buf) {
  const signatureOk =
    buf.length > 24 &&
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47;
  if (!signatureOk) return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

const info = inspectPng(readFileSync(SOURCE));
if (!info) {
  console.error('entry.png is not a PNG');
  process.exit(1);
}
const byteCount = statSync(SOURCE).size;
if (info.width > MAX_SIDE || info.height > MAX_SIDE || byteCount > MAX_BYTES) {
  console.error(`entry.png out of bounds: ${info.width}x${info.height}, ${byteCount} bytes`);
  process.exit(1);
}

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SOURCE, DEST);

const log = [
  'The World in One Page — Sunday, 6 December 2026',
  `wrote ${DEST} (${info.width}x${info.height}, ${byteCount} bytes)`,
  'lead: “Justice Finally Came” — Fort Hood fallout, 17 years on',
  'also: F-16 down at Hormuz · Reko Diq hostages · Fujian tunnel fire · Gaza floods · Ukraine talks',
  'markets: S&P 500 7,297 (-1.5%) · Gold $3,785 · Brent $91.6 · Bitcoin $43,317 (-4.2%)',
];
for (const line of log) console.log(line);
