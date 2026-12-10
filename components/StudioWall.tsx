import type { CSSProperties } from "react";
import { studio, type WallItem } from "@/content/site";
import Line from "./LineReveal";
import Photo from "./Photo";
import { StudioWallMotion } from "./SectionMotion";

// From 1024px every piece is absolutely placed at its `place` (app/globals.css,
// .wall [data-place]); under 1024px the wall becomes a staggered single column
// in source order.
const placed = "absolute";

/**
 * Plate widths, as in app/globals.css (.pl): the 12-column grid's columns are
 * (W - 11 x 24px) / 12, where W is the viewport less the side padding
 * (--pad: clamp(16px, 2.2vw, 32px), so 32px from 1455px, 2.2vw from 728px).
 * From 1024px a landscape plate spans 5.5 columns and a portrait one 4, each
 * capped so it is never taller than 70% of the screen (70vh x 4/3 wide for a
 * 4:3 plate, 70vh x 3/4 for a 3:4 one); from 600px, 10 and 7 columns; under
 * 600px the full width. `sizes` says exactly that, so no larger file is fetched.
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
const LANDSCAPE = plateSizes({ wide: 5.5, mid: 10 }, 93.33);
const PORTRAIT = plateSizes({ wide: 4, mid: 7 }, 52.5);

function WallPiece({ item }: { item: WallItem }) {
  if (item.kind === "word") {
    return (
      <span
        aria-hidden="true"
        data-speed={item.speed}
        data-place={item.place}
        className={`${placed} z-[1] whitespace-nowrap font-serif text-[clamp(64px,9.2vw,152px)] font-normal leading-[.9] tracking-[-.02em] max-md:text-[19vw] ${item.right ? "max-[1023.98px]:self-end" : ""}`}
      >
        <Line>{item.italic ? <em>{item.text}</em> : item.text}</Line>
      </span>
    );
  }

  if (item.kind === "text") {
    return (
      <p
        data-speed={item.speed}
        data-place={item.place}
        style={{ "--mw": item.maxWidth } as CSSProperties}
        className={`art-p ${placed} z-[2] m-0 max-w-[330px] text-[15px] text-body min-[1024px]:max-w-[var(--mw)]`}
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

  const [rw, rh] = item.ratio.split("/").map(Number);
  const landscape = rw > rh;
  return (
    // A plain figure until project pages exist: plates link nowhere.
    <figure
      data-speed={item.speed}
      data-shape={landscape ? "landscape" : "portrait"}
      data-place={item.place}
      className={`pl absolute z-[2] text-ink ${item.right ? "max-[1023.98px]:self-end" : ""}`}
    >
      <div className="pl-frame relative overflow-hidden bg-ground-2" style={{ aspectRatio: item.ratio }}>
        <div
          data-focus={item.focus}
          className={`pl-img absolute left-0 ${item.focus === "top" ? "top-0" : "top-[-10%]"} h-[120%] w-full`}
        >
          {/* The photo layer is 120% of the frame's height (parallax room). */}
          {/* The plate's own ladder; sizes are the plate's column widths, so the
              largest file (1.3x the plate at 1920) is what a 2x screen gets.
              With cropSizes, Photo widens them by the crop (Pl. 01 only). */}
          <Photo
            src={item.src}
            alt={item.alt}
            set="plate"
            sizes={landscape ? LANDSCAPE : PORTRAIT}
            // The photo layer is 120% of the frame's height, so the box is ratio / 1.2.
            box={item.cropSizes ? rw / rh / 1.2 : undefined}
          />
        </div>
      </div>
      {/* Plate number, title, location, then a hairline. */}
      <figcaption
        className={`pl-label mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-[3px] border-b border-line pb-2.5 font-outfit md:w-[max(100%,180px)] ${
          item.right ? "md:ml-[min(0px,calc(100%-180px))]" : ""
        }`}
      >
        <span className="text-[11px] uppercase leading-[18px] tracking-[.16em] text-ink/65">{item.no}</span>
        <h3 className="text-[12px] font-normal uppercase leading-[18px] tracking-[.14em] text-ink">{item.title}</h3>
        {item.city && <span className="col-start-2 text-[11px] text-ink/65">{item.city}</span>}
        {item.caption && <span className="col-start-2 text-[11px] leading-[1.5] text-ink/65">{item.caption}</span>}
      </figcaption>
    </figure>
  );
}

export default function StudioWall() {
  return (
    <section
      id="about"
      aria-label="The studio"
      className="wall relative mx-pad max-[1023.98px]:flex max-[1023.98px]:flex-col max-[1023.98px]:gap-7 max-[1023.98px]:pb-[72px] max-[1023.98px]:pt-24 max-[1023.98px]:[&>*]:!relative max-[1023.98px]:[&>*]:!left-auto max-[1023.98px]:[&>*]:!top-auto"
    >
      {/* The wall's height on desktop, from the plates' places (app/globals.css). */}
      <div aria-hidden="true" className="wall-h max-[1023.98px]:hidden" />
      {/* The big words are aria-hidden, so their line is read here. Keeps its margins
          (they space the mobile column). */}
      <p className="sr-only mx-0 my-5">{studio.srHeading}</p>
      {/* 6.75vh: where it sat when the wall was 225vh tall (3% down). */}
      <div className="wall-caption cap absolute inset-x-0 top-[6.75vh] flex justify-between text-muted max-[1023.98px]:-order-1">
        <h2 className="whitespace-nowrap">{studio.caption[0]}</h2>
        <span className="text-right">{studio.caption[1]}</span>
      </div>
      {studio.items.map((item, i) => (
        <WallPiece key={i} item={item} />
      ))}
      <StudioWallMotion drift={studio.drift} />
    </section>
  );
}
