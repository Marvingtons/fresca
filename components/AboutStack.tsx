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
 *   10 to 12  the image seat (about.seat), its top on the label's capitals.
 *
 * Under them a hairline (56px above, 104px below) and the quote across 1 to 10.
 * Below 1024px: heading, paragraph, facts, CTA, image, quote.
 *
 * Each data-step waits for the one before it (AboutMotion).
 */
export default function AboutStack() {
  const { seat } = about;
  const facts = about.facts.filter((fact) => !isPlaceholder(fact.value));

  return (
    <section id="about-us" className="px-6 py-[clamp(96px,14vh,150px)] md:px-12">
      <div className="grid grid-cols-1 items-start min-[1024px]:grid-cols-12 min-[1024px]:gap-x-6">
        <hgroup data-step className="min-[1024px]:col-[1/5]">
          <Reveal as="h2" variant="fade" held className="cap mb-5 text-muted">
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

        <div data-step className="about-text mt-10 min-[1024px]:col-[5/9]">
          <Reveal as="p" variant="fade" held className="copy text-body">
            {about.text}
          </Reveal>
          <Reveal as="dl" variant="fade" held index={1} className="mt-10 max-w-[440px] border-b border-line min-[1024px]:mt-12">
            {facts.map((fact) => (
              <div key={fact.label} className="grid grid-cols-[110px_1fr] items-baseline border-t border-line py-[14px]">
                <dt className="label text-muted">{fact.label}</dt>
                <dd className="text-balance font-outfit text-[14px] leading-[1.4]">{fact.value}</dd>
              </div>
            ))}
          </Reveal>
          <Reveal variant="fade" held index={2} className="mt-10">
            <BodyCta href={cta.href}>{cta.label}</BodyCta>
          </Reveal>
        </div>

        {/* 520px at most when stacked. Opacity only: the photo does not rise. */}
        <Reveal as="figure" variant="fade" held data-step className="about-seat mt-16 w-full max-w-[520px] min-[1024px]:col-[10/13]">
          <div className="relative aspect-[4/5] overflow-hidden">
            <Photo src={seat.image} alt={seat.alt} sizes="(min-width: 1024px) 23vw, (min-width: 568px) 520px, 100vw" box={4 / 5} className="object-top" />
          </div>
          <figcaption className="label mt-3 text-muted">{seat.caption}</figcaption>
        </Reveal>
      </div>

      <figure data-step className="mt-14 border-t border-line pt-14 min-[1024px]:pt-[104px]">
        <div className="min-[1024px]:w-[calc((100%+24px)*10/12-24px)]">
          <Reveal as="blockquote" variant="lines" held className="about-quote font-cormorant text-[clamp(36px,4.2vw,60px)] font-medium leading-[1.1]">
            {quote.text}
          </Reveal>
          <Reveal as="figcaption" variant="fade" held index={1} className="label mt-7 whitespace-nowrap">
            {founder.name}
          </Reveal>
        </div>
      </figure>
      <AboutMotion />
    </section>
  );
}
