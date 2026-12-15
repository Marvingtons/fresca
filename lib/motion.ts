import type { Motion } from "./gsap";
import { scheduleReveal } from "./revealQueue";

/** Media queries for gsap.matchMedia(). Animations only run under MOTION. */
export const MOTION = "(prefers-reduced-motion: no-preference)";
export const DESKTOP_MOTION = "(min-width: 861px) and (prefers-reduced-motion: no-preference)";

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * The motion system. Every reveal on the page, GSAP or CSS, uses this one easing
 * and one of these three durations, and animates transform or opacity only.
 * The CSS side is --rv-ease and --rv-s / --rv-m / --rv-l in app/globals.css.
 *
 *   S  0.6s  fades: paragraphs, captions, labels, list rows
 *   M  0.9s  lines of type rising through their masks, hairlines
 *   L  1.4s  photos: plate and slide wipes, the photo settling inside
 *
 * Scroll-linked motion (parallax, the pinned Approach stage) follows the scroll
 * with no easing of its own; Lenis is the only easing there (CLAUDE.md).
 */
export const DUR = { s: 0.6, m: 0.9, l: 1.4 } as const;

/** A cubic-bezier as an easing function GSAP accepts, without CustomEase. */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 24; i++) {
      t = (lo + hi) / 2;
      if (f(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return f(y1, y2, t);
  };
}

/** The reveal easing, cubic-bezier(.22,.61,.36,1). */
export const EASE = bezier(0.22, 0.61, 0.36, 1);
export const EASE_CSS = "cubic-bezier(0.22, 0.61, 0.36, 1)";

/** Masked line reveals: every `.ln.rv` inside root slides up when it enters. */
export function revealLines({ gsap, ScrollTrigger }: Motion, root: Element) {
  root.querySelectorAll<HTMLElement>(".rv").forEach((line) => {
    const tween = gsap.from(line.firstElementChild, { yPercent: 110, duration: DUR.m, ease: EASE, paused: true });
    queueOnEnter(ScrollTrigger, line, "top 88%", tween);
  });
}

/**
 * Plays a paused reveal when `trigger` reaches `start`, once, through the
 * section queue (lib/revealQueue.ts). With `root`, it waits for the photos
 * in it to be decoded first.
 */
export function queueOnEnter(
  ScrollTrigger: Motion["ScrollTrigger"],
  trigger: Element,
  start: string,
  tl: { play: () => unknown; totalDuration: () => number },
  root?: Element,
) {
  return ScrollTrigger.create({
    trigger,
    start,
    once: true,
    onEnter: () => {
      const go = () => scheduleReveal(trigger, tl.totalDuration() * 1000, () => tl.play());
      if (root) void decoded(root).then(go);
      else go();
    },
  });
}

/**
 * Resolves once every photo inside `root` is decoded, so no decode lands in the
 * middle of an animation. Gives up after `cap` ms (a slow network): the reveal
 * then plays and the photo paints when it arrives.
 */
export function decoded(root: Element | null, cap = 1200): Promise<void> {
  const imgs = root ? Array.from(root.querySelectorAll("img")) : [];
  if (!imgs.length) return Promise.resolve();
  // A photo hidden behind a transform wipe is clipped out of view, so lazy
  // loading would wait for the wipe that is waiting for it. Ask for it now.
  imgs.forEach((img) => (img.loading = "eager"));
  const all = Promise.all(imgs.map((img) => img.decode().catch(() => {}))).then(() => {});
  return Promise.race([all, new Promise<void>((r) => setTimeout(r, cap))]);
}

