"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { approach } from "@/content/site";
import { useMotion } from "@/lib/gsap";
import { ENTER, ENTER_INSET, RISE, SCRUB, STAGGER } from "@/lib/motion";
import ApproachDrawing from "./ApproachDrawing";
import Photo from "./Photo";

const { panels } = approach;
const pad2 = (n: number) => String(n).padStart(2, "0");

/** The pinned layout: app/globals.css uses the same query. */
const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** The pin, in screens of scroll. */
const ALONE = 0.4; // the headline on its own
const DOCK = 0.6; // it docks into the top row
const ARRIVE = 0.4; // the first scene fades in
const HOLD = 1; // every scene holds this long
const CHANGE = 0.8; // one scene gives way to the next
/** When scene i is fully in place. */
const settled = (i: number) => ALONE + DOCK + ARRIVE + i * (HOLD + CHANGE);
/** When scene i becomes the active one: its drawing starts and the counter turns. */
const active = (i: number) => (i ? settled(i) - CHANGE / 2 : ALONE + DOCK);
const PIN = settled(panels.length - 1) + HOLD;
/** How far a scene's text and photo move as they come and go, in px. */
const SHIFT = 24;

/**
 * (04) Approach. From 1024px the section pins (CSS sticky, so engaging it shifts
 * nothing) and one scrubbed timeline plays through it: the headline alone, the
 * headline docking into the top row, then one full-screen scene per step. A scene
 * change sends the outgoing text and photo 24px left as they fade, then brings the
 * incoming ones from 24px right; the drawings dissolve into each other, and each
 * draws itself once, on a timer, when its scene becomes active.
 *
 * Under 1024px nothing pins: three stacked blocks, each part revealing as it enters.
 * Reduced motion: no pin at any width, everything in place, drawings complete.
 *
 * Performance: transforms and opacity only. Everything is reverted on unmount.
 */
