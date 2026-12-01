"use client";

import { useEffect, useRef, useState } from "react";
import { heroFilm } from "@/content/media";
import { hero, site } from "@/content/site";
import { useMotion } from "@/lib/gsap";
import { INTRO_KEY, INTRO_SIZES, introIsPlaying } from "@/lib/intro";
import { DUR, EASE, IMAGE_SCALE, MOTION, RISE, STAGGER } from "@/lib/motion";
import HeroFilm from "./HeroFilm";
import HeroStills from "./HeroStills";
import Line from "./LineReveal";
import Lockup from "./Lockup";
import Photo from "./Photo";
import { useSmoothScroll } from "./SmoothScroll";

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const { start } = useSmoothScroll();
  // Intro frames 2-5 are added after hydration (only when the intro plays), so
  // they download after first paint instead of competing with it. They're not
  // shown until 0.33s into the intro; if one is late, the previous frame stays.
  const [laterFrames, setLaterFrames] = useState(false);
  // The film only gets its sources once the preloader is done (right away when it doesn't play).
  const [introDone, setIntroDone] = useState(false);
  // The hero text stays hidden (CSS: html.intro .hero-content) and out of the
  // accessibility tree until the preloader's complete event. Server HTML has it
  // visible, so repeat visits, reduced motion and no-JS never hide it.
  const [textHidden, setTextHidden] = useState(false);
  useEffect(() => {
    if (introIsPlaying()) {
      setLaterFrames(true);
      setTextHidden(true);
    } else setIntroDone(true);
    // If the intro is abandoned (lib/intro.ts timeout drops html.intro), the text comes back.
    const html = document.documentElement;
    const watch = new MutationObserver(() => {
      if (!introIsPlaying()) setTextHidden(false);
    });
    watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);

  useMotion(
    ({ gsap, ScrollTrigger }) => {
      if (introIsPlaying() && !laterFrames) return; // build the intro once every frame is in the DOM
      if (!introIsPlaying()) setIntroDone(true); // the intro was skipped by its timeout (lib/intro.ts)
      const mm = gsap.matchMedia();
      mm.add(MOTION, (ctx) => {
        // Intro: photos cycle in a small frame while the counter runs, then it opens to full screen.
        if (introIsPlaying()) {
          window.scrollTo(0, 0);
          const html = document.documentElement;
          html.setAttribute("data-intro-run", ""); // stops the fallback in lib/intro.ts
          const header = document.querySelector(".site-header");
          const imgs = gsap.utils.toArray<HTMLElement>(".hero-media img:not(.hero-still *)");
          const counter = { v: 0 };

          // Take over from the pre-paint CSS (html.intro) with matching inline states.
          gsap.set(".hero-media", { clipPath: "inset(37% 41.5% 37% 41.5%)" });
          gsap.set(imgs, { autoAlpha: 0 });
          gsap.set(imgs[0], { autoAlpha: 1 });
          gsap.set(".hero-content", { visibility: "hidden" });
          gsap.set(".hero-ln > span", { opacity: 0, y: RISE });
          gsap.set(".hero-fade", { autoAlpha: 0, y: RISE });
          gsap.set(".hero-shade", { opacity: 0 });
          gsap.set(header, { autoAlpha: 0 });

          // The preloader's complete event: the counter has reached 100 and faded. Only now
          // is the text layer shown and its reveal timeline created. Recorded in this
          // matchMedia context (ctx.add), so it is reverted with everything else.
          const onPreloaderComplete = ctx.add("onPreloaderComplete", () => {
            // Starts 600ms later, once the photo opening behind it is past 60% settled.
            gsap
              .timeline({ delay: DUR.short })
              .set(".hero-content", { visibility: "visible" })
              .add(() => setTextHidden(false), 0)
              .to(".hero-ln > span", { opacity: 1, y: 0, duration: DUR.medium, stagger: STAGGER.line, ease: EASE }, 0)
              .to(".hero-fade", { autoAlpha: 1, y: 0, duration: DUR.medium, stagger: STAGGER.item, ease: EASE }, 0.3);
          });

          // The counter runs for one long beat, then the frame opens over another.
          const OPEN = DUR.long;
          const intro = gsap.timeline({ defaults: { ease: EASE, duration: DUR.long } });
          intro.to(
            counter,
            {
              v: 100,
              ease: "none",
              onUpdate: () => {
                if (countRef.current) countRef.current.textContent = String(Math.round(counter.v)).padStart(3, "0");
              },
            },
            0,
          );
          imgs.forEach((img, i) => {
            if (i) intro.set(img, { autoAlpha: 1 }, (OPEN / imgs.length) * i);
          });
          intro
            .to(".intro-ui", { autoAlpha: 0, duration: DUR.short }, OPEN)
            .add(() => onPreloaderComplete(), OPEN + DUR.short)
            // Explicit start shape: the browser shortens the computed inset() to two
            // values, which would make the frame open from the bottom-left corner.
            .fromTo(
              ".hero-media",
              { clipPath: "inset(37% 41.5% 37% 41.5%)" },
              { clipPath: "inset(0% 0% 0% 0%)" },
              OPEN,
            )
            .fromTo(".hero-final", { scale: IMAGE_SCALE }, { scale: 1 }, OPEN)
            .to(".hero-shade", { opacity: 1, duration: DUR.medium }, OPEN + DUR.short)
            .to(header, { autoAlpha: 1, duration: DUR.short }, OPEN + DUR.long)
            .add(() => {
              try {
                sessionStorage.setItem(INTRO_KEY, "1");
              } catch {}
              html.classList.remove("intro");
              start();
              setIntroDone(true);
            }, OPEN + DUR.long)
            // Recalculate triggers once everything has settled, not mid-animation.
            .eventCallback("onComplete", () => ScrollTrigger.refresh());
        }
      });
      return () => mm.revert();
    },
    { scope: root, dependencies: [laterFrames] },
  );

  return (
    <section ref={root} id="top" className="relative h-svh min-h-[560px] overflow-hidden bg-ground">
      <div className="hero-media absolute inset-0 overflow-hidden">
        {/* Intro-only photos: display:none (and so never loaded) and removed once the intro has played. */}
        {!introDone && hero.cycle.map((src, i) => (
          <div key={src} className="hero-cycle absolute inset-0">
            {/* Each frame is a full-size photo clipped to the small intro window, so it
                needs full-width resolution. The first one paints before hydration; it is
                lazy (so never fetched while display:none) and preloaded by introScript
                only when the intro plays. */}
            {(i === 0 || laterFrames) && <Photo src={src} alt="" sizes={INTRO_SIZES} />}
          </div>
        ))}
        {/* The poster (the film's first frame, and the LCP image) with the film over it, or
            the first still under html.hero-still. Whichever is display:none is lazy, so it is
            never downloaded; the visible one is preloaded by introScript. */}
        <div className="hero-final absolute inset-0">
          <div className="hero-film absolute inset-0">
            <picture>
              <source srcSet={`${heroFilm.poster.avif} ${heroFilm.poster.width}w`} sizes="100vw" type="image/avif" />
              <source srcSet={heroFilm.poster.webp} type="image/webp" />
              {/* eslint-disable-next-line @next/next/no-img-element -- poster in public/media, preloaded by introScript */}
              <img
                src={heroFilm.poster.jpg}
                alt={hero.stills[0].alt}
                width={heroFilm.poster.width}
                height={heroFilm.poster.height}
                loading="lazy"
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </picture>
            <HeroFilm ready={introDone} />
          </div>
          <div className="hero-still absolute inset-0">
            <HeroStills />
          </div>
        </div>
        {/* Clear over the top quarter. Behind the type it is set for contrast on the brightest
            frames of the film: headline over 3:1, small text over 4.5:1, at 1440 and 390. */}
        <div className="hero-shade absolute inset-0 bg-[linear-gradient(to_bottom,rgba(20,18,16,0)_25%,rgba(20,18,16,.48)_55%,rgba(20,18,16,.64)_78%,rgba(20,18,16,.76)_100%)]" />
      </div>

      <div
        aria-hidden="true"
        className="intro-ui pointer-events-none absolute inset-0 z-[var(--z-preloader)] flex flex-col items-center justify-between pb-[18vh] pt-[24vh] text-ink"
      >
        <Lockup />
        <span ref={countRef} className="font-serif text-xl tabular-nums">
          000
        </span>
      </div>

      {/* The block's bottom edge sits 12% of the hero height above the bottom. */}
      <div
        aria-hidden={textHidden || undefined}
        className="hero-content absolute inset-x-0 bottom-[12%] flex flex-col items-center px-pad text-center text-white"
      >
        <h1 className="font-cormorant text-[clamp(44px,7.2vw,138px)] font-medium leading-[.95] tracking-[-.01em]">
          <span className="sr-only">{hero.srPrefix} </span>
          <Line reveal={false} className="hero-ln -mb-[.22em] pb-[.22em]">
            {hero.lines[0]}
          </Line>{" "}
          <Line reveal={false} className="hero-ln -mb-[.22em] pb-[.22em]">
            <em className="font-medium">{hero.lines[1]}</em>
          </Line>
        </h1>
        <p className="hero-fade mt-tight copy font-outfit font-light text-white/[.86]">{hero.text}</p>
        <p className="hero-fade mt-tight label text-white/[.86]">{site.location}</p>
      </div>
    </section>
  );
}
