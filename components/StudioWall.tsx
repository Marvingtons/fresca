import type { CSSProperties, ReactNode } from "react";
import { studio, type WallItem } from "@/content/site";
import Line from "./LineReveal";
import Photo from "./Photo";
import { StudioWallMotion } from "./SectionMotion";

/**
 * (01) The studio.
 *
 * From 1024px: two columns of plates (app/globals.css, .wall). The left column
 * holds the plates with side "left", the right column the others; each column is
 * a flex column, so the space under every caption is exact. The statement block
 * hangs off Pl. 03's wrapper and the closing paragraph off Pl. 07's, positioned
 * from the column sizes (globals.css).
 *
 * Under 1024px every wrapper is display: contents and each piece takes its
 * index in studio.items as its flex order, so the single column reads in the
 * list's order, as before.
 */

/**
 * Plate widths for `sizes`, an upper bound of app/globals.css: the 12-column
 * grid's columns are (W - 11 x 24px) / 12, W the viewport less the side padding
 * (--pad: clamp(16px, 2.2vw, 32px), so 32px from 1455px, 2.2vw from 728px).
 * From 1024px a landscape plate spans 5 columns and a portrait one 4, never
 * taller than 70% of the screen (globals.css then steps down a column; `sizes`
 * stops at the 70vh width, which is never smaller); from 600px, 10 and 7
 * columns; under 600px the full width.
 */
function plateSizes(span: { wide: number; mid: number }, capVh: number) {
  const cols = (n: number, w: string) => `calc(${n} * (${w} - 264px) / 12 + ${(n - 1) * 24}px)`;
  return [
    `(min-width: 1455px) min(${cols(span.wide, "100vw - 64px")}, ${capVh}vh)`,
    `(min-width: 1024px) min(${cols(span.wide, "95.6vw")}, ${capVh}vh)`,
    `(min-width: 728px) ${cols(span.mid, "95.6vw")}`,
    `(min-width: 600px) ${cols(span.mid, "100vw - 32px")}`,
    "calc(100vw - 32px)",
  ].join(", ");
}
const LANDSCAPE = plateSizes({ wide: 5, mid: 10 }, 93.33);
const PORTRAIT = plateSizes({ wide: 4, mid: 7 }, 52.5);

/** Flex order in the single column under 1024px (the item's index). */
const order = (i: number) => ({ "--o": i }) as CSSProperties;
const mobileOrder = "max-[1023.98px]:[order:var(--o)]";

type Plate = Extract<WallItem, { kind: "plate" }>;
type Word = Extract<WallItem, { kind: "word" }>;
type Text = Extract<WallItem, { kind: "text" }>;

function PlateFigure({ item, i }: { item: Plate; i: number }) {
  const [rw, rh] = item.ratio.split("/").map(Number);
  const landscape = rw > rh;
  const details = [item.city, item.caption].filter(Boolean).join(" · ");
  return (
    // A plain figure until project pages exist: plates link nowhere.
    <figure
      data-drift=""
      data-shape={landscape ? "landscape" : "portrait"}
      style={order(i)}
      className={`pl relative z-[2] text-ink ${mobileOrder} ${item.right ? "max-[1023.98px]:self-end" : ""}`}
    >
      <div className="pl-frame relative overflow-hidden bg-ground-2" style={{ aspectRatio: item.ratio }}>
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
      {/* The same on every plate: number and title, then one line of details
          (place, then note), then a hairline the plate's width. */}
      <figcaption className="pl-label mt-2.5 grid w-full grid-cols-[48px_1fr] gap-x-3 gap-y-[3px] border-b border-line pb-2.5 font-outfit">
        <span className="text-[11px] uppercase leading-[18px] tracking-[.16em] text-ink/65">{item.no}</span>
        <h3 className="text-[12px] font-normal uppercase leading-[18px] tracking-[.14em] text-ink">{item.title}</h3>
        {details && <span className="col-start-2 text-[11px] leading-[18px] text-ink/65">{details}</span>}
      </figcaption>
    </figure>
  );
}

