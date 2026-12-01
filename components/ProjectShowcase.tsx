"use client";

import { type CSSProperties, useRef, useState } from "react";
import { showcase } from "@/content/site";
import { type Motion, useMotion } from "@/lib/gsap";
import { DUR, EASE, MOTION, prefersReducedMotion, RISE, SCRUB, SETTLED, STAGGER, WIPE_FROM, WIPE_SCALE, WIPE_TO } from "@/lib/motion";
import { lookup } from "@/lib/photos";
import Photo from "./Photo";
import Reveal from "./Reveal";

const { projects } = showcase;
const pad2 = (n: number) => String(n).padStart(2, "0");
const wrap = (n: number) => (n + projects.length) % projects.length;
/** Slides worth having in the DOM when `n` is showing: it and its neighbours. */
const around = (n: number) => [n, wrap(n + 1), wrap(n - 1)];

/**
 * (02) Selected work. The frame is the screen minus the side margins, 78svh tall
 * (4:5 on phones). While the section pins, the photo grows into it from 60% of the
 * screen's width, then holds at full size for one screen of scroll.
 *
 * No photo is shown larger than its own pixels (CLAUDE.md): a landscape photo fills
 * the frame up to its own size; a portrait is shown whole, centred on the ground.
 */
const GROW = 1; // screens of scroll
const HOLD = 1;
/** Width of the opening window, as a fraction of the viewport. */
const FROM = 0.6;
/** Milliseconds a slide change waits, at most, for its photo. */
const LATEST = 600;

function slideBox(src: string): { style: CSSProperties; sizes: string } {
  const { entry } = lookup(src);
  const width = Math.max(...entry.widths); // the largest file served
  const height = Math.floor((width * entry.height) / entry.width);
  const portrait = entry.height > entry.width;
  return portrait
    ? { style: { aspectRatio: `${entry.width} / ${entry.height}`, height: "100%", maxHeight: height }, sizes: "(min-width: 861px) 59vh, 88vw" }
    : { style: { width: "100%", height: "100%", maxWidth: width, maxHeight: height }, sizes: "(min-width: 861px) 100vw, 150vw" };
}

function Arrow({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous project" : "Next project"}
      className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ink/40 bg-transparent text-ink transition-colors hover:bg-ink hover:text-ground"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d={dir === "prev" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
      </svg>
    </button>
  );
}

