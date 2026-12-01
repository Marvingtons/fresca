import { about, cta, founder, quote } from "@/content/site";
import { isPlaceholder } from "@/lib/placeholders";
import BodyCta from "./BodyCta";
import Photo from "./Photo";
import Reveal from "./Reveal";
import { AboutMotion } from "./SectionMotion";

/**
 * (05) About, on a 12-column grid from 1024px:
 *
 *   1 to 4    label and heading.
 *   5 to 8    paragraph, facts, CTA. The paragraph's capitals start level with the heading's.
 *   9 to 12   the image seat (about.seat), as tall as the text beside it. Its caption hangs below.
 *
 * Under them a hairline and the quote across all 12.
 * Below 1024px: heading, paragraph, facts, CTA, image, quote.
 *
 * Each data-step waits for the one before it (AboutMotion).
 */
export default function AboutStack() {
  const { seat } = about;
  const facts = about.facts.filter((fact) => !isPlaceholder(fact.value));

  return (
    <section id="about-us" className="px-pad py-section">
      <div className="grid grid-cols-1 items-start min-[1024px]:grid-cols-12 about-grid min-[1024px]:gap-x-gutter">
        <hgroup data-step className="min-[1024px]:col-[1/5]">
          <Reveal as="h2" variant="fade" held className="cap mb-tight text-muted">
            {about.eyebrow}
          </Reveal>
          <Reveal
            as="p"
            variant="lines"
            held
            lines={[about.heading[0], <em key="name">{about.heading[1]}</em>]}
            className="about-heading font-serif font-medium"
          />
        </hgroup>

        <div data-step className="about-text mt-block min-[1024px]:col-[5/9]">
          <Reveal as="p" variant="fade" held className="copy text-body">
            {about.text}
          </Reveal>
          <Reveal as="dl" variant="fade" held stagger className="rule-b mt-block">
            {facts.map((fact) => (
              <div key={fact.label} className="rule-t grid grid-cols-[clamp(110px,8vw,150px)_1fr] items-baseline py-[calc(var(--tight)*.8)]">
                <dt className="label text-muted">{fact.label}</dt>
                <dd className="text-balance font-outfit text-[length:var(--text-body)] leading-[1.4]">{fact.value}</dd>
              </div>
            ))}
          </Reveal>
          <Reveal variant="fade" held index={4} className="mt-block">
            <BodyCta href={cta.href}>{cta.label}</BodyCta>
          </Reveal>
        </div>

        {/* 520px at most when stacked. */}
        <figure data-step className="about-seat mt-block w-full max-w-[520px] min-[1024px]:col-[9/13] min-[1024px]:max-w-none">
          <div data-wipe="held" data-zoom="" className="relative aspect-[4/5] overflow-hidden min-[1024px]:aspect-auto min-[1024px]:h-full">
            <div data-parallax="">
              <Photo src={seat.image} alt={seat.alt} sizes="(min-width: 1024px) 32vw, (min-width: 568px) 520px, 100vw" box={4 / 5 / 1.12} />
            </div>
          </div>
          <Reveal as="figcaption" variant="fade" held index={2} className="label mt-tight text-muted min-[1024px]:absolute min-[1024px]:top-full">
            {seat.caption}
          </Reveal>
        </figure>
      </div>

      <figure data-step className="rule-t mt-block pt-block">
        <div>
          <Reveal as="blockquote" variant="lines" held className="about-quote font-cormorant text-[length:var(--text-quote)] font-medium leading-[1.1]">
            {quote.text}
          </Reveal>
          <Reveal as="figcaption" variant="fade" held index={1} className="label mt-inner whitespace-nowrap">
            {founder.name}
          </Reveal>
        </div>
      </figure>
      <AboutMotion />
    </section>
  );
}
