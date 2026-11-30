import type { CSSProperties } from "react";
import { studio, type WallItem } from "@/content/site";
import Line from "./LineReveal";
import Photo from "./Photo";
import { StudioWallMotion } from "./SectionMotion";

const at = (x: string, y: string, w?: string) => ({ "--x": x, "--y": y, "--w": w }) as CSSProperties;

// Every piece is absolutely placed on desktop; on mobile the wall becomes a
// staggered single column in source order.
const placed = "absolute left-[var(--x)] top-[var(--y)]";

function WallPiece({ item }: { item: WallItem }) {
  if (item.kind === "word") {
    return (
      <span
        aria-hidden="true"
        style={at(item.x, item.y)}
        className={`${placed} z-[1] whitespace-nowrap font-serif text-[clamp(64px,9.2vw,152px)] font-normal leading-[.9] tracking-[-.02em] max-md:text-[19vw] ${item.right ? "max-md:self-end" : ""}`}
      >
        <Line>{item.italic ? <em>{item.text}</em> : item.text}</Line>
      </span>
    );
  }

  if (item.kind === "text") {
    return (
      <p
        style={{ ...at(item.x, item.y), "--mw": item.maxWidth } as CSSProperties}
        className={`art-p ${placed} z-[2] copy m-0 text-body md:max-w-[var(--mw)]`}
      >
        {item.text}
        {item.link && (
          <>
            <br />
            <a
              href={item.link.href}
              className="mt-[6px] inline-flex min-h-[44px] items-center label text-ink underline underline-offset-[6px]"
            >
              {item.link.label}
            </a>
          </>
        )}
      </p>
    );
  }

  const mobileWidth = item.right ? 50 : 64;
  const ratio = (r: string) => {
    const [w, h] = r.split("/").map(Number);
    return w / h;
  };
  return (
    // A plain figure until project pages exist: plates link nowhere.
    <figure
      style={at(item.x, item.y, item.w)}
      className={`pl ${placed} z-[2] w-[var(--w)] text-ink ${item.right ? "max-md:!w-1/2 max-md:self-end" : "max-md:!w-[64%]"}`}
    >
      <div className="pl-frame relative overflow-hidden bg-ground-2" style={{ aspectRatio: item.ratio }}>
        <div
          data-focus={item.focus}
          className={`pl-img absolute left-0 ${item.focus === "top" ? "top-0" : "top-[-4%]"} h-[108%] w-full`}
        >
          {/* The photo layer is 108% of the frame's height (parallax room). */}
          <Photo
            src={item.src}
            alt={item.alt}
            sizes={`(min-width: 861px) ${parseFloat(item.w)}vw, ${mobileWidth}vw`}
            box={ratio(item.ratio) / 1.08}
          />
        </div>
      </div>
      {/* Plate number, title, location, then a hairline. */}
      <figcaption
        className={`pl-label mt-2.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-[3px] border-b border-line pb-2.5 font-outfit md:w-[max(100%,180px)] ${
          item.right ? "md:ml-[min(0px,calc(100%-180px))]" : ""
        }`}
      >
        <span className="label text-ink/65">{item.no}</span>
        <h3 className="label text-ink">{item.title}</h3>
        {item.city && <span className="label col-start-2 text-ink/65">{item.city}</span>}
        {item.caption && <span className="label col-start-2 text-ink/65">{item.caption}</span>}
      </figcaption>
    </figure>
  );
}

export default function StudioWall() {


  return (
    <section
     
      id="about"
      aria-label="The studio"
      style={{ "--wall-h": studio.height } as CSSProperties}
      className="relative mx-pad h-[var(--wall-h)] max-md:flex max-md:h-auto max-md:flex-col max-md:gap-7 max-md:pb-[72px] max-md:pt-24 max-md:[&>*]:!relative max-md:[&>*]:!left-auto max-md:[&>*]:!top-auto"
    >
      {/* The big words are aria-hidden, so their line is read here. Keeps its margins
          (they space the mobile column). */}
      <p className="sr-only mx-0 my-5">{studio.srHeading}</p>
      <div className="wall-caption cap absolute inset-x-0 top-[3%] flex justify-between text-muted max-md:-order-1">
        <h2 className="whitespace-nowrap">{studio.caption[0]}</h2>
        <span className="text-right">
{studio.caption[1]}</span>
      </div>
      {studio.items.map((item, i) => (
        <WallPiece key={i} item={item} />
      ))}
      <StudioWallMotion />
    </section>
  );
}
