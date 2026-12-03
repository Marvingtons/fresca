import { testimonials } from "@/content/site";
import Reveal from "./Reveal";

/**
 * (05) Testimonials: three testimonials as editorial rows on hairlines, all on the
 * page at once. No photos, cards, ratings or carousel.
 *
 * Each row is a figure. From 1024px, on the 12-column grid: the index (01) and
 * the name under it in columns 1 to 3; the pull sentence large, then the full
 * text, in 4 to 11. Under 1024px one column in source order: index, pull, body,
 * name.
 *
 * The pull is a sentence from the body, so it is aria-hidden: screen readers
 * hear the text once, in the body. Its opening mark hangs in the margin so the
 * text edge stays straight (.tm-pull in globals.css), in the ring's gold.
 *
 * Motion: the site's reveals (Reveal.tsx). Heading by masked line; per row as
 * it enters, the hairline draws from the left, then the pull by line, then the
 * body and name fade up (.tm-row delays in globals.css). Reduced motion and no
 * JavaScript: everything final.
 */
export default function Testimonials() {
  return (
    <section id="testimonials" className="px-6 py-[clamp(96px,14vh,150px)] md:px-12">
      <hgroup>
        <Reveal as="h2" variant="fade" className="cap mb-5 text-muted">
          {testimonials.eyebrow}
        </Reveal>
        <Reveal as="p" variant="lines" className="font-serif text-[clamp(48px,6vw,104px)] font-normal leading-[.95]">
          {testimonials.heading}
        </Reveal>
      </hgroup>

      <div className="mt-12 min-[1024px]:mt-16">
        {testimonials.items.map((item, i) => (
          <div key={item.name} className="tm-row">
            <Reveal variant="rule" className="text-line" />
            <figure className="grid grid-cols-1 py-[clamp(48px,5vw,72px)] min-[1024px]:grid-cols-12 min-[1024px]:grid-rows-[auto_auto_1fr] min-[1024px]:gap-x-6">
              <Reveal
                as="span"
                variant="fade"
                aria-hidden="true"
                className="tm-index block font-cormorant text-[clamp(28px,2.4vw,40px)] italic leading-none min-[1024px]:col-[1/4] min-[1024px]:row-start-1"
              >
                {String(i + 1).padStart(2, "0")}
              </Reveal>
              <blockquote className="mt-6 min-[1024px]:col-[4/12] min-[1024px]:row-[1/4] min-[1024px]:mt-0">
                <Reveal
                  as="p"
                  variant="lines"
                  aria-hidden="true"
                  className="tm-pull font-cormorant text-[clamp(28px,7vw,40px)] font-medium leading-[1.15] min-[1024px]:text-[clamp(32px,3.6vw,60px)]"
                >
                  <span className="tm-mark">“</span>
                  {/* One text node with its closing mark, so the mark can't wrap alone. */}
                  {`${item.pull}”`}
                </Reveal>
                <Reveal as="p" variant="fade" className="tm-body mt-7 max-w-[62ch] text-ink/80">
                  {item.body}
                </Reveal>
              </blockquote>
              <Reveal
                as="figcaption"
                variant="fade"
                className="tm-name mt-7 font-outfit text-[12px] uppercase leading-[1.4] tracking-[.16em] min-[1024px]:col-[1/4] min-[1024px]:row-start-2 min-[1024px]:mt-4"
              >
                {item.name}
              </Reveal>
            </figure>
          </div>
        ))}
        <Reveal variant="rule" className="text-line" />
      </div>
    </section>
  );
}
