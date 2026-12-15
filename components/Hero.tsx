"use client";

import { useEffect, useRef, useState } from "react";
import { heroFilm } from "@/content/media";
import { HERO_UNDERLINE, hero, site } from "@/content/site";
import { useMotion } from "@/lib/gsap";
import { introIsPlaying } from "@/lib/intro";
import { DUR, EASE, EASE_CSS, MOTION } from "@/lib/motion";
import { scheduleReveal } from "@/lib/revealQueue";
import { BRUSH_UNDERLINE } from "./brushUnderline";
import HeroFilm from "./HeroFilm";
import Line from "./LineReveal";
import { useSmoothScroll } from "./SmoothScroll";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const poster = useRef<HTMLImageElement>(null);
  const { start } = useSmoothScroll();
  // The film starts loading once the poster (the LCP image) has loaded, whether or
  // not the preloader is playing: the preloader uses no network.
  const [posterLoaded, setPosterLoaded] = useState(false);
  // The hero text stays hidden (CSS: globals.css, html.intro) and out of the
  // accessibility tree until the preloader's opening starts growing. Server HTML has
  // it visible, so no-JS never hides it.
  const [textHidden, setTextHidden] = useState(false);
  useEffect(() => {
    const img = poster.current;
    const loaded = () => setPosterLoaded(true);
    if (img?.complete && img.naturalWidth) loaded();
    else img?.addEventListener("load", loaded, { once: true });

    const html = document.documentElement;
    const shown = () => !introIsPlaying() || html.getAttribute("data-preloader-stage") === "open";
    setTextHidden(!shown());
    const watch = new MutationObserver(() => {
      if (shown()) setTextHidden(false);
    });
    watch.observe(html, { attributes: true, attributeFilter: ["class", "data-preloader-stage"] });
    return () => {
      watch.disconnect();
      img?.removeEventListener("load", loaded);
    };
  }, []);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, (ctx) => {
        const html = document.documentElement;

        // Hero parallax: the photo sinks while the text rises and fades. With the
        // preloader it starts when the preloader completes (4.35s), after the
        // ring focus has eased back.
        const parallax = ctx.add("parallax", () => {
          gsap.to(".hero-final", {
            yPercent: 14,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
          });
          gsap.to(".hero-content", {
            yPercent: -40,
            opacity: 0,
            ease: "none",
            scrollTrigger: { trigger: root.current, start: "top top", end: "70% top", scrub: true },
          });
        });

        if (!introIsPlaying()) return void parallax();

        // Preloader (components/Preloader.tsx). Take over from the pre-paint CSS
        // (globals.css, html.intro) with matching inline states.
        const header = document.querySelector(".site-header");
        gsap.set(".hero-ln > span", { y: 0, yPercent: 110 });
        gsap.set(".hero-fade", { opacity: 0, y: 14 });
        gsap.set(header, { opacity: 0 });
        // Held hidden until its reveal starts: at translateY(110%) the tops of the
        // tall capitals still reach into their line masks.
        gsap.set(".hero-content", { visibility: "hidden" });
        // The brush underline (HERO_UNDERLINE) waits, wiped out, for the ring to fade.
        // Inline, so it stays hidden after html.intro (and its CSS) is gone.
        const mask = root.current?.querySelector<HTMLElement>(".hero-ul-mask");
        const inner = root.current?.querySelector<HTMLElement>(".hero-ul-in");
        if (mask && inner) {
          mask.style.transform = "translateX(-100%)";
          inner.style.transform = "translateX(100%)";
        }
        const k = html.getAttribute("data-preloader") === "short" ? 0.8 : 1;

        // 3.85s, 0.60s after the opening starts growing (scaled for the short version).
        // `drawAt`: when the underline starts, on the same timeline.
        const reveal = ctx.add("reveal", (delay: number, drawAt: number) => {
          gsap
            .timeline({ delay })
            .set(".hero-content", { visibility: "visible" }, 0)
            // Booked in the section queue, so nothing below starts while it runs.
            .add(() => root.current && scheduleReveal(root.current, (Math.max(DUR.m + 0.1, drawAt + DUR.m * k)) * 1000, () => {}), 0)
            .to(".hero-ln > span", { yPercent: 0, duration: DUR.m, stagger: 0.1, ease: EASE }, 0)
            .to(".hero-fade", { opacity: 1, y: 0, duration: DUR.s, stagger: 0.08, ease: EASE }, 0.25)
            .to(header, { opacity: 1, duration: DUR.s, ease: EASE }, 0)
            // The underline draws left to right as the ring fades: 900ms (0.8x in the
            // short version) on the site's easing, done before the film's first cut
            // (5.39s). A CSS transition, so it runs on the compositor.
            .add(() => {
              if (!mask || !inner) return;
              const t = `transform ${DUR.m * k}s ${EASE_CSS}`;
              mask.style.transition = t;
              inner.style.transition = t;
              mask.style.transform = "none";
              inner.style.transform = "none";
            }, drawAt);
        });
        // Follows the preloader's signals on <html> (components/preloaderController.ts).
        // GSAP loads after hydration, so it may already be past 3.25 here.
        let stage = 0;
        const step = ctx.add("step", (now?: boolean) => {
          const done = !introIsPlaying();
          // 3.25s, the opening grows: the reveals start 0.60s later (3.85s) and
          // the underline 0.70s later (3.95s), as the ring fades (both scaled for
          // the short version).
          if (stage < 1 && (done || html.getAttribute("data-preloader-stage") === "open")) {
            stage = 1;
            if (now) reveal(0, 0);
            else reveal(0.6 * k, 0.1 * k);
          }
          // Complete (html.intro removed): the parallax starts, scrolling unlocks
          // (SmoothScroll stops Lenis while html.intro is set) and triggers are
          // recalculated now everything has settled.
          if (done) {
            watch.disconnect();
            parallax();
            start();
            ScrollTrigger.refresh();
          }
        });
        const watch = new MutationObserver(() => step());
        watch.observe(html, { attributes: true, attributeFilter: ["class", "data-preloader-stage"] });
        step(true);
        return () => watch.disconnect();
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} id="top" className="relative h-svh min-h-[560px] overflow-hidden bg-ground">
      <div className="hero-media absolute inset-0 overflow-hidden">
        {/* Poster (the film's first frame, and the LCP image) with the film over it.
            .hero-focus carries the ring focus during the preloader (globals.css) and
            .hero-final the parallax, so both layers move as one. The poster paints
            under the preloader from the first frame. */}
        <div className="hero-focus absolute inset-0">
        <div className="hero-final absolute inset-0 scale-[1.06]">
          <picture>
            <source srcSet={heroFilm.poster.avif} type="image/avif" />
            <source srcSet={heroFilm.poster.webp} type="image/webp" />
            {/* eslint-disable-next-line @next/next/no-img-element -- poster in public/media, preloaded in the layout */}
            <img
              ref={poster}
              data-hero-poster=""
              src={heroFilm.poster.jpg}
              alt={hero.image.alt}
              width={heroFilm.poster.width}
              height={heroFilm.poster.height}
              fetchPriority="high"
              className="absolute inset-0 h-full w-full object-cover"
            />
          </picture>
          <HeroFilm ready={posterLoaded} />
        </div>
        </div>
        {/* Clear over the top 45% so the upper photo stays bright; darkens toward the type. */}
        <div className="hero-shade absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,18,16,0)_45%,rgba(20,18,16,.72)_100%)]" />
      </div>

      {/* The headline stays where it was (its block once ended 12% above the
          bottom); the spacing below it is in globals.css (.hero-content). */}
      <div
        aria-hidden={textHidden || undefined}
        className="hero-content absolute inset-x-0 flex flex-col items-center px-pad text-center text-white"
      >
        <h1 className="font-cormorant text-[length:var(--hero-f)] font-medium leading-[.95] tracking-[-.01em]">
          <span className="sr-only">{hero.srPrefix} </span>
          <Line reveal={false} className="hero-ln -mb-[.22em] pb-[.22em]">
            {hero.lines[0]}
          </Line>{" "}
          {HERO_UNDERLINE ? (
            <UnderlinedLine text={hero.lines[1]} />
          ) : (
            <Line reveal={false} className="hero-ln -mb-[.22em] pb-[.22em]">
              <em className="font-medium">{hero.lines[1]}</em>
            </Line>
          )}
        </h1>
        <p className="hero-fade hero-tagline max-w-[34ch] font-outfit font-light text-white/[.86]">{hero.text}</p>
        <p className="hero-fade hero-location font-outfit text-[12px] font-normal uppercase tracking-[.18em] text-white/70">{site.location}</p>
      </div>
    </section>
  );
}

