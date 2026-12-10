// One grade for every photo, and the files the site serves.
//
//   node scripts/grade-images.mjs            grade, export, write the manifest
//   node scripts/grade-images.mjs --sheet    also write docs/screens/contact-sheet.png
//   node scripts/grade-images.mjs --poster-only   only the hero poster
//
// Reads the prepared masters in assets/prepared/ (the ungraded JPEGs written by
// the prepare-*.mjs scripts; they never go into public/) and writes
//   public/images/<GRADE>/<name>-<width>.avif   AVIF quality 60
//   public/images/<GRADE>/<name>-<width>.webp   WebP quality 82
//   public/images/<GRADE>/<name>.jpg            JPEG fallback (and JSON-LD contentUrl)
//   public/images/<GRADE>/<name>-p<width>.*      studio wall plates only: their own ladder
//                                               (PLATE_LADDER), AVIF and WebP, smaller files
//   content/images.json                         sizes, read by components/Photo.tsx
//   public/media/fresca-hero-poster-v3.*        the hero poster, same grade, 1920x1080, served
//                                               from the site as the LCP image (a copy also
//                                               goes to assets/export/ for the media bucket),
//                                               then matched to the film's first frame
//                                               (assets/prepared/hero-poster-film-match.json,
//                                               written by scripts/match-poster-to-film.mjs)
//
// The (04) Approach one-room photos are read from assets/one-room/ instead
// (Karen's photos as sent, no prepare step). Their files carry a hash of the
// master in the manifest (`v`, added to their URLs by lib/photos.ts), so
// replacing one of the three and running this script is the whole change: no
// GRADE bump for the rest of the site.
//
// Only photos named in content/site.ts are exported. Files are cached for a year
// (public/_headers), so bump GRADE whenever the grade or a master changes.
//
// The grade, the same for every photo:
//   0. White balance, only where the photo's whites are clearly yellow or blue
//      (see WB_LIMIT): the brightest near-neutral surface (the whitest wall or
//      ceiling) is pulled to neutral.
//   1. Levels: sharp .normalise() (1% to 99% luminance stretch).
//   2. Warm shift: red x 1.02, blue x 0.98.
//   3. Saturation +4%.
//   4. Gentle S-curve: slope 1.04 at mid grey, black and white points fixed.
// Drawings and design boards (BOARDS) are not graded, only converted.
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

export const GRADE = "g1";
const SRC = path.resolve("assets/prepared");
const ONE_ROOM = path.resolve("assets/one-room");
/** A photo's master: assets/one-room/ for the Approach case study, else assets/prepared/. */
const master = (name) => (existsSync(path.join(ONE_ROOM, `${name}.jpg`)) ? path.join(ONE_ROOM, `${name}.jpg`) : path.join(SRC, `${name}.jpg`));
const OUT = path.resolve("public/images", GRADE);
const EXPORT = path.resolve("assets/export");
const POSTER = path.join(SRC, "fresca-hero-poster.jpg");
const POSTER_OUT = path.resolve("public/media");
// Bump with any change to the poster (content/media.ts too): /media/* is cached for a year.
const POSTER_NAME = "fresca-hero-poster-v3";
const POSTER_MATCH = path.resolve("assets/prepared/hero-poster-film-match.json");
const WIDTHS = [480, 768, 1200, 1600, 2000];
const FALLBACK_WIDTH = 1600;
/**
 * (01) studio wall plates have their own ladder, sized to the plate's column span
 * (components/StudioWall.tsx): landscape plates take 5.5 of 12 columns, portrait 4,
 * each never taller than 70% of the screen. The steps are what 1x screens pick:
 * 640/480 at 1440 (plates 618 and 443px), 840/600 at 1920 (838 and 567px). The
 * largest file is about 1.3x the plate's width at 1920, so a 2x screen gets that
 * file and no bigger: 790 for a portrait (602px uncapped), 1130 for a landscape,
 * which also covers Pl. 01's crop (shown 1.34x its plate's width).
 * Quality is lower than the rest of the site (AVIF 50 with 4:2:0 chroma, WebP 72)
 * so the plates cost about what the small ones did (docs/PERF.md).
 */
const PLATE_LADDER = { landscape: [480, 640, 840, 1130], portrait: [480, 600, 790] };
const PLATE_AVIF = { quality: 50, effort: 6, chromaSubsampling: "4:2:0" };
const PLATE_WEBP = { quality: 72, effort: 5 };
const BOARDS = new Set(["color-floor-plan", "kitchen-material-board", "lighting-ceiling-plan"]);

