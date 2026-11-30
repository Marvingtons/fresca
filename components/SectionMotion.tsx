"use client";

/**
 * Scroll animations for sections that are otherwise server-rendered, so their
 * copy (content/site.ts) stays out of the client JavaScript (docs/PERF.md).
 * Each component renders nothing; it finds its section by id and animates it
 * once GSAP has loaded (lib/gsap.ts). Animations only run under MOTION.
 */
import { useEffect } from "react";
import { useMotion } from "@/lib/gsap";
import { DUR, ENTER, ENTER_INSET, MOTION, PARALLAX, prefersReducedMotion, RISE, SCRUB, revealLines } from "@/lib/motion";

const byId = (id: string) => document.getElementById(id)!;

/** Seconds a row takes: the plan drawing, or the photo's fade and then its text, plus a little so rows never overlap. */
const ROW_TIME = Math.max(DUR.long, DUR.medium + DUR.short) + 0.1;

export function PromisesMotion() {
  // One row at a time: a row that enters waits for the one before it. CSS does the
  // animating (app/globals.css, "process rows"), so this needs no GSAP. A row the
  // reader has already scrolled past is finished at once, so nobody waits for it.
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const waiting: HTMLElement[] = [];
    let playing: HTMLElement | null = null;
    let timer = 0;

    const reveal = (row: HTMLElement) => {
      row.setAttribute("data-on", "");
      row.querySelectorAll(".plan").forEach((svg) => svg.classList.add("drawn"));
    };
    const passed = (row: HTMLElement) => row.getBoundingClientRect().bottom < 0;
    const finish = (row: HTMLElement) => {
      row.setAttribute("data-done", "");
      reveal(row);
    };
    const next = () => {
      window.clearTimeout(timer);
      playing = null;
      for (let row = waiting.shift(); row; row = waiting.shift()) {
        if (passed(row)) {
          finish(row);
          continue;
        }
        playing = row;
        reveal(row);
        timer = window.setTimeout(next, ROW_TIME * 1000);
        return;
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const row = entry.target as HTMLElement;
          // Also true for rows a jump (anchor, End key) has carried past.
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          if (!row.hasAttribute("data-queued")) {
            row.setAttribute("data-queued", "");
            waiting.push(row);
          } else if (row === playing && passed(row)) {
            finish(row);
            next();
          }
        }
        if (!playing) next();
      },
      { rootMargin: `0px 0px -${ENTER_INSET}% 0px` },
    );
    byId("process")
      .querySelectorAll("[data-row]")
      .forEach((row) => io.observe(row));
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => revealLines(gsap, byId("process")));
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
