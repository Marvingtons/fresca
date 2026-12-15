import { cta, promises } from "@/content/site";
import Line from "./LineReveal";
import Photo from "./Photo";
import { PromisesMotion } from "./SectionMotion";

export default function Promises() {


  return (
    <section id="process" className="px-pad py-[clamp(96px,14vh,160px)]">
      <div className="flex flex-wrap items-end justify-between gap-x-20 gap-y-8 border-b border-line pb-14">
        <div className="min-w-0 flex-[1_1_560px]">
          {/* The eyebrow names the section, so it is the H2; the display line is its subheading. */}
          <hgroup>
            <h2 className="cap mb-5 text-muted">{promises.eyebrow}</h2>
            {/* Karen's heading is a full sentence, so it runs smaller than the old two-word lines. */}
            <p className="max-w-[17em] text-balance font-serif text-[clamp(34px,3.6vw,60px)] font-normal leading-[1.04]">
              <Line>{promises.heading[0]}</Line>{" "}
              <Line>
                <em>{promises.heading[1]}</em>
              </Line>
            </p>
          </hgroup>
        </div>
        <div className="flex max-w-[360px] flex-col items-start gap-6">
          <p className="text-body">{promises.intro}</p>
          <a className="pill pill-dark" href={cta.href}>
            {cta.label}
          </a>
        </div>
      </div>

      {promises.rows.map((row, i) => (
        <div
          key={row.title}
          // The last row has no rule under it: the Approach section's own top rule
          // closes the section, so two rules don't frame an empty band at the end.
          className={`promise-row grid grid-cols-[minmax(60px,.4fr)_minmax(0,1.3fr)_minmax(0,1.1fr)] items-start gap-x-10 gap-y-6 py-9 max-md:grid-cols-[44px_minmax(0,1fr)] ${
            i < promises.rows.length - 1 ? "border-b border-line" : "pb-0"
          }`}
        >
          {/* The number darkens as its row rises: an ink copy fades in over it
              (SectionMotion.tsx), so only opacity animates. */}
          <span className="promise-n relative font-serif text-[30px] italic leading-none text-muted">
            {String(i + 1).padStart(2, "0")}
            <span aria-hidden="true" className="promise-n-ink absolute inset-0 text-ink opacity-0">
              {String(i + 1).padStart(2, "0")}
            </span>
          </span>
          <div>
            <h3 className="mb-3 font-serif text-[clamp(30px,2.8vw,44px)] font-normal leading-[1.05]">{row.title}</h3>
            <p className="max-w-[440px] text-body">{row.text}</p>
          </div>
          <div className="promise-media relative aspect-[16/10] overflow-hidden max-md:col-span-full">
            <Photo
              src={row.image.src}
              alt={row.image.alt}
              sizes="(min-width: 861px) 38vw, 100vw"
              box={16 / 10}
              style={row.image.focus ? { objectPosition: row.image.focus } : undefined}
            />
          </div>
        </div>
      ))}
      <PromisesMotion />
    </section>
  );
}
