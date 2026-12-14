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

/** Plates travel a third less than the drift distance, with smoothing. */
const PLATE_TRAVEL = 2 / 3;
const PLATE_SCRUB = 1.2;
/** The wall is laid out (StudioWall.tsx) from 1024px, a single column under it. */
const WALL_MOTION = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";

export function StudioWallMotion({ drift }: { drift: number }) {
  // Only three things move: each plate's reveal (once), the drift (plates and
  // the text beside them together, from 1024px), and the statement's lines rising in turn.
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

        gsap.utils.toArray<HTMLElement>("#about .art-p").forEach((el) => {
          gsap.from(el, { opacity: 0, duration: 1, ease: "power2.out", scrollTrigger: { trigger: el, start: "top 88%" } });
        });
      });

      // Desktop: plates and the text beside them drift up together, at one speed, so
      // the rows stay aligned and the text stays centred on its plate. The drift
      // starts once the section's top reaches the top of the screen, when the caption
      // row has faded, so Pl. 01 and Pl. 02 never close on it.
      mm.add(WALL_MOTION, () => {
        gsap.to("#about [data-drift]", {
          y: () => -window.innerHeight * drift * PLATE_TRAVEL,
          ease: "none",
          scrollTrigger: { trigger: byId("about"), start: "top top", end: "bottom top", scrub: PLATE_SCRUB, invalidateOnRefresh: true },
        });
      });
      return () => mm.revert();
    },
    { scope: "about" },
  );
  return null;
}