export default function ProjectShowcase() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const titleRef = useRef<HTMLSpanElement>(null);
  const cur = useRef(0);
  const busy = useRef(false);
  const [shown, setShown] = useState(0); // project whose text is displayed
  // Slides rendered so far: only the current one and its neighbours load, and
  // once loaded a slide stays so going back is instant.
  const [loaded, setLoaded] = useState(() => new Set(around(0)));

  const { run } = useMotion(
    ({ gsap }) => {
      const mm = gsap.matchMedia();
      mm.add(MOTION, () => {
        // The window opens to the full frame; the caption arrives once it is 60% there.
        const closed = () => {
          const x = 50 * (1 - (FROM * window.innerWidth) / frame.current!.offsetWidth);
          return `inset(10% ${x}% 10% ${x}%)`;
        };
        // Set first: a staggered fromTo only hides its first target until it starts.
        gsap.set(".sc-fade", { opacity: 0, y: RISE });
        gsap
          .timeline({
            defaults: { ease: "none" },
            scrollTrigger: { trigger: track.current, start: "top top", end: () => `+=${GROW * window.innerHeight}`, scrub: SCRUB, invalidateOnRefresh: true },
          })
          .fromTo(frame.current, { clipPath: closed }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0)
          .to(".sc-fade", { opacity: 1, y: 0, duration: 1 - SETTLED - STAGGER.item, stagger: STAGGER.item }, SETTLED);
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Prev/next: the incoming photo wipes up, its image settling, while the title slides up out of
  // its mask and the next one slides in. The counter ticks over with the title.
  const go = (dir: 1 | -1) => {
    if (busy.current) return;
    const n = wrap(cur.current + dir);
    setLoaded((prev) => (around(n).every((i) => prev.has(i)) ? prev : new Set([...prev, ...around(n)])));
    const prev = slides.current[cur.current];
    const next = slides.current[n];
    cur.current = n;

    // Reduced motion, or GSAP not loaded yet: a plain swap.
    const swap = () => {
      if (prev) prev.style.opacity = "0";
      if (next) next.style.opacity = "1";
      setShown(n);
    };
    if (prefersReducedMotion()) return swap();
    // The wipe opens on a decoded photo, or after LATEST if it is slow to come.
    busy.current = true;
    const decoded = next?.querySelector("img")?.decode().catch(() => {});
    Promise.race([decoded, new Promise((done) => setTimeout(done, LATEST))]).then(() => {
      if (run(({ gsap }) => wipe(gsap, prev, next, n))) return;
      busy.current = false;
      swap();
    });
  };

  const wipe = (gsap: Motion["gsap"], prev: HTMLDivElement | null, next: HTMLDivElement | null, n: number) => {
    busy.current = true;
    gsap.set(next, { opacity: 1, zIndex: 2 });
    const img = next?.querySelector("img");
    if (img) gsap.fromTo(img, { scale: WIPE_SCALE }, { scale: 1, duration: DUR.medium, ease: EASE, clearProps: "transform" });
    gsap.fromTo(next, { clipPath: WIPE_FROM }, {
      clipPath: WIPE_TO,
      duration: DUR.medium,
      ease: EASE,
      onComplete: () => {
        gsap.set(prev, { opacity: 0, zIndex: 0 });
        gsap.set(next, { zIndex: 1, clearProps: "clipPath" });
        busy.current = false;
      },
    });
    gsap.to(titleRef.current, {
      yPercent: -140,
      duration: DUR.short,
      onComplete: () => {
        setShown(n);
        gsap.fromTo(titleRef.current, { yPercent: 140 }, { yPercent: 0, duration: DUR.medium });
      },
    });
    gsap.fromTo(".sc-city", { opacity: 1 }, { opacity: 0, duration: DUR.short, yoyo: true, repeat: 1 });
  };

  const p = projects[shown];

  return (
    <section
      ref={root}
      id="work"
      aria-label="Selected projects"
      className="pt-section [--hh:72px] md:[--hh:88px]"
      style={{ "--pin": GROW + HOLD } as CSSProperties}
    >
      <Reveal as="h2" variant="fade" className="cap px-pad text-muted">
        {showcase.eyebrow}
      </Reveal>

      <div ref={track} className="h-[calc((1+var(--pin))*100svh)] motion-reduce:h-auto motion-reduce:pb-block">
        {/* The page ground shows around the photo: no backdrop, nothing drawn over it. */}
        <div className="sticky top-0 flex h-svh flex-col justify-center px-pad pt-[var(--hh)] motion-reduce:static motion-reduce:h-auto motion-reduce:pt-block">
          <div ref={frame} className="relative w-full overflow-hidden max-md:aspect-[4/5] max-md:max-h-[calc(100svh-var(--hh)-150px)] md:h-[min(78svh,calc(100svh-var(--hh)-var(--text-row)*1.1-var(--text-label)*1.5-var(--tight)-32px))]">
            {projects.map((project, i) => {
              if (!loaded.has(i)) return null;
              const box = slideBox(project.image.src);
              return (
                // Each slide covers the frame with the ground, so a wipe also clears the photo under a narrower one.
                <div
                  key={project.title}
                  ref={(el) => {
                    slides.current[i] = el;
                  }}
                  aria-hidden={i !== shown || undefined}
                  className={`absolute inset-0 flex items-center justify-center bg-ground ${i === 0 ? "opacity-100" : "opacity-0"}`}
                >
                  <div data-wipe={i === 0 ? "" : undefined} data-zoom="" data-settled={i === 0 ? undefined : ""} className="relative max-w-full overflow-hidden" style={box.style}>
                    <Photo src={project.image.src} alt={project.image.alt} sizes={box.sizes} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Caption row. Phones: title on its own line, then location with the counter
              and arrows. Desktop: title over location on the left, counter and arrows right. */}
          <div className="mt-tight grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-gutter gap-y-1">
            <div className="sc-fade max-md:col-span-2 max-md:min-h-[71px] max-[359px]:min-h-[106px]">
              <h3 className="row-h !leading-[1.1]">
                <span className="line-mask block">
                  <span ref={titleRef} className="block">
                    {p.title}
                  </span>
                </span>
              </h3>
            </div>
            <div className="sc-fade col-start-1 md:row-start-2">
              <p className="sc-city label text-ink/65">{p.city}</p>
            </div>
            <div className="sc-fade col-start-2 flex items-center gap-4 md:row-span-2 md:row-start-1">
              <span className="label tabular-nums" aria-live="polite">
                <span className="tick">
                  <span key={shown}>{pad2(shown + 1)}</span>
                </span>{" "}
                / {pad2(projects.length)}
              </span>
              <div className="flex items-center gap-2">
                <Arrow dir="prev" onClick={() => go(-1)} />
                <Arrow dir="next" onClick={() => go(1)} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
