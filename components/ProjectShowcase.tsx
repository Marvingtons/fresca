"use client";

import { useRef, useState } from "react";
import { showcase } from "@/content/site";
import { type Motion, useMotion } from "@/lib/gsap";
import { DUR, EASE, MOTION, decoded, prefersReducedMotion } from "@/lib/motion";
import Photo from "./Photo";

const { projects } = showcase;
const pad2 = (n: number) => String(n).padStart(2, "0");
const wrap = (n: number) => (n + projects.length) % projects.length;
/** Slides worth having in the DOM when `n` is showing: it and its neighbours. */
const around = (n: number) => [n, wrap(n + 1), wrap(n - 1)];

/**
 * Every slide is cropped into one 4:3 frame. The frame is never wider than
 * FRAME_MAX, the widest 4:3 crop the narrowest source (1065px) can fill, so no
 * photo is shown larger than its own pixels (CLAUDE.md).
 */
const FRAME_MAX = 1065;
/** Height kept free around the frame: eyebrow above, caption row below, breathing room. */
const CHROME = 216;

function Arrow({ dir, onClick }: { dir: "prev" | "next"; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={dir === "prev" ? "Previous project" : "Next project"}
      className="grid h-11 w-11 cursor-pointer place-items-center rounded-full border border-ink/40 bg-transparent text-ink transition-colors duration-300 hover:bg-ink hover:text-ground"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
        <path d={dir === "prev" ? "M10 3 5 8l5 5" : "m6 3 5 5-5 5"} />
      </svg>
    </button>
  );
}

