"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/content/site";
import { loadMotion } from "@/lib/gsap";
import { DUR, EASE, HERO_HOLD, HERO_PUSH, prefersReducedMotion } from "@/lib/motion";
import { HERO_TALL, HERO_WIDE, lookup } from "@/lib/photos";
import Photo from "./Photo";

const { stills } = hero;

/** How far a still can be enlarged before it passes its own pixels, on this screen. */
function room(src: string, box: Element) {
  const { entry } = lookup(src);
  const tall = entry.tall?.length && window.matchMedia(HERO_TALL.media).matches;
  const width = Math.max(...(tall ? entry.tall! : entry.widths));
  const ratio = tall ? 3 / 5 : entry.width / entry.height;
  return width / Math.max(box.clientWidth, box.clientHeight * ratio);
}

/** The next still that needs no enlarging, or is at least as large as the first one. */
function nextStill(current: number, box: Element) {
  const enough = Math.min(1, room(stills[0].src, box));
  for (let step = 1; step < stills.length; step++) {
    const i = (current + step) % stills.length;
    if (room(stills[i].src, box) >= enough) return i;
  }
  return current;
}

/**
 * The hero's fallback: shown under html.hero-still instead of the film (reduced motion,
 * Save-Data, or play() refused), and then only the first photo, still. The sequence
 * below runs only with `ready`, which nothing sets today.
 *
 * The hero photos, one at a time: each holds for HERO_HOLD with a slow push-in,
 * then crossfades to the next. Only two layers are ever in the DOM, the current
 * photo and the next one, which loads during the hold (a late photo extends the
 * hold, it never fades in half loaded). It starts when `ready` (the preloader is
 * done) and pauses while the hero is off screen or the tab is hidden.
 * No still is pushed past its own pixels, and one too small for the screen is skipped.
 * Reduced motion or Save-Data: the first photo only, still.
 */
export default function HeroStills({ ready = false }: { ready?: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [next, setNext] = useState<number | null>(null); // null: not running

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (ready && root.current && !prefersReducedMotion() && !connection?.saveData) setNext(nextStill(0, root.current));
  }, [ready]);

  // One run per photo: hold with the push-in, then crossfade, then move on.
  useEffect(() => {
    const el = root.current;
    if (next === null || next === current || !el) return;
    const [now, over] = Array.from(el.children) as HTMLElement[];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cancelled = false;
    let onScreen = true;
    let tl: { pause: () => unknown; resume: () => unknown; kill: () => unknown } | undefined;

    const sync = () => (onScreen && !document.hidden ? tl?.resume() : tl?.pause());
    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(el);
    document.addEventListener("visibilitychange", sync);
    const stop = () => reduce.matches && setNext(null);
    reduce.addEventListener("change", stop);

    loadMotion().then(({ gsap }) => {
      if (cancelled) return;
      const hold = gsap.timeline();
      tl = hold;
      hold.fromTo(now, { scale: 1 }, { scale: Math.max(1, Math.min(HERO_PUSH, room(stills[current].src, el))), duration: HERO_HOLD, ease: EASE, force3D: true }).add(() => {
        const img = over.querySelector("img")!;
        img.decode().then(
          () => {
            if (cancelled) return;
            const fade = gsap.timeline({
              onComplete: () => {
                setCurrent(next);
                setNext(nextStill(next, el));
              },
            });
            tl = fade.to(over, { opacity: 1, duration: DUR.long, ease: EASE });
            sync();
          },
          () => {}, // the photo failed to load: stay on this one
        );
      });
      sync();
    });

    return () => {
      cancelled = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", stop);
      tl?.kill();
    };
  }, [next, current]);

  const layers = next === null || next === current ? [current] : [current, next];
  return (
    <div ref={root} className="absolute inset-0">
      {layers.map((i, layer) => (
        // Opacity is GSAP's from here on: the next layer mounts at 0 and keeps its
        // element (same key) when it becomes the current one.
        <div key={i} aria-hidden={layer ? true : undefined} ref={mount(layer)} className="absolute inset-0">
          <Photo src={stills[i].src} alt={stills[i].alt} sizes={HERO_WIDE.sizes} tall eager={next !== null} priority={i === 0 && next === null} />
        </div>
      ))}
    </div>
  );
}

/** A layer that mounts as the next photo starts hidden; React never touches it again. */
const hide = (el: HTMLDivElement | null) => {
  if (el && !el.dataset.mounted) {
    el.dataset.mounted = "";
    el.style.opacity = "0";
  }
};
const keep = (el: HTMLDivElement | null) => {
  if (el) el.dataset.mounted = "";
};
const mount = (layer: number) => (layer ? hide : keep);
