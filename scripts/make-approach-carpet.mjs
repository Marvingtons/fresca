// Bakes the (04) Approach carpet tile: the mock's noise (feTurbulence) over its grey, as one
// repeating image. As a live SVG filter it was drawn again whenever the tray came back into
// view. 320px for a 160px tile, so 2x screens stay sharp. /media/ is cached for a year: bump
// the name.
//   node scripts/make-approach-carpet.mjs public/media/approach-carpet-v1.webp
import { createRequire } from "node:module";
const sharp = createRequire(import.meta.url)("sharp");
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 160 160"><filter id="n" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="3" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .2 0 0 0 0 .2 0 0 0 0 .22 0 0 0 .5 0"/></filter><rect width="160" height="160" fill="#a3a2a6"/><rect width="160" height="160" filter="url(#n)"/></svg>`;
const file = process.argv[2];
const { width, height, size } = await sharp(Buffer.from(svg)).flatten({ background: "#a3a2a6" }).webp({ lossless: true, effort: 6 }).toFile(file);
console.log(file, width, height, size, "bytes");
