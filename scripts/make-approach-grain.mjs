// Bakes the mock's paper grain (feTurbulence, multiplied at 50%) onto the ivory ground as
// one tile for the (04) Approach background. /media/ is cached for a year: bump the name.
//   node scripts/make-approach-grain.mjs public/media/approach-grain-v1.webp
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("sharp");
const N = 220, G = [0xf4, 0xf2, 0xeb];
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${N}" height="${N}"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .36 0 0 0 0 .3 0 0 0 .09 0"/></filter><rect width="${N}" height="${N}" filter="url(#n)"/></svg>`;
const { data } = await sharp(Buffer.from(svg)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const out = Buffer.alloc(N * N * 3);
let sum = 0;
for (let i = 0; i < N * N; i++) {
  const a = (data[i * 4 + 3] / 255) * 0.5; // the overlay's opacity .5
  for (let c = 0; c < 3; c++) {
    const s = data[i * 4 + c] / 255, b = G[c] / 255;
    // multiply blend of the noise colour over the ground, at alpha a
    const v = b * (1 - a) + b * s * a;
    out[i * 3 + c] = Math.round(v * 255);
    sum += G[c] - out[i * 3 + c];
  }
}
console.log("mean darkening per channel", (sum / (N * N * 3)).toFixed(2));
const file = process.argv[2];
await sharp(out, { raw: { width: N, height: N, channels: 3 } }).webp({ lossless: true, effort: 6 }).toFile(file);
const m = await sharp(file).metadata();
console.log(file, m.width, m.height, (await import("node:fs")).statSync(file).size, "bytes");
