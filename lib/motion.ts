import type { CSSProperties } from "react";
import type { Motion } from "./gsap";

/**
 * The site's one motion system. Every animation takes its easing, duration,
 * stagger and distance from here: GSAP through these constants, CSS through the
 * custom properties in `motionVars`, which app/layout.tsx sets on <html>. Change
 * a value here and both follow.
 *
 *   - At most three things move at any scroll position.
 *     (A staggered group counts as one thing.)
 *   - Text waits until the photo in its section is 60% settled (SETTLED).
 *   - A section starts moving when its top is 15% into the viewport (ENTER).
 *   - The hero and (01) The studio keep their own timings, as on main.
 *   - Reduced motion: no pins, no scrubs, everything in its final state.
 */

/** Media queries for gsap.matchMedia(). Animations only run under MOTION. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
/** The studio wall only. */
export const DESKTOP_MOTION = "(min-width: 861px) and (prefers-reduced-motion: no-preference)";

/** The one easing. Scrubbed tweens are the exception: they follow the scroll ("none") and SCRUB smooths them. */
const BEZIER = [0.22, 0.61, 0.36, 1] as const;
export const EASE = "fresca";

/** Seconds. */
export const DUR = {
  /** Hover, header, small fades. */
  short: 0.6,
  /** Text reveals, image fades. */
  medium: 1.1,
  /** Hero, scene changes, drawings. */
  long: 1.8,
} as const;

/** Seconds a hairline takes to draw from the left. */
export const RULE = 0.8;

/** Seconds between lines of text, and between items of a group. */
export const STAGGER = { line: 0.09, item: 0.14 } as const;

/** ScrollTrigger scrub for all scroll-linked work. */
export const SCRUB = 1.4;

/** How far text rises, in px. */
export const RISE = 16;

/** Photo parallax, as a percentage of the image's height: the whole travel, end to end. */
export const PARALLAX = 10;

/** Scale of a photo under the pointer. */
export const IMAGE_SCALE = 1.04;

/** A photo enters with a wipe from its bottom edge (DUR.medium) and settles from this scale. */
export const WIPE_SCALE = 1.12;
export const WIPE_FROM = "inset(100% 0% 0% 0%)";
export const WIPE_TO = "inset(0% 0% 0% 0%)";

/** Pixels the header lockup comes down on load. */
export const LOCKUP_DROP = 8;

/** How far into a photo's animation its text may start. */
export const SETTLED = 0.6;

/** Part of the viewport an element's top must clear before it starts moving. */
export const ENTER_INSET = 15;
export const ENTER = `top ${100 - ENTER_INSET}%`;

const ms = (s: number) => `${Math.round(s * 1000)}ms`;

/** The same values as CSS custom properties, set on <html>. */
export const motionVars = {
  "--ease": `cubic-bezier(${BEZIER.join(", ")})`,
  "--dur-short": ms(DUR.short),
  "--dur-medium": ms(DUR.medium),
  "--dur-long": ms(DUR.long),
  "--stagger-line": ms(STAGGER.line),
  "--stagger-item": ms(STAGGER.item),
  "--rule": ms(RULE),
  "--wipe-scale": String(WIPE_SCALE),
  "--lockup-drop": `${LOCKUP_DROP}px`,
  "--rise": `${RISE}px`,
  "--image-scale": String(IMAGE_SCALE),
} as CSSProperties;

/**
 * BEZIER as a function of progress, for GSAP and Lenis (GSAP's CustomEase would
 * be another download). x(t) is monotonic, so bisection finds t.
 */
export function ease(x: number) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const [x1, y1, x2, y2] = BEZIER;
  const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const t = (lo + hi) / 2;
    if (at(x1, x2, t) < x) lo = t;
    else hi = t;
  }
  return at(y1, y2, (lo + hi) / 2);
}

/** Registers the easing as GSAP's default (lib/gsap.ts). */
export function setupMotion(gsap: Motion["gsap"]) {
  gsap.registerEase(EASE, ease);
  gsap.defaults({ ease: EASE, duration: DUR.medium });
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Opens a [data-wipe] frame (app/globals.css, "photo wipe"), once its photo has loaded
 * or a second has passed. data-settled, when it is done, hands the photo over to hover.
 */
export function wipe(frame: Element) {
  if (frame.hasAttribute("data-on") || frame.hasAttribute("data-queued-wipe")) return;
  frame.setAttribute("data-queued-wipe", "");
  let begun = false;
  const go = () => {
    if (begun) return;
    begun = true;
    frame.setAttribute("data-on", "");
    window.setTimeout(() => frame.setAttribute("data-settled", ""), DUR.medium * 1000 + 50);
  };
  const img = frame.querySelector("img");
  if (!img || img.complete) return go();
  img.addEventListener("load", go, { once: true });
  window.setTimeout(go, 1000);
}

/** Masked line reveals: every `.ln.rv` inside root slides up when it enters. */
export function revealLines(gsap: Motion["gsap"], root: Element) {
  root.querySelectorAll<HTMLElement>(".rv").forEach((line) => {
    gsap.from(line.firstElementChild, {
      yPercent: 110,
      duration: 1.2,
      ease: "power4.out",
      scrollTrigger: { trigger: line, start: "top 88%" },
    });
  });
}
