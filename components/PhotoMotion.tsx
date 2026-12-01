"use client";

import { useEffect } from "react";
import { useMotion } from "@/lib/gsap";
import { ENTER_INSET, MOTION, PARALLAX, prefersReducedMotion, SCRUB, wipe } from "@/lib/motion";

/**
 * Every photo under the hero: [data-wipe] frames open as they enter, unless their section's
 * sequence does it (data-wipe="held"), and [data-parallax] layers drift inside their frames.
 * Renders nothing. Reduced motion: neither.
 */
export default function PhotoMotion() {
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          wipe(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: `0px 0px -${ENTER_INSET}% 0px` },
    );
    // A browser counts a photo clipped to nothing as out of view and never loads it ahead, so
    // its frame, which is not clipped, asks for it a screen and a half early.
    const ahead = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          ahead.unobserve(entry.target);
          const img = entry.target.querySelector("img");
          if (img) img.loading = "eager";
        }
      },
      { rootMargin: "150% 0px" },
    );
    document.querySelectorAll("[data-wipe]").forEach((el) => ahead.observe(el));
    document.querySelectorAll('[data-wipe]:not([data-wipe="held"])').forEach((el) => io.observe(el));
    return () => {
      io.disconnect();
      ahead.disconnect();
    };
  }, []);

  useMotion(({ gsap }) => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      // The layer is 112% of its frame (app/globals.css): PARALLAX of its height is all inside it.
      // A top-anchored photo drifts half as far and ends flush with the frame's top edge.
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((layer) => {
        gsap.fromTo(
          layer,
          { yPercent: -PARALLAX / 2 },
          {
            yPercent: layer.dataset.parallax === "top" ? 0 : PARALLAX / 2,
            ease: "none",
            scrollTrigger: { trigger: layer.parentElement, start: "top bottom", end: "bottom top", scrub: SCRUB },
          },
        );
      });
    });
    return () => mm.revert();
  });
  return null;
}
