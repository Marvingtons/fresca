import type { CSSProperties } from "react";
import { studio, type WallItem } from "@/content/site";
import Line from "./LineReveal";
import Photo from "./Photo";
import { StudioWallMotion } from "./SectionMotion";

/**
 * (01) The studio.
 *
 * From 1024px: three fixed columns on the 12-column grid (app/globals.css,
 * .wall-slot). Plates alternate in the list's order: 01, 03, 05, 07 run down the
 * left side and 02, 04, 06 down the right, each side one flow with the same gap
 * after every caption. The right side starts 40% of Pl. 01's height lower, once.
 * Landscapes reach one column into the middle (columns 6 and 7), and so does a
 * plate marked `shift`. Every row has one thing in the middle: the statement
 * (beside Pl. 01), the plates' `aside` lines (beside Pl. 03 and Pl. 06) and the
 * closing paragraph (beside Pl. 07), each placed against the plate whose slot
 * holds it.
 *
 * Under 1024px the slots are display: contents and each piece takes its index in
 * studio.items as its flex order, so the single column reads in the list's order;
 * each quiet line follows its plate.
 */

const colsOf = (n: number, w: string) => `calc(${n} * (${w} - 264px) / 12 + ${(n - 1) * 24}px)`;

/**
 * Plate widths for `sizes`, matching app/globals.css: the 12-column grid's columns
 * are (W - 11 x 24px) / 12, W the viewport less the side padding (--pad:
 * clamp(16px, 2.2vw, 32px), so 32px from 1455px, 2.2vw from 728px). From 1024px a
 * landscape plate spans 6 columns and a portrait one 4; from 600px, 10 and 7;
 * under 600px the full width. From 1455px a portrait follows the wall's inset
 * (--wall in globals.css), which is what picks the 600 file over the 790 at 1920.
 * Landscapes leave it out, so theirs is an upper bound: Pl. 01's crop factor
 * (Photo.tsx) scales px and vw but not vh.
 */
const plateSizes = (wide: number, mid: number, full: string) =>
  [
    `(min-width: 1455px) ${colsOf(wide, full)}`,
    `(min-width: 1024px) ${colsOf(wide, "95.6vw")}`,
    `(min-width: 728px) ${colsOf(mid, "95.6vw")}`,
    `(min-width: 600px) ${colsOf(mid, "100vw - 32px")}`,
    "calc(100vw - 32px)",
  ].join(", ");
const LANDSCAPE = plateSizes(6, 10, "100vw - 64px");
const PORTRAIT = plateSizes(
  4,
  7,
  "min(100vw - 64px, max(86vw - 64px, (297vh - 3 * clamp(80px, 10vh, 128px) - 281px) / 1.639))",
);

/** Flex order in the single column under 1024px (the item's index). */
const order = (i: number) => ({ "--o": i }) as CSSProperties;
const mobileOrder = "max-[1023.98px]:[order:var(--o)]";

type Plate = Extract<WallItem, { kind: "plate" }>;
type Word = Extract<WallItem, { kind: "word" }>;
type Text = Extract<WallItem, { kind: "text" }>;

const shape = (p: Plate) => {
  const [w, h] = p.ratio.split("/").map(Number);
  return w > h ? "landscape" : "portrait";
};

function PlateFigure({ item, i }: { item: Plate; i: number }) {
  const [rw, rh] = item.ratio.split("/").map(Number);
  const landscape = shape(item) === "landscape";
  const details = [item.city, item.caption].filter(Boolean).join(" · ");
  return (
    // A plain figure until project pages exist: plates link nowhere.
    <figure
      data-shape={shape(item)}
      style={order(i)}
      className={`pl relative z-[2] text-ink ${mobileOrder} ${item.right ? "max-[1023.98px]:self-end" : ""}`}
    >
      {/* The reveal is a wipe made of transforms (SectionMotion.tsx): .pl-wipe rises
          from below the frame while .pl-img moves down by the same amount, so the
          photo stays still as the frame opens over it. */}
      <div className="pl-frame relative overflow-hidden" style={{ aspectRatio: item.ratio }}>
        <div className="pl-wipe absolute inset-0 overflow-hidden bg-ground-2">
          <div data-focus={item.focus} className="pl-img absolute inset-0">
            {/* The plate's own ladder. With cropSizes, Photo widens `sizes` by how
                much the crop enlarges the photo (Pl. 01 only). */}
            <Photo
              src={item.src}
              alt={item.alt}
              set="plate"
              sizes={landscape ? LANDSCAPE : PORTRAIT}
              box={item.cropSizes ? rw / rh : undefined}
              style={item.focus === "top" ? { objectPosition: "50% 0%" } : undefined}
            />
          </div>
        </div>
      </div>
      {/* The same on every plate: 14px under the photo, number and title on one
          baseline, then one line of details (place, then note), 10px, then a hairline
          the plate's width. The quiet lines (globals.css, .wall-aside) sit on the
          title's baseline, 14px + 13.44px under the photo. Titles stay on one line, so
          every caption has the same baselines: from 1024 to 1279px, where a portrait's
          title column is narrowest, their tracking is tighter. */}
      <figcaption className="pl-label mt-3.5 grid w-full grid-cols-[44px_1fr] max-[1023.98px]:grid-cols-[56px_1fr] items-baseline gap-x-3 gap-y-[3px] border-b border-line pb-2.5 font-outfit">
        <span className="text-[11px] uppercase leading-[18px] tracking-[.16em] text-ink/65 max-[1023.98px]:text-[12px]">{item.no}</span>
        <h3 className="text-[12px] font-normal uppercase leading-[18px] tracking-[.14em] text-ink min-[1024px]:max-[1279.98px]:tracking-[.08em]">{item.title}</h3>
        {details && <span className="col-start-2 text-[11px] leading-[18px] text-ink/65 max-[1023.98px]:text-[12px]">{details}</span>}
      </figcaption>
    </figure>
  );
}

