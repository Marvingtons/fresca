"use client";

import { useEffect, useRef, useState } from "react";
import { hero } from "@/content/site";
import { loadMotion } from "@/lib/gsap";
import { DUR, EASE, HERO_HOLD, HERO_PUSH, prefersReducedMotion } from "@/lib/motion";
import { HERO_WIDE } from "@/lib/photos";
import Photo from "./Photo";

const { stills } = hero;

/**
 * The hero photos, one at a time: each holds for HERO_HOLD with a slow push-in,
 * then crossfades to the next. Only two layers are ever in the DOM, the current
 * photo and the next one, which loads during the hold (a late photo extends the
 * hold, it never fades in half loaded). It starts when `ready` (the preloader is
 * done) and pauses while the hero is off screen or the tab is hidden.
 * Reduced motion or Save-Data: the first photo only, still.
 */
export default function HeroStills({ ready }: { ready: boolean }) {
  const root = useRef<HTMLDivElement>(null);
  const [current, setCurrent] = useState(0);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: { saveData?: boolean } };
    if (ready && !prefersReducedMotion() && !connection?.saveData) setRunning(true);
  }, [ready]);

  // One run per photo: hold with the push-in, then crossfade, then move on.
  useEffect(() => {
    const el = root.current;
    if (!running || !el) return;
    const [now, next] = Array.from(el.children) as HTMLElement[];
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
    const stop = () => reduce.matches && setRunning(false);
    reduce.addEventListener("change", stop);

    loadMotion().then(({ gsap }) => {
      if (cancelled) return;
      const hold = gsap.timeline();
      tl = hold;
      hold.fromTo(now, { scale: 1 }, { scale: HERO_PUSH, duration: HERO_HOLD, ease: EASE, force3D: true }).add(() => {
        const img = next.querySelector("img")!;
        img.decode().then(
          () => {
            if (cancelled) return;
            const fade = gsap.timeline({ onComplete: () => setCurrent((i) => (i + 1) % stills.length) });
            tl = fade.to(next, { opacity: 1, duration: DUR.long, ease: EASE });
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
  }, [running, current]);

  const layers = running ? [current, (current + 1) % stills.length] : [current];
  return (
    <div ref={root} className="hero-final absolute inset-0">
      {layers.map((i, layer) => (
        // Opacity is GSAP's from here on: the next layer mounts at 0 and keeps its
        // element (same key) when it becomes the current one.
        <div key={i} aria-hidden={layer ? true : undefined} ref={mount(layer)} className="absolute inset-0">
          <Photo src={stills[i].src} alt={stills[i].alt} sizes={HERO_WIDE.sizes} tall eager priority={i === 0 && !running} />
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
