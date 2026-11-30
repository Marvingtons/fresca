import { studio, type WallPlate } from "@/content/site";
import BodyCta from "./BodyCta";
import Line from "./LineReveal";
import Photo from "./Photo";
import { StudioWallMotion } from "./SectionMotion";

/**
 * (01) The studio: heading and intro, then the plates as a slow gallery.
 *
 * From 1024px the plates sit in two columns, left and right in turn. Each spans two
 * grid rows and starts one row after the plate before it, so a row is half a plate:
 * that is the right column's offset, at every width, with the plates still in
 * reading order in the markup. The space under each plate keeps it to one or two in
 * view, three at most. Below 1024px: one column, full width.
 */
const LEFT = { portrait: "min-[1024px]:col-[1/6]", landscape: "min-[1024px]:col-[1/7]" };
const RIGHT = { portrait: "min-[1024px]:col-[8/13]", landscape: "min-[1024px]:col-[7/13]" };
const GRID = "grid grid-cols-1 min-[1024px]:grid-cols-12 min-[1024px]:gap-x-6";

function Plate({ plate, index }: { plate: WallPlate; index: number }) {
  const portrait = plate.ratio === "3/4";
  const column = (index % 2 ? RIGHT : LEFT)[portrait ? "portrait" : "landscape"];
  return (
    // A plain figure until project pages exist: plates link nowhere.
    <figure
      style={{ "--row": `${index + 1} / span 2` } as React.CSSProperties}
      className={`pl pb-16 min-[1024px]:row-[var(--row)] min-[1024px]:pb-[max(240px,34vh)] min-[1024px]:last:pb-24 ${column}`}
    >
      <div className="relative overflow-hidden bg-ground-2" style={{ aspectRatio: plate.ratio }}>
        {/* The photo layer is 108% of the frame's height (parallax room). */}
        <div data-focus={plate.focus} className={`pl-img absolute left-0 ${plate.focus === "top" ? "top-0" : "top-[-4%]"} h-[108%] w-full`}>
          <Photo src={plate.src} alt={plate.alt} sizes={`(min-width: 1024px) ${portrait ? 40 : 48}vw, 100vw`} box={(portrait ? 3 / 4 : 4 / 3) / 1.08} />
        </div>
      </div>
      <figcaption className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1">
        <span className="label text-ink/65">{plate.no}</span>
        <h3 className="label text-ink">{plate.title}</h3>
        {plate.city && <span className="label col-start-2 text-ink/65">{plate.city}</span>}
        {plate.caption && <span className="label col-start-2 max-w-[44ch] text-ink/65">{plate.caption}</span>}
      </figcaption>
    </figure>
  );
}

export default function StudioWall() {
  return (
    <section id="about" aria-label="The studio" className="px-6 pb-[clamp(32px,6vh,64px)] pt-[clamp(120px,20vh,200px)] md:px-12">
      <div className="cap flex justify-between gap-6 text-muted">
        <h2 className="whitespace-nowrap">{studio.caption[0]}</h2>
        <span className="text-right">{studio.caption[1]}</span>
      </div>

      <div className={`${GRID} mt-10 items-end gap-y-8 pb-20 min-[1024px]:pb-[clamp(96px,16vh,160px)]`}>
        <p className="font-cormorant text-[clamp(56px,7vw,112px)] font-medium leading-[.95] min-[1024px]:col-[1/8]">
          <Line>{studio.heading[0]}</Line>{" "}
          <Line>
            <em>{studio.heading[1]}</em>
          </Line>
        </p>
        <p className="art-p copy text-body min-[1024px]:col-[8/13]">{studio.intro}</p>
      </div>

      <div className={GRID}>
        {studio.plates.map((plate, i) => (
          <Plate key={plate.no} plate={plate} index={i} />
        ))}
      </div>

      <div className={GRID}>
        <div className="art-p min-[1024px]:col-[8/13]">
          <p className="copy text-body">{studio.outro}</p>
          <BodyCta href={studio.link.href} className="mt-6">
            {studio.link.label}
          </BodyCta>
        </div>
      </div>
      <StudioWallMotion />
    </section>
  );
}