export default function Approach() {
  const root = useRef<HTMLElement>(null);

  // Stacked layout: reveal each part, and draw each drawing, as it enters.
  useEffect(() => {
    const section = root.current!;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute("data-on", "");
          if (!window.matchMedia(PINNED).matches) entry.target.querySelector("[data-drawing]")?.classList.add("drawn");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: `0px 0px -${ENTER_INSET}% 0px` },
    );
    section.querySelectorAll(".ap-rv").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();

      mm.add(PINNED, () => {
        const section = root.current!;
        const q = gsap.utils.selector(section);
        const one = (sel: string) => q(sel)[0] as HTMLElement;
        const headline = one(".ap-headline");
        const dock = one(".ap-dock");
        const count = one(".ap-count-now");
        const [line1, line2] = q(".ap-headline .rv-line-mask") as HTMLElement[];
        const scenes = q("[data-scene]") as HTMLElement[];
        const drawings = q("[data-drawing]") as HTMLElement[];
        const part = (scene: HTMLElement) => scene.querySelectorAll(".ap-text, .ap-photo");

        // The docked headline, on one line and centred in the top row. Measured from layout
        // boxes (offset*), which transforms never change, in .ap's coordinates.
        const size = (el: Element) => parseFloat(getComputedStyle(el).fontSize);
        const scale = () => size(dock) / size(line1);
        const space = () => size(dock) * 0.24;
        const dockX = () => (section.clientWidth - (line1.offsetWidth + line2.offsetWidth) * scale() - space()) / 2;
        const dockY = (line: HTMLElement) => dock.offsetTop + (dock.offsetHeight - line.offsetHeight * scale()) / 2;
        const fromX = (line: HTMLElement) => headline.offsetLeft + line.offsetLeft;
        // .ap-headline is centred with translate -50%, which offsetTop does not include.
        const fromY = (line: HTMLElement) => headline.offsetTop - headline.offsetHeight / 2 + line.offsetTop;

        let shown = -1;
        const follow = () => {
          const t = tl.time();
          let now = -1;
          while (now < panels.length - 1 && t >= active(now + 1)) now++;
          if (now === shown) return;
          shown = now;
          for (let i = 0; i <= now; i++) drawings[i].classList.add("drawn");
          count.textContent = pad2(Math.max(now, 0) + 1);
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: SCRUB, invalidateOnRefresh: true },
          onUpdate: () => follow(),
        });
        gsap.set(scenes.flatMap((s) => [...part(s)]), { opacity: 0, x: SHIFT });
        gsap.set(drawings, { opacity: 0 });

        tl.fromTo(".ap-fill", { scaleX: 0 }, { scaleX: 1, duration: PIN }, 0)
          .fromTo(line1, { x: 0, y: 0, scale: 1 }, { x: () => dockX() - fromX(line1), y: () => dockY(line1) - fromY(line1), scale, duration: DOCK }, ALONE)
          .fromTo(
            line2,
            { x: 0, y: 0, scale: 1 },
            { x: () => dockX() + line1.offsetWidth * scale() + space() - fromX(line2), y: () => dockY(line2) - fromY(line2), scale, duration: DOCK },
            ALONE,
          )
          .fromTo([".ap-count", ".ap-line"], { opacity: 0 }, { opacity: 1, duration: DOCK / 2 }, ALONE + DOCK / 2)
          .to(part(scenes[0]), { opacity: 1, x: 0, duration: ARRIVE }, ALONE + DOCK)
          .to(drawings[0], { opacity: 1, duration: ARRIVE / 4 }, ALONE + DOCK);
        for (let i = 1; i < scenes.length; i++) {
          const at = settled(i) - CHANGE;
          tl.to(part(scenes[i - 1]), { opacity: 0, x: -SHIFT, duration: CHANGE / 2 }, at)
            .to(part(scenes[i]), { opacity: 1, x: 0, duration: CHANGE / 2 }, at + CHANGE / 2)
            .to(drawings[i - 1], { opacity: 0, duration: CHANGE * 0.6 }, at)
            .to(drawings[i], { opacity: 1, duration: CHANGE * 0.6 }, at + CHANGE * 0.4);
        }

        // Before the pin: the headline rises and fades in as the section scrolls up to the top.
        gsap
          .timeline({ scrollTrigger: { trigger: section, start: ENTER, end: "top top", scrub: SCRUB } })
          .fromTo(".ap-headline .rv-line", { y: RISE, opacity: 0 }, { y: 0, opacity: 1, stagger: STAGGER.line, ease: "none" }, 0);

        follow();
        // A refresh mid-scroll (a photo loading) re-renders the timeline without its onUpdate.
        ScrollTrigger.addEventListener("refresh", follow);
        return () => {
          ScrollTrigger.removeEventListener("refresh", follow);
          count.textContent = pad2(1);
          // Going back to the stacked layout: nothing is left undrawn.
          drawings.forEach((d) => d.classList.add("drawn"));
        };
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="approach" aria-label="My approach" className="ap-wrap text-ground" style={{ "--pin": PIN } as CSSProperties}>
      <div className="blueprint ap relative overflow-hidden px-pad py-section">
        <div className="ap-grid" aria-hidden="true" />

        <hgroup>
          <h2 className="ap-label cap text-on-dark">{approach.eyebrow}</h2>
          <p className="ap-headline ap-rv font-cormorant font-medium leading-[.95]">
            <span className="rv-line-mask">
              <span className="rv-line">{approach.heading[0]}</span>
            </span>{" "}
            <span className="rv-line-mask">
              <span className="rv-line">
                <em>{approach.heading[1]}</em>
              </span>
            </span>
          </p>
        </hgroup>
        {/* The top row's middle, where the headline docks. Its font size is the docked size. */}
        <span className="ap-dock" aria-hidden="true" />
        <p className="ap-count label tabular-nums text-on-dark" aria-hidden="true">
          <span className="ap-count-now">{pad2(1)}</span> / {pad2(panels.length)}
        </p>

        <div className="ap-scenes">
          {panels.map((panel, i) => (
            <article key={panel.title} data-scene={i} className="ap-scene">
              <div className="ap-text ap-rv">
                <span className="block font-cormorant text-[length:var(--text-small)] font-medium italic leading-none">{pad2(i + 1)}</span>
                <h3 className="mt-tight font-cormorant text-[length:var(--text-scene)] font-medium leading-[.9]">{panel.title}</h3>
                <p className="ap-copy font-outfit font-light text-ground/80">{panel.text}</p>
              </div>
              <div className="ap-rv">
                <ApproachDrawing kind={panel.drawing} />
              </div>
              <div className="ap-photo ap-rv">
                <Photo src={panel.photo.src} alt={panel.photo.alt} sizes="(min-width: 1024px) 24vw, 100vw" box={4 / 5} style={{ objectPosition: panel.photo.focus }} />
              </div>
            </article>
          ))}
        </div>

        <div className="ap-line" aria-hidden="true">
          <div className="ap-fill" />
        </div>
      </div>
    </section>
  );
}
