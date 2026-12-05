/** The graded photo manifest (content/images.json, written by scripts/grade-images.mjs). */
import manifest from "@/content/images.json";

/** `plate`: the studio wall's own ladder (files named <name>-p<width>), when the photo is a plate. */
export type Entry = { width: number; height: number; widths: number[]; plate?: number[] };
const images = manifest.images as Record<string, Entry>;

/** "/images/g1/name.jpg" (content/site.ts) to its manifest entry and URL stem. */
export function lookup(src: string) {
  const stem = src.replace(/\.jpg$/, "");
  const entry = images[stem.slice(stem.lastIndexOf("/") + 1)];
  if (!entry) throw new Error(`Photo: ${src} is not in content/images.json. Run node scripts/grade-images.mjs.`);
  return { stem, entry };
}

/** The srcset of one format, as written by scripts/grade-images.mjs. */
export function photoSrcSet(src: string, format: "avif" | "webp", set: "site" | "plate" = "site") {
  const { stem, entry } = lookup(src);
  if (set === "plate") {
    if (!entry.plate) throw new Error(`Photo: ${src} has no plate ladder. Run node scripts/grade-images.mjs.`);
    return entry.plate.map((w) => `${stem}-p${w}.${format} ${w}w`).join(", ");
  }
  return entry.widths.map((w) => `${stem}-${w}.${format} ${w}w`).join(", ");
}