/**
 * The headline's last line with a gold brush stroke under its last word
 * (punctuation after the word stays outside it).
 *
 * The stroke draws while the line is still rising, so it can't be inside the
 * line's mask. It sits in a copy of the line laid over it outside the mask
 * (.hero-ul-ghost: hidden text, same font and alignment, never moved), so it is
 * positioned from the word's final resting box by layout alone. Absolute, so it
 * takes no space and shifts nothing. Styles: globals.css. Without the preloader
 * (no JavaScript, reduced motion) it is simply there.
 */
function UnderlinedLine({ text }: { text: string }) {
  const [, before = "", word = text, after = ""] = text.match(/^(.*\s)?(\S+?)([.,;:!?\u2026]*)$/) ?? [];
  return (
    <span className="relative block">
      <Line reveal={false} className="hero-ln -mb-[.22em] pb-[.22em]">
        <em className="font-medium">
          {before}
          <span className="hero-lastword">{word}</span>
          {after}
        </em>
      </Line>
      <span className="hero-ul-ghost" aria-hidden="true">
        <em className="font-medium">
          {before}
          <span className="hero-lastword">
            {word}
            {/* The draw is a wipe made of transforms: the mask slides in from the
                left while its contents slide the other way, so the stroke holds
                still under a moving edge. */}
            <span className="hero-ul-mask">
              <span className="hero-ul-in">
                <svg
                  className="hero-underline"
                  viewBox={BRUSH_UNDERLINE.viewBox}
                  preserveAspectRatio="none"
                  focusable="false"
                  dangerouslySetInnerHTML={{ __html: BRUSH_UNDERLINE.inner }}
                />
              </span>
            </span>
          </span>
          {after}
        </em>
      </span>
    </span>
  );
}
