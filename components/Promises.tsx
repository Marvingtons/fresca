import { cta, promises } from "@/content/site";
import BodyCta from "./BodyCta";
import Line from "./LineReveal";
import Photo from "./Photo";
import PlanIllustration from "./PlanIllustration";
import { PromisesMotion } from "./SectionMotion";

const GRID = "min-[1024px]:grid min-[1024px]:grid-cols-12 min-[1024px]:gap-x-6";

/**
 * (03) Working with us. Each row is one screen's subject: number, title and
 * paragraph on the left, six columns of media on the right (media first below
 * 1024px). Rows reveal one at a time, media then text (PromisesMotion; timings in
 * app/globals.css, "process rows").
 */
export default function Promises() {
  return (
    <section id="process" className="px-6 py-[clamp(96px,14vh,160px)] md:px-12">
      <div className={`${GRID} items-end border-b border-line pb-14`}>
        {/* The eyebrow names the section, so it is the H2; the display line is its subheading. */}
        <hgroup className="min-[1024px]:col-[1/9]">
          <h2 className="cap mb-5 text-muted">{promises.eyebrow}</h2>
          <p className="section-h max-w-[17em] text-balance leading-[1.04]">
            <Line>{promises.heading[0]}</Line>{" "}
            <Line>
              <em>{promises.heading[1]}</em>
            </Line>
          </p>
        </hgroup>
        <div className="mt-8 flex flex-col items-start gap-6 min-[1024px]:col-[9/13] min-[1024px]:mt-0">
          <p className="copy text-body">{promises.intro}</p>
          <BodyCta href={cta.href}>{cta.label}</BodyCta>
        </div>
      </div>

      {promises.rows.map((row, i) => (
        <div key={row.title} data-row className={`${GRID} items-center border-b border-line py-14 min-[1024px]:py-24`}>
          {/* Photos sit in a 16:10 box. The plan drawing sets its own height from the same width. */}
          {"plan" in row ? (
            <div data-row-media="plan" className="min-[1024px]:col-[7/13] min-[1024px]:row-start-1">
              <PlanIllustration />
            </div>
          ) : (
            <div data-row-media="photo" className="relative aspect-[16/10] overflow-hidden min-[1024px]:col-[7/13] min-[1024px]:row-start-1">
              <Photo
                src={row.image.src}
                alt={row.image.alt}
                sizes="(min-width: 1024px) 47vw, 100vw"
                box={16 / 10}
                style={row.image.focus ? { objectPosition: row.image.focus } : undefined}
              />
            </div>
          )}
          <div data-row-text className={`mt-8 min-[1024px]:col-[1/7] min-[1024px]:row-start-1 min-[1024px]:mt-0 min-[1024px]:grid min-[1024px]:grid-cols-6 min-[1024px]:gap-x-6`}>
            <span className="block font-serif text-[14px] italic leading-none text-muted min-[1024px]:pt-[18px]">{String(i + 1).padStart(2, "0")}</span>
            <div className="max-[1023px]:mt-4 min-[1024px]:col-[2/6]">
              <h3 className="mb-4 text-balance font-cormorant text-[40px] font-medium leading-[1.05]">{row.title}</h3>
              <p className="copy text-body">{row.text}</p>
            </div>
          </div>
        </div>
      ))}
      <PromisesMotion />
    </section>
  );
}
