import { cta, promises } from "@/content/site";
import BodyCta from "./BodyCta";
import Photo from "./Photo";
import PlanIllustration from "./PlanIllustration";
import Reveal from "./Reveal";
import { PromisesMotion } from "./SectionMotion";

const GRID = "min-[1024px]:grid min-[1024px]:grid-cols-12 min-[1024px]:gap-x-gutter";

/**
 * (03) Working with us. Each row is one screen's subject: number, title and
 * paragraph on the left, six columns of media on the right (media first below
 * 1024px). Rows reveal one at a time, media then text (PromisesMotion; timings in
 * app/globals.css, "process rows").
 */
export default function Promises() {
  return (
    <section id="process" className="px-pad py-section">
      <div className={`${GRID} items-end pb-block`}>
        {/* The eyebrow names the section, so it is the H2; the display line is its subheading. */}
        <hgroup className="min-[1024px]:col-[1/9]">
          <Reveal as="h2" variant="fade" className="cap mb-tight text-muted">
            {promises.eyebrow}
          </Reveal>
          <Reveal as="p" variant="lines" className="section-h max-w-[17em] leading-[1.04]">
            <span className="block text-balance">{promises.heading[0]}</span> <em className="block text-balance">{promises.heading[1]}</em>
          </Reveal>
        </hgroup>
        <Reveal variant="fade" index={3} className="mt-inner flex flex-col items-start gap-inner min-[1024px]:col-[9/13] min-[1024px]:mt-0">
          <p className="copy text-body">{promises.intro}</p>
          <BodyCta href={cta.href}>{cta.label}</BodyCta>
        </Reveal>
      </div>
      <Reveal variant="rule" className="text-line" />

      {promises.rows.map((row, i) => (
        <div key={row.title} data-row className={`${GRID} rule-b items-center py-block`}>
          {/* Photos sit in a 16:10 box. The plan drawing sets its own height from the same width. */}
          {"plan" in row ? (
            <div data-row-media="plan" className="min-[1024px]:col-[7/13] min-[1024px]:row-start-1">
              <PlanIllustration />
            </div>
          ) : (
            <div data-row-media="photo" data-wipe="held" data-zoom="" className="relative aspect-[16/10] overflow-hidden min-[1024px]:col-[7/13] min-[1024px]:row-start-1">
              <div data-parallax="">
                <Photo
                  src={row.image.src}
                  alt={row.image.alt}
                  sizes="(min-width: 1024px) 47vw, 100vw"
                  box={16 / 10 / 1.12}
                  style={row.image.focus ? { objectPosition: row.image.focus } : undefined}
                />
              </div>
            </div>
          )}
          <div className={`mt-inner min-[1024px]:col-[1/7] min-[1024px]:row-start-1 min-[1024px]:mt-0 min-[1024px]:grid min-[1024px]:grid-cols-6 min-[1024px]:gap-x-gutter`}>
            <Reveal as="span" variant="fade" held className="block font-serif text-[length:var(--text-body)] italic leading-none text-muted min-[1024px]:pt-[calc(var(--text-row)*.45)]">{String(i + 1).padStart(2, "0")}</Reveal>
            <div className="max-[1023px]:mt-tight min-[1024px]:col-[2/6]">
              <Reveal as="h3" variant="lines" held className="row-h mb-tight text-balance">
                {row.title}
              </Reveal>
              <Reveal as="p" variant="fade" held index={2} className="copy !max-w-none text-pretty text-body">
                {row.text}
              </Reveal>
            </div>
          </div>
        </div>
      ))}
      <PromisesMotion />
    </section>
  );
}
