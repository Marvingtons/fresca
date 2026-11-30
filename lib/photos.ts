/** The graded photo manifest (content/images.json, written by scripts/grade-images.mjs). */
import manifest from "@/content/images.json";

export type Entry = { width: number; height: number; widths: number[]; tall?: number[] };
const images = manifest.images as Record<string, Entry>;

/** "/images/g1/name.jpg" (content/site.ts) to its manifest entry and URL stem. */
export function lookup(src: string) {
  const stem = src.replace(/\.jpg$/, "");
  const entry = images[stem.slice(stem.lastIndexOf("/") + 1)];
  if (!entry) throw new Error(`Photo: ${src} is not in content/images.json. Run node scripts/grade-images.mjs.`);
  return { stem, entry };
}

/** The srcset of one format, as written by scripts/grade-images.mjs. */
export function photoSrcSet(src: string, format: "avif" | "webp") {
  const { stem, entry } = lookup(src);
  return entry.widths.map((w) => `${stem}-${w}.${format} ${w}w`).join(", ");
}

/**
 * The hero stills' sources. Phones (up to 3:5) get the middle of the photo as its
 * own file, so nothing is downloaded that the screen would crop away; `sizes` is set
 * so the LCP file is about 1080px tall on a mid-range phone, as the film's poster was
 * (docs/PERF.md). Everything else gets the landscape photo, plus the 5% push-in.
 */
export const HERO_TALL = { media: "(max-aspect-ratio: 3/5)", sizes: "365px" };
export const HERO_WIDE = { media: "(min-aspect-ratio: 3/5)", sizes: "(max-width: 860px) 640px, (max-aspect-ratio: 4/3) 157vh, 105vw" };

export function tallSrcSet(src: string, format: "avif" | "webp") {
  const { stem, entry } = lookup(src);
  return (entry.tall ?? []).map((w) => `${stem}-tall-${w}.${format} ${w}w`).join(", ");
}