/** Whites further than this from the set's typical red/blue balance get corrected. */
const WB_LIMIT = { yellow: 1.09, blue: 0.985 };
/** Crops take the white balance of the photo they were cut from. */
const WB_FROM = { "glass-pendants-crop": "black-hood-kitchen-island" };

/** Average colour of the brightest near-neutral, unclipped 15% of the photo. */
async function whiteReference(file) {
  const { data } = await sharp(file).resize(240).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = [];
  for (let i = 0; i < data.length; i += 3) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    if (max < 250) px.push([0.299 * r + 0.587 * g + 0.114 * b, r, g, b, (max - min) / (max || 1)]);
  }
  px.sort((a, b) => b[0] - a[0]);
  const top = px.slice(0, Math.floor(px.length * 0.15)).filter((p) => p[4] < 0.25);
  const sum = top.reduce((a, p) => [a[0] + p[1], a[1] + p[2], a[2] + p[3]], [0, 0, 0]);
  return sum.map((v) => v / top.length);
}

/** Channel gains that neutralise the white reference, or null when it is close enough. */
async function whiteBalance(file) {
  const [r, g, b] = await whiteReference(file);
  if (r / b < WB_LIMIT.yellow && r / b > WB_LIMIT.blue) return null;
  return [g / r, 1, g / b];
}

// Slope 1.04 at the middle, 0.96 at the ends, 0 and 255 unchanged.
const CURVE = Uint8Array.from({ length: 256 }, (_, v) => {
  const x = v / 255;
  return Math.round(255 * Math.min(1, Math.max(0, x - (0.04 * Math.sin(2 * Math.PI * x)) / (2 * Math.PI))));
});

const raw = (img) => img.removeAlpha().toColourspace("srgb").raw().toBuffer({ resolveWithObject: true });
const from = ({ data, info }) => sharp(data, { raw: { width: info.width, height: info.height, channels: info.channels } });

/**
 * Graded sharp instance. Each step is rendered before the next so they run in
 * this order (sharp reorders operations inside one pipeline).
 */
async function grade(input, wb) {
  let step = await raw(sharp(input));
  if (wb) step = await raw(from(step).linear(wb, [0, 0, 0]));
  step = await raw(from(step).normalise());
  step = await raw(from(step).linear([1.02, 1, 0.98], [0, 0, 0]));
  step = await raw(from(step).modulate({ saturation: 1.04 }));
  for (let i = 0; i < step.data.length; i++) step.data[i] = CURVE[step.data[i]];
  return from(step);
}

const site = await readFile("content/site.ts", "utf8");
const used = [...new Set([...site.matchAll(/img\("([a-z0-9-]+)"\)/g)].map((m) => m[1]))].sort();
// Plates on the studio wall: every img("...") inside `export const studio`.
const studioBlock = site.slice(site.indexOf("export const studio"), site.indexOf("\n};", site.indexOf("export const studio")));
const plates = new Set([...studioBlock.matchAll(/kind: "plate"[^}]*?img\("([a-z0-9-]+)"\)/g)].map((m) => m[1]));
const sheet = process.argv.includes("--sheet");
const posterOnly = process.argv.includes("--poster-only");
const pairs = []; // contact sheet: [label, before, after]
const manifest = {};

