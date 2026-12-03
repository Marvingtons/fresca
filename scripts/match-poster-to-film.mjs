// Fits the hero poster's colour to the film's first frame, so the film can fade
// in over the poster (on a slow connection, mid-opening) without a colour shift.
//
//   node scripts/match-poster-to-film.mjs [film]
//
// [film] is a video file or URL; default: the 1080 webm on the media bucket
// (NEXT_PUBLIC_MEDIA_BASE). Its first frame is decoded with ffmpeg (which
// matches Chrome's rendering of the webm to within 1 level per channel).
//
// Compares it, pixel for pixel, with the graded poster before the match (FROM:
// the old v2 poster, kept unserved for this; the two frames are the same image
// and line up exactly) and writes one tone curve per
// channel, poster value to film value, to assets/prepared/hero-poster-film-match.json.
// scripts/grade-images.mjs applies it to the poster after the grade. Colour and
// brightness only: the poster's sharpness and crop are untouched.
//
// Fit against the poster graded without the match (FROM), never against a
// matched one. If the grade or the poster master changes, write a new FROM first.
import { execFileSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import sharp from "sharp";

const FROM = "assets/prepared/fresca-hero-poster-graded.jpg";
const OUT = "assets/prepared/hero-poster-film-match.json";
const base = (process.env.NEXT_PUBLIC_MEDIA_BASE ?? "https://media.frescainteriordesign.com").replace(/\/+$/, "");
const film = process.argv[2] ?? `${base}/fresca-hero-1080.webm`;

const frame = execFileSync("ffmpeg", ["-loglevel", "error", "-i", film, "-frames:v", "1", "-f", "image2pipe", "-vcodec", "png", "-"], { maxBuffer: 64 << 20 });
const F = await sharp(frame).resize(1920, 1080, { fit: "cover" }).removeAlpha().raw().toBuffer();
const P = await sharp(FROM).removeAlpha().raw().toBuffer();

const curves = [0, 1, 2].map((c) => {
  const sum = new Float64Array(256), n = new Float64Array(256);
  for (let i = c; i < P.length; i += 3) {
    sum[P[i]] += F[i];
    n[P[i]]++;
  }
  // Mean film value per poster value, smoothed over +-6 levels (weighted by count).
  const lut = [];
  for (let v = 0; v < 256; v++) {
    let s = 0, m = 0;
    for (let d = -6; d <= 6; d++) {
      const u = v + d;
      if (u < 0 || u > 255 || !n[u]) continue;
      const wt = n[u] * (7 - Math.abs(d));
      s += (sum[u] / n[u]) * wt;
      m += wt;
    }
    lut.push(m ? s / m : null);
  }
  // Levels the poster never uses: carry the nearest offset.
  for (let v = 0; v < 256; v++) if (lut[v] == null) {
    let lo = v, hi = v;
    while (lo >= 0 && lut[lo] == null) lo--;
    while (hi < 256 && lut[hi] == null) hi++;
    const off = lo >= 0 && hi < 256 ? ((lut[lo] - lo) * (hi - v) + (lut[hi] - hi) * (v - lo)) / (hi - lo) : lo >= 0 ? lut[lo] - lo : lut[hi] - hi;
    lut[v] = v + off;
  }
  // Never darker for a lighter input, and within 0..255.
  let max = 0;
  return lut.map((x) => (max = Math.min(255, Math.max(max, Math.round(x)))));
});

await writeFile(OUT, `${JSON.stringify({ film, from: FROM, curves: { r: curves[0], g: curves[1], b: curves[2] } })}\n`);
console.log(`${OUT}: R ${curves[0][64]},${curves[0][128]},${curves[0][192]}  G ${curves[1][64]},${curves[1][128]},${curves[1][192]}  B ${curves[2][64]},${curves[2][128]},${curves[2][192]}  (at 64, 128, 192)`);
