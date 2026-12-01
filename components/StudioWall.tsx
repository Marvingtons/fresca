import { Fragment, type ReactNode } from "react";
import { studio, type WallPlate } from "@/content/site";
import BodyCta from "./BodyCta";
import Line from "./LineReveal";
import Photo from "./Photo";
import Reveal from "./Reveal";
import { StudioWallMotion } from "./SectionMotion";

/**
 * (01) The studio: the statement, then the plates in pairs, a large quiet word
 * between one pair and the next.
 *
 * From 1024px a pair is a left plate (seven columns if landscape, five if portrait)
 * and a right one that starts when the left is two thirds past. The space between
 * pairs follows from the screen's height: one or two plates are in view, and a third
 * briefly between pairs (app/globals.css, "studio wall"). The last plate shares its row with the
 * closing paragraph. Below 1024px: one column, in the same order.
 */
const pairs = studio.plates.flatMap((plate, i, all) => (i % 2 ? [] : [all.slice(i, i + 2)]));
const portrait = (plate: WallPlate) => plate.ratio === "3/4";

function Plate({ plate, right = false }: { plate: WallPlate; right?: boolean }) {
  const span = portrait(plate) ? 5 : 7;
  const column = right ? "min-[1024px]:col-[8/13]" : span === 5 ? "min-[1024px]:col-[1/6]" : "min-[1024px]:col-[1/8]";
  return (
    // A plain figure until project pages exist: plates link nowhere.
    <figure className={`pl min-[1024px]:row-start-1 ${column} ${right ? "pl-right" : ""}`}>
      <div className="pl-frame relative overflow-hidden bg-ground-2" style={{ aspectRatio: plate.ratio }}>
        {/* The photo layer is 108% of the frame's height (parallax room). */}
        <div data-focus={plate.focus} className={`pl-img absolute left-0 ${plate.focus === "top" ? "top-0" : "top-[-4%]"} h-[108%] w-full`}>
          <Photo src={plate.src} alt={plate.alt} sizes={`(min-width: 1024px) ${span === 5 ? 38 : 54}vw, 100vw`} box={(portrait(plate) ? 3 / 4 : 4 / 3) / 1.08} />
        </div>
      </div>
      <Reveal variant="rule" className="mt-[calc(var(--tight)*.8)] text-line" />
      <figcaption className="pl-cap label mt-[calc(var(--tight)*.6)]">
        <span className="text-ink/65">{plate.no}</span>
        <h3>{plate.title}</h3>
        {plate.city && <span className="text-ink/65 min-[1280px]:ml-auto">{plate.city}</span>}
        {plate.caption && <span className="w-full text-balance text-ink/65">{plate.caption}</span>}
      </figcaption>
    </figure>
  );
}

function Row({ plates, children }: { plates: WallPlate[]; children?: ReactNode }) {
  const [left, right] = plates;
  return (
    <div className="pl-row" data-left={portrait(left) ? "portrait" : "landscape"}>
      <Plate plate={left} />
      {right && <Plate plate={right} right />}
      {children}
    </div>
  );
}

export default function StudioWall() {
  return (
    <section id="about" aria-label="The studio" className="px-pad pb-block pt-section">
      <div className="cap flex justify-between gap-gutter text-muted">
        <h2 className="whitespace-nowrap">{studio.caption[0]}</h2>
        <span className="text-right">{studio.caption[1]}</span>
      </div>

      {/* The intro's first line sits on the statement's second. */}
      <div className="mt-block grid grid-cols-1 gap-x-gutter gap-y-inner min-[1024px]:grid-cols-12">
        <p className="section-h leading-[.95] min-[1024px]:col-[1/8]">
          <Line>{studio.heading[0]}</Line>{" "}
          <Line>
            <em>{studio.heading[1]}</em>
          </Line>
        </p>
        <p className="art-p copy text-body min-[1024px]:col-[8/12] min-[1024px]:mt-[calc(var(--text-section)*1.742-var(--text-body)*1.14)]">{studio.intro}</p>
      </div>
      <Reveal variant="rule" className="mb-block mt-block text-line" />

      {pairs.map((plates, i) => (
        <Fragment key={plates[0].no}>
          <Row plates={plates}>
            {plates.length === 1 && (
              <div className="art-p min-[1024px]:col-[7/12] min-[1024px]:row-start-1 min-[1024px]:self-center max-[1023px]:mt-block">
                <p className="copy text-body">{studio.outro}</p>
                <BodyCta href={studio.link.href} className="mt-inner">
                  {studio.link.label}
                </BodyCta>
              </div>
            )}
          </Row>
          {i < pairs.length - 1 && (
            // Decoration: words already in the intro, repeated large behind the plates. On the
            // left, which is clear of captions there: the right plate of a pair ends last.
            <div aria-hidden="true" className="pl-gap" data-next={portrait(pairs[i + 1][0]) ? "portrait" : "landscape"}>
              <span className="pl-word section-h italic">{studio.words[i]}</span>
            </div>
          )}
        </Fragment>
      ))}
      <StudioWallMotion />
    </section>
  );
}
