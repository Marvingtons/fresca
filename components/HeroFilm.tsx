"use client";

import { useEffect, useRef } from "react";
import { heroFilm, type FilmSource } from "@/content/media";
import { introIsPlaying } from "@/lib/intro";
import { prefersReducedMotion } from "@/lib/motion";

type Connection = { saveData?: boolean; effectiveType?: string };

/**
 * The hero film, layered over the poster. It has no sources until `ready` (the
 * poster, the LCP image, has loaded), so it never competes with it for bandwidth.
 * The preloader uses no network, so the film loads while it plays.
 *
 * While the preloader runs (html.intro) the film is held on its first frame:
 * once it can play it is started, paused at once and sought to 0, then faded in
 * over the poster (the two frames match). It plays from 0 when the preloader
 * completes (4.35s, or the end of the short version's opening), so its first
 * cut (1.04s in, about 5.39s) lands after the headline reveal. If it is not ready by then,
 * the poster stays and the film fades in and plays whenever it is ready.
 *
 * It stays invisible until it has a frame to show, so the poster is never
 * replaced by a black frame. Reduced motion or Save-Data: never requested.
 */
export default function HeroFilm({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!ready || !video) return;
    const connection = (navigator as Navigator & { connection?: Connection }).connection;
    if (prefersReducedMotion() || connection?.saveData) return;

    const small = window.innerWidth < 768 || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "");
    const files: FilmSource[] = small ? [heroFilm.mp4720] : [heroFilm.webm1080, heroFilm.mp41080];
    for (const file of files) {
      const source = document.createElement("source");
      source.src = file.src;
      source.type = file.type;
      video.append(source);
    }

    const html = document.documentElement;
    let held = introIsPlaying(); // until the preloader completes
    let primed = false; // the first frame is decoded and shown
    let onScreen = true;
    let blocked = false; // autoplay refused (Low Power Mode etc.): keep the poster
    const play = () => {
      if (blocked || (held && primed)) return;
      video.play().catch((error: DOMException) => {
        if (error.name === "NotAllowedError") blocked = true;
      });
    };
    const sync = () => (onScreen && !document.hidden ? play() : video.pause());
    const reveal = () => video.classList.remove("opacity-0");

    // The first "playing" event: a frame is decoded. Held: pause, back to 0,
    // and fade in once the seek has landed. Otherwise fade in and keep playing.
    const onPlaying = () => {
      video.removeEventListener("playing", onPlaying);
      primed = true;
      if (!held) return reveal();
      video.pause();
      reveal();
    };
    // The preloader's complete signal (html.intro removed): play from 0.
    const watch = new MutationObserver(() => {
      if (!held || introIsPlaying()) return;
      held = false;
      watch.disconnect();
      if (primed && !video.paused) return;
      sync();
    });
    if (held) watch.observe(html, { attributes: true, attributeFilter: ["class"] });

    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    observer.observe(video.closest("section") ?? video);
    video.addEventListener("playing", onPlaying);
    document.addEventListener("visibilitychange", sync);

    video.muted = true; // the property, not just the attribute, is what allows autoplay
    video.load();
    play();

    return () => {
      observer.disconnect();
      watch.disconnect();
      video.removeEventListener("playing", onPlaying);
      video.removeEventListener("seeked", reveal);
      document.removeEventListener("visibilitychange", sync);
      video.pause();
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
      className="absolute inset-0 h-full w-full object-cover opacity-0 transition-opacity duration-[400ms] ease-out"
    />
  );
}