function Paragraph({ item, i, className = "" }: { item: Text; i: number; className?: string }) {
  return (
    <p
      style={order(i)}
      className={`art-p z-[2] m-0 max-w-[30ch] text-base leading-[1.6] text-body ${mobileOrder} ${className}`}
    >
      {item.text}
      {/* 24px from the text's last line to the link's: the 44px target centres its
          line, so the margin is 24px less half of what the target adds. */}
      {item.link && (
        <a
          href={item.link.href}
          className="mt-[calc(24px-(44px-1lh)/2)] flex min-h-[44px] w-max items-center whitespace-nowrap text-[11px] uppercase tracking-[.2em] text-ink underline underline-offset-[6px] max-[1023.98px]:text-[12px]"
        >
          {item.link.label}
        </a>
      )}
    </p>
  );
}

/** The three words: one block from 1024px, three separate lines in the single column.
 *  From 1024px each line is as wide as its words (w-max), so its mask (.ln, overflow
 *  hidden) never cuts a word that runs past the two columns. */
function Statement({ words, text }: { words: [Word, number][]; text?: [Text, number] }) {
  return (
    <div data-statement="" className="wall-mid max-[1023.98px]:contents">
      <p aria-hidden="true" className="wall-words m-0 font-serif font-normal tracking-[-.02em] max-[1023.98px]:contents">
        {words.map(([w, i]) => (
          <span
            key={i}
            style={order(i)}
            className={`block whitespace-nowrap min-[1024px]:w-max max-[1023.98px]:text-[clamp(64px,9.2vw,152px)] max-[1023.98px]:leading-[.9] max-md:text-[19vw] ${mobileOrder} ${
              w.right ? "max-[1023.98px]:self-end" : ""
            }`}
          >
            <Line>{w.italic ? <em>{w.text}</em> : w.text}</Line>
          </span>
        ))}
      </p>
      {text && <Paragraph item={text[0]} i={text[1]} className="min-[1024px]:mt-10" />}
    </div>
  );
}

export default function StudioWall() {
  const indexed = studio.items.map((item, i) => [item, i] as const);
  const plates = indexed.filter((x): x is [Plate, number] => x[0].kind === "plate");
  const words = indexed.filter((x): x is [Word, number] => x[0].kind === "word");
  const text = (place: Text["place"]) =>
    indexed.find((x): x is [Text, number] => x[0].kind === "text" && x[0].place === place);
  const closing = text("closing");

  return (
    <section
      id="about"
      aria-label="The studio"
      className="wall relative mx-pad max-[1023.98px]:flex max-[1023.98px]:flex-col max-[1023.98px]:gap-7 max-[1023.98px]:pb-[72px] max-[1023.98px]:pt-24"
    >
      {/* The big words are aria-hidden, so their line is read here. Keeps its margins
          (they space the mobile column). */}
      <p className="sr-only mx-0 my-5">{studio.srHeading}</p>
      {/* 6.75vh: where it sat when the wall was 225vh tall (3% down). */}
      <div className="wall-caption cap absolute top-[6.75vh] flex justify-between text-muted max-[1023.98px]:relative max-[1023.98px]:top-auto max-[1023.98px]:-order-1">
        <h2 className="whitespace-nowrap">{studio.caption[0]}</h2>
        <span className="text-right">{studio.caption[1]}</span>
      </div>
      {plates.map(([item, i], n) => (
        <div
          key={i}
          data-side={n % 2 ? "right" : "left"}
          data-n={n + 1}
          data-shape={shape(item)}
          data-shift={item.shift ? "" : undefined}
          className="wall-slot max-[1023.98px]:contents">
          <PlateFigure item={item} i={i} />
          {n === 0 && <Statement words={words} text={text("statement")} />}
          {/* An echo of copy that is read elsewhere on the page. In the single column
              it follows its plate (same flex order, later in the source). */}
          {item.aside && (
            <p aria-hidden="true" style={order(i)} className={`wall-mid wall-aside m-0 font-serif italic ${mobileOrder}`}>
              <span>{item.aside}</span>
            </p>
          )}
          {n === plates.length - 1 && closing && (
            <div className="wall-mid wall-closing max-[1023.98px]:contents">
              <Paragraph item={closing[0]} i={closing[1]} />
            </div>
          )}
        </div>
      ))}
      <StudioWallMotion />
    </section>
  );
}
