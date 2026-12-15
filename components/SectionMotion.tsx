"use client";

/**
 * Scroll animations for sections that are otherwise server-rendered, so their
 * copy (content/site.ts) stays out of the client JavaScript (docs/PERF.md).
 * Each component renders nothing; it finds its section by id and animates it
 * once GSAP has loaded (lib/gsap.ts). Animations only run under MOTION.
 */
import { useMotion } from "@/lib/gsap";
import { DUR, EASE, MOTION, decoded, queueOnEnter, revealLines } from "@/lib/motion";

const byId = (id: string) => document.getElementById(id)!;


export function PromisesMotion() {
  useMotion(
    (m) => {
      const { gsap } = m;
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        revealLines(m, byId("process"));
        // As each row rises the number darkens. Photos are never faded or veiled: an
        // earlier scrubbed veil left them part-washed whenever a row stopped short
        // of the trigger's end.
        gsap.utils.toArray<HTMLElement>(".promise-row").forEach((row) => {
          // From #8a8478 (globals.css, 3.3:1 on the ground, the minimum for 30px type)
          // to ink, as an ink copy fading in over it: opacity only, locked to the scroll.
          gsap.fromTo(
            row.querySelector(".promise-n-ink"),
            { opacity: 0 },
            { opacity: 1, ease: "none", scrollTrigger: { trigger: row, start: "top 85%", end: "top 35%", scrub: true } },
          );
        });
      });
      return () => mm.revert();
    },
    { scope: "process" },
  );
  return null;
}

export function FooterMotion() {
  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // The giant wordmark rises into place.
        gsap.fromTo(
          ".f-word",
          { yPercent: 40 },
          { yPercent: 4, ease: "none", scrollTrigger: { trigger: byId("contact"), start: "center bottom", end: "bottom bottom", scrub: true } },
        );
      });
      return () => mm.revert();
    },
    { scope: "contact" },
  );
  return null;
}

export function StudioWallMotion() {
  // Two things move, once each: every plate's reveal, and the statement's lines rising
  // in turn. The wall doesn't drift: moving all of it up only opened a gap under Pl. 07.
  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        let statement: ReturnType<typeof gsap.from> | null = null;
        // The statement's lines rise one after another, 90ms apart, as the block enters.
        const lines = gsap.utils.toArray<HTMLElement>("#about [data-statement] .ln > span");
        if (lines.length) {
          const tween = gsap.from(lines, { yPercent: 110, duration: DUR.m, ease: EASE, stagger: 0.09, paused: true });
          queueOnEnter(ScrollTrigger, lines[0].parentElement!, "top 88%", tween);
          statement = tween;
        }

        // The caption fades as it slides under the fixed header.
        gsap.to(".wall-caption", {
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: ".wall-caption", start: "top 150px", end: "top 80px", scrub: true },
        });

        // Everything this section reveals, so it can be finished at the section's end.
        const reveals: { progress: (p?: number) => number | unknown; pause: () => unknown }[] = statement ? [statement] : [];

        // Every plate the same way, once: the frame opens from the bottom while the
        // photo settles from 1.08 to 1; its caption fades in after. The opening is two
        // opposite translations on one clock (StudioWall.tsx, .pl-wipe), not a clip-path,
        // so the compositor runs it without repainting the photo.
        gsap.utils.toArray<HTMLElement>(".pl").forEach((pl) => {
          const tl = gsap.timeline({ paused: true, defaults: { duration: DUR.l, ease: EASE } });
          tl.fromTo(pl.querySelector(".pl-wipe"), { yPercent: 100 }, { yPercent: 0 }, 0)
            .fromTo(pl.querySelector(".pl-img"), { yPercent: -100, scale: 1.08 }, { yPercent: 0, scale: 1 }, 0)
            .fromTo(pl.querySelector(".pl-label"), { opacity: 0 }, { opacity: 1, duration: DUR.s }, 0.35);
          // A screen ahead, the photo is fetched and decoded; at 92% it plays.
          ScrollTrigger.create({ trigger: pl, start: "top bottom+=100%", once: true, onEnter: () => void decoded(pl) });
          queueOnEnter(ScrollTrigger, pl, "top 92%", tl, pl);
          reveals.push(tl);
        });

        gsap.utils.toArray<HTMLElement>("#about .art-p, #about .wall-aside > span").forEach((el) => {
          const tween = gsap.from(el, { opacity: 0, duration: DUR.s, ease: EASE, paused: true });
          queueOnEnter(ScrollTrigger, el, "top 88%", tween);
          reveals.push(tween);
        });

        // The wall is settled before (02) Selected projects comes into view: on a fast
        // scroll, any reveal still running (a plate takes 1.4s) is brought to its end
        // over 0.3s once the next section's top is half a screen below the screen.
        ScrollTrigger.create({
          trigger: "#work",
          start: "top bottom+=50%",
          onEnter: () =>
            reveals.forEach((r) => {
              const at = r.progress() as number;
              if (at <= 0 || at >= 1) return;
              r.pause();
              gsap.to(r, { progress: 1, duration: 0.3, ease: EASE, overwrite: true });
            }),
        });
      });
      return () => mm.revert();
    },
    { scope: "about" },
  );
  return null;
}
