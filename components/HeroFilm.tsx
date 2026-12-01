"use client";

import { useEffect, useRef } from "react";
import { heroFilm, type FilmSource } from "@/content/media";
import { FILM_RATE } from "@/lib/motion";
import { HERO_STILL } from "@/lib/intro";

type Connection = { effectiveType?: string };

/**
 * The hero film, layered over the poster and slowed to FILM_RATE. It has no sources
 * until `ready` (the preloader has finished), so it never competes with the intro for
 * bandwidth. It stays invisible until its first "playing" event, so the poster is
 * never replaced by a black frame. Under html.hero-still (reduced motion or Save-Data,
 * set in <head> by lib/intro.ts) it is never requested; if the browser refuses to play
 * it, it sets that class itself and the first still shows instead.
 */
export default function HeroFilm({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    const html = document.documentElement;
    if (!ready || !video || html.classList.contains(HERO_STILL)) return;

    const { connection } = navigator as Navigator & { connection?: Connection };
    const small = window.innerWidth < 768 || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "");
    const files: FilmSource[] = small ? [heroFilm.mp4720] : [heroFilm.webm1080, heroFilm.mp41080];
    const sources = files.map((file) => {
      const source = document.createElement("source");
      source.src = file.src;
      source.type = file.type;
      return source;
    });
    video.append(...sources);

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let onScreen = true;
    let stopped = false;
    const still = () => {
      stopped = true;
      video.pause();
      html.classList.add(HERO_STILL);
    };
    const slow = () => {
      video.playbackRate = FILM_RATE;
    };
    const play = () => {
      if (stopped) return;
      video.play().catch((error: DOMException) => {
        // AbortError is our own pause(); anything else is a refusal (Low Power Mode, no file).
        if (!stopped && error.name !== "AbortError") still();
      });
    };
    const sync = () => (onScreen && !document.hidden ? play() : video.pause());
    const reveal = () => video.classList.remove("opacity-0");
    const onReduce = () => reduce.matches && still();

    const observer = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      sync();
    });
    observer.observe(video.closest("section") ?? video);
    // Browsers reset the rate when a file loads, and some again when playback starts.
    video.addEventListener("loadedmetadata", slow);
    video.addEventListener("play", slow);
    video.addEventListener("playing", reveal, { once: true });
    document.addEventListener("visibilitychange", sync);
    reduce.addEventListener("change", onReduce);

    video.muted = true; // the property, not just the attribute, is what allows autoplay
    video.load();
    sync();

    return () => {
      stopped = true;
      observer.disconnect();
      video.removeEventListener("loadedmetadata", slow);
      video.removeEventListener("play", slow);
      video.removeEventListener("playing", reveal);
      document.removeEventListener("visibilitychange", sync);
      reduce.removeEventListener("change", onReduce);
      video.pause();
      sources.forEach((source) => source.remove());
    };
  }, [ready]);

  return (
    <video
      ref={ref}
      muted
      playsInline
      loop
      preload="none"
      aria-hidden="true"
      tabIndex={-1}
      disablePictureInPicture
      className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-long"
    />
  );
}
