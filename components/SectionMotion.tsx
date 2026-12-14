"use client";

/**
 * Scroll animations for sections that are otherwise server-rendered, so their
 * copy (content/site.ts) stays out of the client JavaScript (docs/PERF.md).
 * Each component renders nothing; it finds its section by id and animates it
 * once GSAP has loaded (lib/gsap.ts). Animations only run under MOTION.
 */
import { useMotion } from "@/lib/gsap";
import { MOTION, revealLines } from "@/lib/motion";

const byId = (id: string) => document.getElementById(id)!;


export function PromisesMotion() {
  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        revealLines(gsap, byId("process"));
        // As each row rises the number darkens. Photos are never faded or veiled: an
        // earlier scrubbed veil left them part-washed whenever a row stopped short
        // of the trigger's end.
        gsap.utils.toArray<HTMLElement>(".promise-row").forEach((row) => {
          gsap.fromTo(
            row.querySelector(".promise-n"),
            { color: "#8a8478" }, // 3.3:1 on the ground, the minimum for 30px type
            { color: "#1D1C1A", ease: "none", scrollTrigger: { trigger: row, start: "top 85%", end: "top 35%", scrub: 0.8 } },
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
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // The statement's lines rise one after another, 90ms apart, as the block enters.
        const lines = gsap.utils.toArray<HTMLElement>("#about [data-statement] .ln > span");
        if (lines.length) {
          gsap.from(lines, {
            yPercent: 110,
            duration: 1.2,
            ease: "power4.out",
            stagger: 0.09,
            scrollTrigger: { trigger: lines[0].parentElement, start: "top 88%" },
          });
        }

        // The caption fades as it slides under the fixed header.
        gsap.to(".wall-caption", {
          opacity: 0,
          ease: "none",
          scrollTrigger: { trigger: ".wall-caption", start: "top 150px", end: "top 80px", scrub: true },
        });

        // Every plate the same way, once: the frame wipes open from the bottom while
        // the photo settles from 1.08 to 1; its caption fades in after.
        gsap.utils.toArray<HTMLElement>(".pl").forEach((pl) => {
          const enter = { trigger: pl, start: "top 92%" };
          gsap.fromTo(
            pl.querySelector(".pl-frame"),
            { clipPath: "inset(100% 0% 0% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.4, ease: "power3.out", scrollTrigger: enter },
          );
          gsap.fromTo(pl.querySelector(".pl-img"), { scale: 1.08 }, { scale: 1, duration: 1.4, ease: "power3.out", scrollTrigger: enter });
          gsap.from(pl.querySelector(".pl-label"), { opacity: 0, duration: 0.8, delay: 0.35, ease: "power2.out", scrollTrigger: enter });
        });

        gsap.utils.toArray<HTMLElement>("#about .art-p, #about .wall-aside > span").forEach((el) => {
          gsap.from(el, { opacity: 0, duration: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
      });
      return () => mm.revert();
    },
    { scope: "about" },
  );
  return null;
}
