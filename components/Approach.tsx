"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { approach } from "@/content/site";
import { useMotion } from "@/lib/gsap";
import { DUR, ENTER_INSET, SCRUB } from "@/lib/motion";
import ApproachDrawing from "./ApproachDrawing";
import Photo from "./Photo";

const { panels } = approach;
const pad2 = (n: number) => String(n).padStart(2, "0");

/** The pinned layout: app/globals.css uses the same query. */
const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

/** The pin, in screens of scroll. */
const ALONE = 0.4; // the headline on its own
const DOCK = 0.6; // it docks into the top row
const ARRIVE = 0.4; // the first scene arrives
const HOLD = 1; // every scene holds this long
const CHANGE = 0.8; // one scene gives way to the next
/** When scene i is fully in place. */
const settled = (i: number) => ALONE + DOCK + ARRIVE + i * (HOLD + CHANGE);
/** When scene i becomes the active one: its drawing starts and the counter turns. */
const active = (i: number) => (i ? settled(i) - CHANGE / 2 : ALONE + DOCK);
const PIN = settled(panels.length - 1) + HOLD;
/** Seconds the outgoing scene takes to fade: the incoming one starts then. */
const FADE = DUR.short / 2;

/**
 * (04) Approach. From 1024px the section pins (CSS sticky, so engaging it shifts
 * nothing) and one scrubbed timeline plays through it: the headline alone on
 * one line, then docked in the top row, then one full-screen scene per step. On a scene
 * change the outgoing scene fades; then, on a timer, the incoming title rises out of its
 * mask, its drawing draws itself and its photo wipes in.
 *
 * Under 1024px nothing pins: three stacked blocks, each part revealing as it enters.
 * Reduced motion: no pin at any width, everything in place, drawings complete.
 *
 * Performance: transforms, opacity and clip-path only. Everything is reverted on unmount.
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
          // Pinned, a scene's parts are revealed by the timeline instead.
          if (window.matchMedia(PINNED).matches && entry.target.closest("[data-scene]")) continue;
          entry.target.setAttribute("data-on", "");
          entry.target.querySelector("[data-drawing]")?.classList.add("drawn");
          if (entry.target.matches(".ap-photo")) window.setTimeout(() => entry.target.setAttribute("data-settled", ""), DUR.medium * 1000 + 50);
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
        const count = q(".ap-count-now")[0] as HTMLElement;
        const scenes = q("[data-scene]") as HTMLElement[];
        const parts = (scene: HTMLElement) => scene.querySelectorAll(".ap-rv");
        const timers: number[] = [];

        // Back to the start, unseen: no transition runs.
        const reset = (scene: HTMLElement) => {
          scene.setAttribute("data-reset", "");
          parts(scene).forEach((el) => {
            el.removeAttribute("data-on");
            el.removeAttribute("data-settled");
          });
          scene.querySelector("[data-drawing]")!.classList.remove("drawn");
          void scene.offsetWidth;
        };
        const show = (i: number, wait: boolean) => {
          const scene = scenes[i];
          window.clearTimeout(timers[i]);
          reset(scene);
          scene.removeAttribute("data-reset");
          scene.setAttribute("data-live", "");
          timers[i] = window.setTimeout(
            () => {
              parts(scene).forEach((el) => el.setAttribute("data-on", ""));
              scene.querySelector("[data-drawing]")!.classList.add("drawn");
              timers[i] = window.setTimeout(() => scene.querySelector(".ap-photo")!.setAttribute("data-settled", ""), DUR.medium * 1000 + 50);
            },
            wait ? FADE * 1000 : 0,
          );
        };
        const hide = (i: number) => {
          window.clearTimeout(timers[i]);
          scenes[i].removeAttribute("data-live");
          timers[i] = window.setTimeout(() => reset(scenes[i]), FADE * 1000 + 30);
        };
        scenes.forEach(reset);

        let shown = -1;
        const follow = () => {
          const t = tl.time();
          let now = -1;
          while (now < panels.length - 1 && t >= active(now + 1)) now++;
          if (now === shown) return;
          if (shown >= 0) hide(shown);
          if (now >= 0) show(now, shown >= 0);
          shown = now;
          const digits = pad2(Math.max(now, 0) + 1);
          if (digits === count.textContent) return;
          count.textContent = digits;
          count.animate([{ transform: "translateY(110%)" }, { transform: "none" }], { duration: DUR.short * 1000, easing: getComputedStyle(section).getPropertyValue("--ease") });
        };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: SCRUB, invalidateOnRefresh: true },
          onUpdate: () => follow(),
        });
        // The large headline, one line, lifts and is gone before the docked one fades in.
        tl.fromTo(".ap-fill", { scaleX: 0 }, { scaleX: 1, duration: PIN }, 0)
          .fromTo(".ap-headline", { y: 0, opacity: 1 }, { y: () => -window.innerHeight * 0.12, opacity: 0, duration: DOCK * 0.5 }, ALONE)
          .fromTo([".ap-dock", ".ap-count", ".ap-line"], { opacity: 0 }, { opacity: 1, duration: DOCK * 0.4 }, ALONE + DOCK * 0.55);

        follow();
        // A refresh mid-scroll (a photo loading) re-renders the timeline without its onUpdate.
        ScrollTrigger.addEventListener("refresh", follow);
        return () => {
          ScrollTrigger.removeEventListener("refresh", follow);
          timers.forEach((id) => window.clearTimeout(id));
          count.textContent = pad2(1);
          // Going back to the stacked layout: nothing is left hidden or undrawn.
          scenes.forEach((scene) => {
            scene.removeAttribute("data-reset");
            scene.removeAttribute("data-live");
            parts(scene).forEach((el) => el.setAttribute("data-on", ""));
            scene.querySelector("[data-drawing]")!.classList.add("drawn");
          });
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
        {/* The top row's middle, where the headline docks. */}
        <span className="ap-dock font-cormorant font-medium leading-none" aria-hidden="true">
          <span>{approach.heading[0]}</span>
          <em>{approach.heading[1]}</em>
        </span>
        <p className="ap-count label tabular-nums text-on-dark" aria-hidden="true">
          <span className="tick">
            <span className="ap-count-now">{pad2(1)}</span>
          </span>{" "}
          / {pad2(panels.length)}
        </p>

        <div className="ap-scenes">
          {panels.map((panel, i) => (
            <article key={panel.title} data-scene={i} className="ap-scene">
              <div className="ap-text ap-rv">
                <span className="ap-no block font-cormorant text-[length:var(--text-small)] font-medium italic leading-none">{pad2(i + 1)}</span>
                <h3 className="mt-tight font-cormorant text-[length:var(--text-scene)] font-medium leading-[.9]">
                  <span className="rv-line-mask">
                    <span className="rv-line">{panel.title}</span>
                  </span>
                </h3>
                <p className="ap-copy font-outfit font-light text-ground/80">{panel.text}</p>
              </div>
              <div className="ap-rv">
                <ApproachDrawing kind={panel.drawing} />
              </div>
              <div data-wipe="held" data-zoom="" className="ap-photo ap-rv">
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