export default function ProjectShowcase() {
  const root = useRef<HTMLElement>(null);
  const slides = useRef<(HTMLDivElement | null)[]>([]);
  const titleRef = useRef<HTMLHeadingElement>(null);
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
        // The frame opens from its middle 44% x 52% to the full photo, then the caption
        // row arrives. The opening is a scale on the frame and the inverse scale on
        // its contents (.sc-zoom), written together each frame so the photo never
        // stretches: transforms only, no clip-path.
        // Locked to the scroll (scrub: true). The section is a sticky pin, and a pinned
        // timeline never trails the scroll (CLAUDE.md, docs/PERF.md): Lenis is the only
        // easing. This replaces scrub 1.2 (Karen round 3).
        const media = root.current!.querySelector<HTMLElement>(".sc-media")!;
        const zoom = root.current!.querySelector<HTMLElement>(".sc-zoom")!;
        const open = { p: 0 };
        const draw = () => {
          const sx = 0.44 + 0.56 * open.p;
          const sy = 0.52 + 0.48 * open.p;
          media.style.transform = `scale(${sx}, ${sy})`;
          zoom.style.transform = `scale(${1 / sx}, ${1 / sy})`;
        };
        draw();
        gsap
          .timeline({ scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: true } })
          .fromTo(open, { p: 0 }, { p: 1, duration: 3, ease: "power2.out", onUpdate: draw }, 0)
          .fromTo(".sc-img", { scale: 1.4 }, { scale: 1, duration: 3, ease: "power2.out" }, 0)
          .fromTo(".sc-title-mask", { yPercent: -40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 1 }, 1.9)
          .fromTo(".sc-fade", { opacity: 0, y: -24 }, { opacity: 1, y: 0, duration: 1, stagger: 0.15 }, 2.1);
        return () => {
          media.style.removeProperty("transform");
          zoom.style.removeProperty("transform");
        };
      });
      return () => mm.revert();
    },
    { scope: root },
  );

  // Prev/next: the incoming photo wipes across while the title swaps through its mask.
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
    if (prefersReducedMotion() || !run(({ gsap }) => wipe(gsap, prev, next, n, dir))) swap();
  };

  // The incoming slide opens across the frame: its wrapper slides in from one side
  // while the photo inside moves the opposite way by the same amount, so the photo
  // holds still under a moving edge. Transforms only. It waits for the photo to be
  // decoded, so no decode lands mid-wipe.
  const wipe = (gsap: Motion["gsap"], prev: HTMLDivElement | null, next: HTMLDivElement | null, n: number, dir: 1 | -1) => {
    busy.current = true;
    const img = next?.querySelector("img") ?? null;
    void decoded(next).then(() =>
      run(() => {
        gsap.set(next, { opacity: 1, zIndex: 2, xPercent: dir * 100 });
        gsap.set(img, { xPercent: -dir * 100, scale: 1.15 });
        gsap.to(next, {
          xPercent: 0,
          duration: DUR.l,
          ease: EASE,
          onComplete: () => {
            gsap.set(prev, { opacity: 0, zIndex: 0 });
            gsap.set(next, { zIndex: 1, clearProps: "transform" });
            busy.current = false;
          },
        });
        gsap.to(img, { xPercent: 0, scale: 1, duration: DUR.l, ease: EASE });
        // Title and place go out together (0.3s), then come back with the new project.
        gsap.to([titleRef.current, ".sc-city"], { yPercent: (i) => (i ? 0 : -110), opacity: (i) => (i ? 0 : 1), duration: 0.3, ease: "power2.in" });
        gsap.delayedCall(0.3, () => {
          setShown(n);
          gsap.fromTo(titleRef.current, { yPercent: 110 }, { yPercent: 0, duration: DUR.m, ease: EASE });
          gsap.to(".sc-city", { opacity: 1, duration: DUR.s, ease: EASE });
        });
      }),
    );
  };

  const p = projects[shown];

  return (
    <section ref={root} id="work" aria-label="Selected projects" className="relative h-[280vh]">
      {/* The page ground shows around the slide: no backdrop, nothing drawn over the photo.
          Header height --hh: 72px, 88px on desktop. */}
      <div className="sticky top-0 flex h-svh items-center justify-center pt-[var(--hh)] [--hh:72px] md:[--hh:88px]">
        {/* Eyebrow, one 4:3 slide, caption row: all the width of the slide, which is as
            large as the screen and FRAME_MAX allow. */}
        <div style={{ width: `min(${FRAME_MAX}px, calc(100vw - 2 * var(--pad)), calc((100svh - var(--hh) - ${CHROME}px) * 4 / 3))` }}>
          <h2 className="cap sc-fade mb-4 text-muted">{showcase.eyebrow}</h2>

          <div className="sc-media relative aspect-[4/3] overflow-hidden">
            <div className="sc-zoom absolute inset-0">
              {projects.map((project, i) =>
                loaded.has(i) ? (
                  <div
                    key={project.title}
                    ref={(el) => {
                      slides.current[i] = el;
                    }}
                    className={`sc-slide absolute inset-0 overflow-hidden ${i === 0 ? "opacity-100" : "opacity-0"}`}
                  >
                    <Photo
                      src={project.image.src}
                      alt={project.image.alt}
                      sizes={`min(${FRAME_MAX}px, 100vw)`}
                      box={4 / 3}
                      style={
                        project.image.focus === "top"
                          ? // Crop and scale from the top edge, so the scroll zoom and the wipe never hide it.
                            { objectPosition: "50% 0%", transformOrigin: "50% 0%" }
                          : project.image.focus
                            ? { objectPosition: project.image.focus }
                            : undefined
                      }
                      className="sc-img"
                    />
                  </div>
                ) : null,
              )}
            </div>
          </div>

          {/* Caption row. Phones: title on its own line, then location with the counter
              and arrows. Desktop: title over location on the left, counter and arrows right. */}
          <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-6 gap-y-1">
            <div className="sc-title-mask overflow-hidden max-md:col-span-2 max-md:min-h-[65px]">
              <h3 ref={titleRef} className="font-cormorant text-[28px] font-medium leading-[1.15]">
                {p.title}
              </h3>
            </div>
            <p className="sc-city sc-fade col-start-1 font-outfit text-[12px] uppercase tracking-[.16em] text-ink/65 md:row-start-2">
              {p.city}
            </p>
            <div className="sc-fade col-start-2 flex items-center gap-4 md:row-span-2 md:row-start-1">
              <span className="font-outfit text-[12px] tabular-nums" aria-live="polite">
                {pad2(shown + 1)} / {pad2(projects.length)}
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