if (!posterOnly) {
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await mkdir(EXPORT, { recursive: true });

for (const name of used) {
  const file = master(name);
  const board = BOARDS.has(name);
  const wb = board ? null : await whiteBalance(master(WB_FROM[name] ?? name));
  const graded = board ? sharp(file) : await grade(file, wb);
  const out = await raw(graded);
  const { width, height } = out.info;
  // Listed widths up to the master's, plus the master's own when it is smaller
  // than the largest listed width. Never above the master.
  const widths = WIDTHS.filter((w) => w <= width);
  if (width < WIDTHS.at(-1) && !widths.includes(width)) widths.push(width);
  let bytes = 0;
  for (const w of widths) {
    const sized = () => from(out).resize({ width: w });
    const avif = await sized().avif({ quality: 60, effort: 6 }).toBuffer();
    const webp = await sized().webp({ quality: 82, effort: 5 }).toBuffer();
    await writeFile(path.join(OUT, `${name}-${w}.avif`), avif);
    await writeFile(path.join(OUT, `${name}-${w}.webp`), webp);
    bytes += avif.length + webp.length;
  }
  await from(out)
    .resize({ width: FALLBACK_WIDTH, withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(OUT, `${name}.jpg`));
  manifest[name] = { width, height, widths };
  if (file.startsWith(ONE_ROOM)) manifest[name].v = createHash("sha256").update(await readFile(file)).digest("hex").slice(0, 8);
  if (plates.has(name)) {
    // Never above the master: a smaller master ends the ladder at its own width.
    const ladder = PLATE_LADDER[width >= height ? "landscape" : "portrait"];
    const pw = ladder.filter((w) => w <= width);
    if (width < ladder.at(-1) && !pw.includes(width)) pw.push(width);
    const sizes = [];
    for (const w of pw) {
      const sized = () => from(out).resize({ width: w });
      const avif = await sized().avif(PLATE_AVIF).toBuffer();
      const webp = await sized().webp(PLATE_WEBP).toBuffer();
      await writeFile(path.join(OUT, `${name}-p${w}.avif`), avif);
      await writeFile(path.join(OUT, `${name}-p${w}.webp`), webp);
      sizes.push(`${w}: ${(avif.length / 1024).toFixed(0)}/${(webp.length / 1024).toFixed(0)}`);
    }
    manifest[name].plate = pw;
    console.log(`  plate ladder (KB avif/webp) ${sizes.join(", ")}`);
  }
  const note = board ? "board, not graded" : wb ? `white balance R x${wb[0].toFixed(3)} B x${wb[2].toFixed(3)}` : "";
  console.log(`${name.padEnd(34)} ${width}x${height}  ${widths.join(",").padEnd(24)} ${(bytes / 1024).toFixed(0).padStart(5)} KB  ${note}`);
  if (sheet) pairs.push([`${name}${note ? `  (${note})` : ""}`, await sharp(file).resize(400).png().toBuffer(), await from(out).resize(400).png().toBuffer()]);
}

await writeFile("content/images.json", `${JSON.stringify({ grade: GRADE, images: manifest }, null, 2)}\n`);
}

// Hero poster: same grade, 1920x1080, then the film match: one tone curve per
// channel that brings its colour and brightness to the film's first frame, so
// the film fades in over it without a colour change. Colour only; sharpness and
// crop are the poster's own. If it changes, rename it (POSTER_NAME) and update
// content/media.ts: /media/* is cached for a year.
{
  const wb = await whiteBalance(POSTER);
  const master = await raw((await grade(POSTER, wb)).resize(1920, 1080, { fit: "cover" }));
  const graded = sheet ? await from(master).resize(400).png().toBuffer() : null;
  const match = JSON.parse(await readFile(POSTER_MATCH, "utf8")).curves;
  const lut = [match.r, match.g, match.b];
  for (let i = 0; i < master.data.length; i++) master.data[i] = lut[i % 3][master.data[i]];
  for (const dir of [POSTER_OUT, EXPORT]) {
    const base = path.join(dir, POSTER_NAME);
    await from(master).webp({ quality: 82, effort: 6 }).toFile(`${base}.webp`);
    await from(master).avif({ quality: 60, effort: 6 }).toFile(`${base}.avif`);
    await from(master).jpeg({ quality: 82, mozjpeg: true }).toFile(`${base}.jpg`);
  }
  const note = `${wb ? `white balance R x${wb[0].toFixed(3)} B x${wb[2].toFixed(3)}, ` : ""}matched to the film`;
  console.log(`hero poster → public/media/ and assets/export/${POSTER_NAME}.{webp,avif,jpg}  ${note}`);
  if (sheet) pairs.push([`hero poster  (${note})`, graded, await from(master).resize(400).png().toBuffer()]);
}

// Contact sheet: before and after, 400px wide each, two photos per row.
if (sheet) {
  const COLS = 2, CELL = 400, GAP = 12, LABEL = 26, PAD = 24;
  const pairW = CELL * 2 + GAP;
  const comps = [];
  let y = PAD;
  for (let i = 0; i < pairs.length; i += COLS) {
    const row = pairs.slice(i, i + COLS);
    let rowH = 0;
    for (const [c, [label, before, after]] of row.entries()) {
      const x = PAD + c * (pairW + PAD);
      const h = (await sharp(before).metadata()).height;
      rowH = Math.max(rowH, h);
      const text = `<svg xmlns="http://www.w3.org/2000/svg" width="${pairW}" height="${LABEL}"><text x="0" y="17" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="#1D1C1A">${label}</text><text x="${pairW}" y="17" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="11" fill="#6B665C">before | after</text></svg>`;
      comps.push({ input: Buffer.from(text), left: x, top: y }, { input: before, left: x, top: y + LABEL }, { input: after, left: x + CELL + GAP, top: y + LABEL });
    }
    y += LABEL + rowH + PAD;
  }
  await mkdir("docs/screens", { recursive: true });
  await sharp({ create: { width: PAD + COLS * (pairW + PAD), height: y, channels: 3, background: "#F4F2EB" } })
    .composite(comps)
    .png({ compressionLevel: 9 })
    .toFile("docs/screens/contact-sheet.png");
  console.log("contact sheet → docs/screens/contact-sheet.png");
}