function Paragraph({ item, i, className = "" }: { item: Text; i: number; className?: string }) {
  return (
    <p
      style={order(i)}
      className={`art-p z-[2] m-0 max-w-[330px] text-[15px] text-body ${mobileOrder} ${className}`}
    >
      {item.text}
      {item.link && (
        <>
          <br />
          <a
            href={item.link.href}
            className="mt-[6px] inline-flex min-h-[44px] items-center text-[11px] uppercase tracking-[.2em] text-ink underline underline-offset-[6px] max-md:text-[12px]"
          >
            {item.link.label}
          </a>
        </>
      )}
    </p>
  );
}

/** The three words: one block from 1024px, three separate lines in the single column. */
function Statement({ words, text }: { words: [Word, number][]; text?: [Text, number] }) {
  return (
    <div data-statement="" className="wall-statement max-[1023.98px]:contents">
      <p aria-hidden="true" className="wall-words m-0 font-serif font-normal tracking-[-.02em] max-[1023.98px]:contents">
        {words.map(([w, i]) => (
          <span
            key={i}
            style={order(i)}
            className={`block whitespace-nowrap max-[1023.98px]:text-[clamp(64px,9.2vw,152px)] max-[1023.98px]:leading-[.9] max-md:text-[19vw] ${mobileOrder} ${
              w.right ? "max-[1023.98px]:self-end" : ""
            }`}
          >
            <Line>{w.italic ? <em>{w.text}</em> : w.text}</Line>
          </span>
        ))}
      </p>
      {text && <Paragraph item={text[0]} i={text[1]} className="min-[1024px]:mt-8 min-[1024px]:max-w-[36ch]" />}
    </div>
  );
}

export default function StudioWall() {
  const indexed = studio.items.map((item, i) => [item, i] as const);
  const plates = (side: "left" | "right") =>
    indexed.filter((x): x is [Plate, number] => x[0].kind === "plate" && x[0].side === side);
  const words = indexed.filter((x): x is [Word, number] => x[0].kind === "word");
  const text = (place: Text["place"]) =>
    indexed.find((x): x is [Text, number] => x[0].kind === "text" && x[0].place === place);
  const statementText = text("statement");
  const closing = text("closing");

  const left = plates("left");
  // The statement hangs off the first portrait plate in the left column (Pl. 03),
  // the closing paragraph off the last left plate (Pl. 07).
  const anchorStatement = left.find(([p]) => p.ratio === "3/4")?.[1];
  const anchorClosing = left.at(-1)?.[1];

  const wrap = (p: Plate, i: number): ReactNode => {
    const fig = <PlateFigure key={i} item={p} i={i} />;
    if (i === anchorStatement) {
      return (
        <div key={i} data-shape="portrait" className="wall-anchor relative max-[1023.98px]:contents">
          {fig}
          <Statement words={words} text={statementText} />
        </div>
      );
    }
    if (i === anchorClosing && closing) {
      return (
        <div key={i} data-shape="portrait" className="wall-anchor relative max-[1023.98px]:contents">
          {fig}
          <Paragraph item={closing[0]} i={closing[1]} className="wall-closing" />
        </div>
      );
    }
    return fig;
  };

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
      <div className="wall-caption cap absolute inset-x-0 top-[6.75vh] flex justify-between text-muted max-[1023.98px]:relative max-[1023.98px]:top-auto max-[1023.98px]:-order-1">
        <h2 className="whitespace-nowrap">{studio.caption[0]}</h2>
        <span className="text-right">{studio.caption[1]}</span>
      </div>
      <div className="wall-col wall-left max-[1023.98px]:contents">{left.map(([p, i]) => wrap(p, i))}</div>
      <div className="wall-col wall-right max-[1023.98px]:contents">{plates("right").map(([p, i]) => wrap(p, i))}</div>
      <StudioWallMotion drift={studio.drift} />
    </section>
  );
}
