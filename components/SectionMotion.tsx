"use client";

/**
 * Scroll animations for sections that are otherwise server-rendered, so their
 * copy (content/site.ts) stays out of the client JavaScript (docs/PERF.md).
 * Each component renders nothing; it finds its section by id and animates it
 * once GSAP has loaded (lib/gsap.ts). Animations only run under MOTION.
 */
import { useEffect } from "react";
import { useMotion } from "@/lib/gsap";
import { DUR, ENTER, MOTION, PARALLAX, RISE, SCRUB, revealLines } from "@/lib/motion";

const byId = (id: string) => document.getElementById(id)!;

export function PromisesMotion() {
  // The plan drawing (PlanIllustration) draws on once 35% of it is on screen.
  // Plain IntersectionObserver: it should not wait for GSAP.
  useEffect(() => {
    const plan = document.querySelector("#process [data-plan]");
    if (!plan) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        plan.querySelectorAll(".plan").forEach((svg) => svg.classList.add("drawn"));
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(plan);
    return () => io.disconnect();
  }, []);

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
            { color: "#1D1C1A", ease: "none", scrollTrigger: { trigger: row, start: ENTER, end: "top 35%", scrub: SCRUB } },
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
          { yPercent: 4, ease: "none", scrollTrigger: { trigger: byId("contact"), start: "center bottom", end: "bottom bottom", scrub: SCRUB } },
        );
      });
      return () => mm.revert();
    },
    { scope: "contact" },
  );
  return null;
}

export function StudioWallMotion() {
  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        revealLines(gsap, byId("about"));

        // Each plate fades in as it enters; its photo drifts inside the frame. Nothing else.
        gsap.utils.toArray<HTMLElement>(".pl").forEach((pl) => {
          gsap.from(pl, { opacity: 0, y: RISE, duration: DUR.medium, scrollTrigger: { trigger: pl, start: ENTER } });
          // A top-anchored photo drifts half as far and ends flush with the frame's top edge.
          const img = pl.querySelector<HTMLElement>(".pl-img")!;
          gsap.fromTo(
            img,
            { yPercent: -PARALLAX / 2 },
            { yPercent: img.dataset.focus === "top" ? 0 : PARALLAX / 2, ease: "none", scrollTrigger: { trigger: pl, start: "top bottom", end: "bottom top", scrub: SCRUB } },
          );
        });

        gsap.utils.toArray<HTMLElement>(".art-p").forEach((el) => {
          gsap.from(el, { opacity: 0, y: RISE, duration: DUR.medium, scrollTrigger: { trigger: el, start: ENTER } });
        });
      });
      return () => mm.revert();
    },
    { scope: "about" },
  );
  return null;
}
