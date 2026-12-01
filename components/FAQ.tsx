import { faq } from "@/content/site";
import Reveal from "./Reveal";
import { FaqMotion } from "./SectionMotion";

// One answer open at a time. <details name> makes the group exclusive in the browser
// itself, so it works without JavaScript and under reduced motion. Otherwise FaqMotion
// takes over, to open and close over 600ms (the browser's own toggle is instant).
export default function FAQ() {
  return (
    <section id="faq" className="grid grid-cols-1 gap-x-gutter gap-y-block bg-ground-2 px-pad py-section min-[1024px]:grid-cols-12">
      <div className="min-[1024px]:col-[1/6]">
        <hgroup>
          <Reveal as="h2" variant="fade" className="cap text-muted-2">
            {faq.eyebrow}
          </Reveal>
          <Reveal as="p" variant="lines" className="mt-tight section-h leading-[.98]">
            {faq.heading}
          </Reveal>
        </hgroup>
      </div>
      <div className="min-w-0 min-[1024px]:col-[6/13]">
        <Reveal variant="rule" className="text-ink" />
        {faq.items.map((item, i) => (
          <Reveal key={item.q} variant="fade" index={i} className="rule-b">
            <details open={i === 0} name="faq" className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-gutter py-inner [&::-webkit-details-marker]:hidden">
                <h3 className="font-serif text-[length:var(--text-small)] font-normal leading-[1.2]">{item.q}</h3>
                <span
                  aria-hidden="true"
                  className="faq-mark grid h-10 w-10 flex-none place-items-center rounded-full border border-line"
                >
                  +
                </span>
              </summary>
              <div data-answer className="overflow-hidden">
                <p className="copy pb-inner text-body">{item.a}</p>
              </div>
            </details>
          </Reveal>
        ))}
      </div>
      <FaqMotion />
    </section>
  );
}
