import { approach } from "@/content/site";
import ApproachMotion from "./ApproachMotion";
import { Compare, Plan, Tray } from "./ApproachStage";
import BodyCta from "./BodyCta";

/** Runs in the HTML before the section paints: motion layouts only with JavaScript and without reduced motion. */
const FLAG = `try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('ap-motion')}catch(e){}`;

const room = approach.oneRoom;
const n2 = (i: number) => String(i + 1).padStart(2, "0");

/** Each step's own stage: stacked under 1024px, and without motion at any width. */
function OwnStage({ step }: { step: number }) {
  if (step === 0) return <Tray anim />;
  if (step === 1) return <Plan phases={["layout"]} anim={["layout"]} />;
  if (step === 2) return <Plan phases={["layout", "furniture"]} anim={["furniture"]} />;
  if (step === 3) return <Plan phases={["layout", "furniture", "lighting"]} anim={["lighting"]} />;
  return <Compare anim />;
}

/**
 * (04) Approach: one room, start to finish, in five steps (Concept, Layout,
 * Furniture, Lighting, The room). Content in content/site.ts
 * (approach.oneRoom), geometry in components/approachPlan.ts, stages in
 * components/ApproachStage.tsx, motion in components/approachTimeline.ts.
 *
 * 1024px and up, with motion: the section holds one screen for 8.5 screens of
 * scroll. The headline alone, then it docks as one line in the top row and
 * the five steps follow, 1.5 screens each. Text on the left (timed reveals as
 * each step becomes active), one shared stage on the right (scrubbed): the
 * plan drawn in step 02 stays through 04.
 *
 * Under 1024px, with motion: five stacked blocks, each stage playing once on
 * a timer when 30% of it is in view.
 *
 * Reduced motion and no JavaScript: the same stacked blocks, each stage
 * finished; the comparison is the after photo with the before beside it.
 */
export default function Approach() {
  return (
    <section id="approach" aria-label="My approach" className="ap-wrap">
      <script dangerouslySetInnerHTML={{ __html: FLAG }} />
      <div className="ap">
        <div className="ap-grain" aria-hidden="true" />

        <div className="ap-top">
          <h2 className="ap-label cap">{approach.eyebrow}</h2>
          <p className="ap-dock font-cormorant" aria-hidden="true">
            {approach.heading[0]} <em>{approach.heading[1]}</em>
          </p>
          <p className="ap-count cap" aria-hidden="true">
            <span className="ap-count-roll">
              <span className="ap-count-col">
                {room.steps.map((_, i) => (
                  <span key={i}>{n2(i)}</span>
                ))}
              </span>
            </span>{" "}
            / {n2(room.steps.length - 1)}
          </p>
        </div>

        <p className="ap-headline font-cormorant font-medium">
          <span>{approach.heading[0]}</span> <em>{approach.heading[1]}</em>
        </p>

        <div className="ap-steps">
          {room.steps.map((step, i) => (
            <article key={step.title} className="ap-step" data-step={i}>
              <div className="ap-text">
                <span className="ap-num font-cormorant italic">{n2(i)}</span>
                <h3 className="ap-title font-cormorant font-medium">
                  <span className="ap-title-in">{step.title}</span>
                </h3>
                <div className="ap-hr" aria-hidden="true" />
                {"text" in step && step.text && <p className="ap-para">{step.text}</p>}

                {i === 2 && (
                  <ol className="ap-list">
                    {room.furniture.map((f, j) => (
                      <li key={f.name} className="ap-row">
                        <span className="ap-row-n font-cormorant italic">{j + 1}</span>
                        <span className="ap-row-name">
                          {f.name}
                          <span className="ap-row-note">{f.note}</span>
                        </span>
                        <span className="ap-row-size">{f.size}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {i === 3 && (
                  <ol className="ap-list">
                    {room.fixtures.map((f) => (
                      <li key={f.key} className="ap-row">
                        <span className="ap-row-n font-cormorant italic">{f.key}</span>
                        <span className="ap-row-name">
                          {f.name}
                          <span className="ap-row-note">{f.note}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}

                {i === 4 && (
                  <>
                    <ul className="ap-proof">
                      {room.figures.map((f) => (
                        <li key={f.label}>
                          <b className="font-cormorant font-medium">
                            <span className="ap-proof-n" data-to={f.value} aria-hidden="true">
                              {f.value}
                            </span>
                            <span className="sr-only">{f.value}</span>
                          </b>
                          <span className="cap">{f.label}</span>
                        </li>
                      ))}
                    </ul>
                    <BodyCta href={room.cta.href} className="ap-cta">
                      {room.cta.label}
                    </BodyCta>
                  </>
                )}
              </div>
              <div className="ap-own">
                <div className={`ap-stage${i === 4 ? " ap-stage--room" : ""}`}>
                  <OwnStage step={i} />
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* 1024px and up with motion: one stage for all five steps. */}
        <div className="ap-shared">
          <div className="ap-stage">
            <div className="ap-tray-wrap">
              <Tray anim />
            </div>
            <div className="ap-plan-wrap">
              <Plan phases={["layout", "furniture", "lighting"]} anim={["layout", "furniture", "lighting"]} />
            </div>
            <Compare anim shared />
          </div>
        </div>

        <div className="ap-progress" aria-hidden="true">
          <i />
        </div>
        <ApproachMotion />
      </div>
    </section>
  );
}
