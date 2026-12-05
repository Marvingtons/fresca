"use client";

import { useRef } from "react";
import { approach } from "@/content/site";
import { useMotion, type Motion } from "@/lib/gsap";
import ApproachDrawing, { wallPath } from "./ApproachDrawing";
import { SCENES, VIEW_W, feet } from "./approachScenes";
import { isPlaceholder, SHOW_PLACEHOLDERS } from "@/lib/placeholders";
import Copy from "./Copy";
import Photo from "./Photo";

/** Everything scrubbed eases behind the scroll by this much. */
const SCRUB = 1.2;
/** Scroll, in viewport heights: the headline alone, then each scene. Total pin 5.5. */
const BEAT0 = 0.7;
const SCENE = 1.6;
const TOTAL = BEAT0 + 3 * SCENE;
/** A scene's own length in seconds: real time on small screens, stretched to SCENE on scroll. */
const T = 5;
/** The photo's corner radius, which the outer wall follows. */
const RADIUS = 10;
/** Line weight and label size on screen, whatever the stage's size. */
const STROKE_PX = 1.5;
const LABEL_PX = 13;

const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const STACKED = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";

/** cubic-bezier(0.22, 0.61, 0.36, 1), the one easing for timed parts. */
const EASE = bezier(0.22, 0.61, 0.36, 1);
function bezier(x1: number, y1: number, x2: number, y2: number) {
  const f = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  return (x: number) => {
    if (x <= 0 || x >= 1) return x;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 20; i++) {
      t = (lo + hi) / 2;
      if (f(x1, x2, t) < x) lo = t;
      else hi = t;
    }
    return f(y1, y2, t);
  };
}

/** Runs in the HTML before the section paints: motion layouts only with JavaScript and without reduced motion. */
const FLAG = `try{if(matchMedia('(prefers-reduced-motion: no-preference)').matches)document.documentElement.classList.add('ap-motion')}catch(e){}`;

type Kind = keyof typeof SCENES;

/**
 * One scene's sequence (percentages of the scene, of T seconds):
 *    0-8   title rises from its mask, the number fades in            (pinned only)
 *    8-45  the drawing constructs itself under a terracotta crosshair
 *   45-60  the step's own beat
 *   60-80  the photo rises behind the lines, which go 90% with a navy shadow
 *   80-90  lines fade group by group, walls last; paragraph and caption up
 *   90-100 hold, the photo pushing to 1.03
 */
function buildScene({ gsap }: Motion, scene: HTMLElement, kind: Kind, pinned: boolean, veil?: HTMLElement) {
  const q = <E extends Element = SVGGraphicsElement>(sel: string) => Array.from(scene.querySelectorAll<E>(sel));
  const one = <E extends Element = SVGGraphicsElement>(sel: string) => scene.querySelector<E>(sel)!;
  const frame = one<HTMLElement>(".ap-frame");
  const svg = one<SVGSVGElement>(".ap-live");
  const wall = one<SVGPathElement>(".ap-wall");
  const shadow = one(".ap-shadow");
  const group = (name: string) => one<SVGGElement>(`[data-g="${name}"]`);
  const cross = one<HTMLElement>(".ap-cross");
  const pen = one<HTMLElement>(".ap-pen");
  const lead = scene.querySelector<SVGCircleElement>(".ap-lead");
  const at = (pct: number) => (pct / 100) * T;
  const ease = EASE;

  // The pen's path. Every stroke it follows is sampled once, about every 3 user
  // units, in idle time one stroke at a time (and again for the wall when it
  // changes shape): following it per frame then reads no layout, where
  // getPointAtLength forces a style recalc on every call. A stroke needed before
  // its turn is sampled on the spot.
  const samples = new Map<Element, Float32Array>();
  type Job = { el: SVGGeometryElement; len: number; n: number; a: Float32Array; i: number };
  const begin = (el: SVGGeometryElement): Job => {
    const len = el.getTotalLength();
    const n = Math.max(8, Math.ceil(len / 3));
    return { el, len, n, a: new Float32Array((n + 1) * 2), i: 0 };
  };
  // Runs a job until it is done (true) or `stop` says to yield (false), checked every 16 points.
  const run = (j: Job, stop: () => boolean) => {
    for (; j.i <= j.n; j.i++) {
      if ((j.i & 15) === 0 && stop()) return false;
      const pt = j.el.getPointAtLength((j.i / j.n) * j.len);
      j.a[j.i * 2] = pt.x;
      j.a[j.i * 2 + 1] = pt.y;
    }
    samples.set(j.el, j.a);
    return true;
  };
  const sample = (el: SVGGeometryElement) => {
    const j = begin(el);
    run(j, () => false);
    return j.a;
  };
  const pending = new Set<SVGGeometryElement>();
  let job: Job | null = null;
  // requestIdleCallback where there is one (not in every Safari), else a short timer.
  const ric = typeof requestIdleCallback === "function";
  const idle = (fn: (d: { timeRemaining: () => number }) => void) =>
    ric ? requestIdleCallback(fn) : (setTimeout(() => fn({ timeRemaining: () => 8 }), 50) as unknown as number);
  const cancelIdle = (id: number) => (ric ? cancelIdleCallback(id) : clearTimeout(id));
  let idleId = 0;
  const work = (d: { timeRemaining: () => number }) => {
    idleId = 0;
    const stop = () => d.timeRemaining() < 1;
    while (!stop()) {
      if (!job) {
        const next = pending.values().next();
        if (next.done) break;
        pending.delete(next.value);
        job = begin(next.value);
      }
      if (!run(job, stop)) break;
      job = null;
    }
    if (job || pending.size) idleId = idle(work);
  };
  const queue = (el: SVGGeometryElement) => {
    samples.delete(el);
    if (job?.el === el) job = null;
    pending.add(el);
    if (!idleId) idleId = idle(work);
  };
  /** A stroke's points, sampled now if its idle turn has not come yet. */
  const points = (el: SVGGeometryElement) => {
    let a = samples.get(el);
    if (!a) {
      pending.delete(el);
      if (job?.el === el) job = null;
      a = sample(el);
    }
    return a;
  };

  // Sizes follow the stage: strokes and labels stay the same on screen, the wall keeps the photo's radius.
  // Only what changed is written: the site refreshes ScrollTrigger on every late image
  // load, and rewriting these would restyle and repaint all three drawings each time.
  let k = 0;
  const measure = () => {
    const next = frame.clientWidth / VIEW_W || 1;
    if (next === k) return;
    k = next;
    svg.style.setProperty("--sw", String(STROKE_PX / k));
    svg.style.setProperty("--fs", String(LABEL_PX / k));
    const d = wallPath(RADIUS / k, STROKE_PX / k / 2);
    if (wall.getAttribute("d") !== d) {
      wall.setAttribute("d", d);
      one(".ap-wall-sh").setAttribute("d", d);
      queue(wall);
    }
    shadow.setAttribute("transform", `translate(0 ${1 / k})`);
  };
  measure();

  // ── 8 to 45%: the drawing, built at its natural pace, then fitted to its window.
  type Segment = { el: SVGGeometryElement; t0: number; t1: number; len?: number };
  const segments: Segment[] = [];
  const draw = gsap.timeline({ defaults: { ease: "none" } });
  const DRAW = 0.24;
  const STEP = 0.06;
  const stroke = (el: SVGGeometryElement, t: number, dur: number) => {
    draw.fromTo(el, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur, ease }, t);
    segments.push({ el, t0: t, t1: t + dur });
  };

  draw.fromTo([cross, pen], { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0);
  stroke(wall, 0.05, 0.6);
  let cursor = 0.75;

  for (const name of ["openings", "fixtures", "furniture"]) {
    const els = Array.from(group(name).querySelectorAll<SVGGeometryElement>(".ap-ln[pathLength], .ap-mk"));
    if (!els.length) continue;
    els.forEach((el, i) => {
      const t = cursor + i * STEP;
      const [ox, oy] = (el.dataset.o ?? "0 0").split(" ").map(Number);
      stroke(el, t, DRAW);
      // The stroke runs 4% past its end and settles back.
      const target = el.classList.contains("ap-mk") ? el.closest("g")!.querySelector(".ap-dash")! : el;
      draw.fromTo(target, { scale: 1, svgOrigin: `${ox} ${oy}` }, { scale: 1.04, duration: DRAW * 0.85 }, t).to(target, { scale: 1, duration: 0.14, ease }, t + DRAW * 0.85);
      // Registration ticks at its corners, 200ms.
      const idx = el.dataset.ticks ?? target.getAttribute("data-ticks");
      const tk = idx != null ? svg.querySelector(`[data-ticks-for="${name}"] [data-for="${idx}"]`) : null;
      if (tk) draw.fromTo(tk, { opacity: 0 }, { opacity: 1, duration: 0.01, immediateRender: true }, t + DRAW).to(tk, { opacity: 0, duration: 0.01 }, t + DRAW + 0.2);
    });
    cursor += (els.length - 1) * STEP + DRAW + 0.08;
  }

  // Dimensions: out from the centre, end ticks snap on, the measurement counts up.
  q<SVGGElement>(".ap-dim").forEach((dim, i) => {
    const t = cursor + i * 0.1;
    const halves = Array.from(dim.querySelectorAll<SVGGeometryElement>(".ap-dm"));
    halves.forEach((h) => stroke(h, t, 0.26));
    dim.querySelectorAll<SVGGraphicsElement>(".ap-de").forEach((end) => {
      draw.fromTo(end, { opacity: 0, scale: 0, svgOrigin: end.dataset.o }, { opacity: 1, scale: 1, duration: 0.05, ease }, t + 0.26);
    });
    const val = dim.querySelector<SVGTextElement>(".ap-val")!;
    const inches = Number(val.dataset.inches);
    const n = { v: 0 };
    draw.fromTo(val, { opacity: 0 }, { opacity: 1, duration: 0.04 }, t);
    let shown = "";
    const show = () => {
      const text = feet(n.v);
      if (text !== shown) val.textContent = shown = text;
    };
    draw.fromTo(n, { v: 0 }, { v: inches, duration: 0.32, ease, onUpdate: show }, t);
  });
  cursor += q(".ap-dim").length ? 0.1 * (q(".ap-dim").length - 1) + 0.34 : 0;

  // Labels type on, 25ms a letter: the only letter stagger on the site.
  q<SVGTextElement>(".ap-lines .ap-lbl").forEach((label, i) => {
    draw.fromTo(label.querySelectorAll("tspan"), { fillOpacity: 0 }, { fillOpacity: 1, duration: 0.001, stagger: 0.025 }, cursor + i * 0.08);
  });
  cursor += 0.08 * (q(".ap-lines .ap-lbl").length - 1) + 0.025 * Math.max(...q(".ap-lines .ap-lbl").map((l) => l.textContent!.length), 1);
  draw.to([cross, pen], { opacity: 0, duration: 0.15 }, cursor);

  // ── 45 to 60%: the step's beat, fitted to its window.
  const beat = gsap.timeline({ defaults: { ease: "none" } });
  let walk: Segment | null = null;
  if (kind === "plan") {
    const mk = one<SVGPathElement>(".ap-walk-mk");
    beat.fromTo(mk, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1, ease }, 0);
    beat.fromTo(lead, { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0).to(lead, { opacity: 0, duration: 0.1 }, 1.05);
    walk = { el: mk, t0: 0, t1: 1 };
  }
  if (kind === "elevation") {
    q<HTMLElement>(".ap-swatch").forEach((sw, i) => {
      const t = i * 0.22;
      beat.fromTo(sw, { opacity: 0, y: -48, scale: 1 }, { opacity: 1, y: 4, duration: 0.2, ease }, t).to(sw, { y: 0, duration: 0.1, ease }, t + 0.2);
    });
    const all = q<HTMLElement>(".ap-swatch");
    beat.to(all, { scale: 0.5, duration: 0.22, ease }, 0.98).to(q(".ap-swatch-img"), { opacity: 0, duration: 0.18 }, 1.04);
  }
  if (kind === "ceiling") {
    q<SVGGElement>(".ap-light").forEach((light, i) => {
      const t = i * 0.36;
      const c = light.querySelector<SVGCircleElement>(".ap-throw")!;
      const origin = `${c.getAttribute("cx")} ${c.getAttribute("cy")}`;
      beat.fromTo(light.querySelector(".ap-on"), { opacity: 0 }, { opacity: 1, duration: 0.06 }, t);
      beat.fromTo(c, { scale: 0, opacity: 1, svgOrigin: origin }, { scale: 1, duration: 0.3, ease }, t);
      beat.fromTo(q(".ap-glow")[i], { scale: 0, opacity: 0, svgOrigin: origin }, { scale: 1, opacity: 1, duration: 0.3, ease }, t);
      if (veil) beat.fromTo(veil, { opacity: i * 0.03 }, { opacity: (i + 1) * 0.03, duration: 0.3, immediateRender: false }, t);
    });
  }

  // ── The scene.
  const tl = gsap.timeline({ defaults: { ease: "none" }, paused: !pinned });
  if (pinned) {
    tl.fromTo(one(".ap-title-in"), { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: at(8), ease }, 0);
    tl.fromTo(one(".ap-num"), { opacity: 0 }, { opacity: 1, duration: at(6) }, at(1));
  }
  tl.add(draw.duration(at(37)), at(8));
  if (beat.duration()) tl.add(beat.duration(at(15)), at(45));

  // 60 to 80%: the photo rises from the bottom edge behind the lines and settles.
  // Two opposite transforms, not a clip-path: the rounded window (.ap-rise) slides up
  // into the frame while its content slides down by the same amount, so the photo
  // stays put and is uncovered from the bottom. Nothing is repainted.
  const img = one<HTMLImageElement>(".ap-photo img");
  tl.fromTo(one(".ap-rise"), { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: at(20), ease }, at(60));
  tl.fromTo(one(".ap-rise-in"), { y: 0, yPercent: -100 }, { y: 0, yPercent: 0, duration: at(20), ease }, at(60));
  tl.fromTo(img, { scale: 1.12 }, { scale: 1, duration: at(20), ease }, at(60)).to(img, { scale: 1.03, duration: at(20) }, at(80));
  tl.fromTo(one(".ap-lines"), { opacity: 1 }, { opacity: 0.9, duration: at(4) }, at(60));
  tl.fromTo(shadow, { opacity: 0 }, { opacity: 1, duration: at(4) }, at(60));

  // 80 to 90%: lines out in reverse order, walls last; paragraph and caption in.
  const order = ["special", "labels", "dimensions", "furniture", "fixtures", "openings", "walls"];
  order.forEach((name, i) => {
    const shade = svg.querySelector(`[data-sg="${name}"]`);
    tl.to(shade ? [group(name), shade] : group(name), { opacity: 0, duration: at(3) }, at(80) + i * at(1.15));
  });
  const extras = [...q(".ap-glows"), ...q(".ap-swatches")];
  if (extras.length) tl.to(extras, { opacity: 0, duration: at(3) }, at(80));
  if (pinned) tl.fromTo(one(".ap-para"), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: at(10), ease }, at(80));
  tl.fromTo(one(".ap-cap"), { opacity: 0 }, { opacity: 1, duration: at(8), ease }, at(82));
  // Light: the room comes up to full brightness at the end: black over the photo at
  // 15% (the same as brightness(0.85)) fading to nothing, opacity only.
  if (kind === "ceiling") tl.fromTo(one(".ap-photo-dim"), { opacity: 0.15 }, { opacity: 0, duration: at(10), ease }, at(86));
  tl.set({}, {}, T);

  // The pen: crosshair and dot ride the end of whichever line is drawing.
  const [crossV, crossH] = Array.from(cross.children) as HTMLElement[];
  const cx = gsap.quickSetter(crossV, "x", "px");
  const cy = gsap.quickSetter(crossH, "y", "px");
  const px = gsap.quickSetter(pen, "x", "px");
  const py = gsap.quickSetter(pen, "y", "px");
  const lx = lead ? gsap.quickSetter(lead, "x") : null;
  const ly = lead ? gsap.quickSetter(lead, "y") : null;
  for (const s of segments) queue(s.el);
  if (walk) queue(walk.el);
  const pt = { x: 0, y: 0 };
  const pointOn = (s: Segment, t: number) => {
    const p = Math.min(Math.max((t - s.t0) / (s.t1 - s.t0), 0), 1);
    const a = points(s.el);
    const n = a.length / 2 - 1;
    const f = ease(p) * n;
    const i = Math.min(Math.floor(f), n - 1);
    const r = f - i;
    pt.x = a[i * 2] + (a[i * 2 + 2] - a[i * 2]) * r;
    pt.y = a[i * 2 + 1] + (a[i * 2 + 3] - a[i * 2 + 1]) * r;
    return pt;
  };
  let last: Segment | null = null;
  let lastP = -1;
  let lastBeat = -1;
  const follow = () => {
    const t = draw.time();
    let seg: Segment | null = null;
    for (const s of segments) if (s.t0 <= t) seg = s;
    if (seg) {
      const p = Math.min((t - seg.t0) / (seg.t1 - seg.t0), 1);
      if (seg !== last || p !== lastP) {
        const pt = pointOn(seg, t);
        cx(pt.x * k);
        cy(pt.y * k);
        px(pt.x * k);
        py(pt.y * k);
        last = seg;
        lastP = p;
      }
    }
    if (walk && lx && ly && beat.time() !== lastBeat) {
      lastBeat = beat.time();
      const p = pointOn(walk, lastBeat);
      lx(p.x);
      ly(p.y);
    }
  };
  // On a timer the scene's own updates drive it; held, the section's ticker does (see below).
  if (!pinned) tl.eventCallback("onUpdate", follow);
  follow();

  const remeasure = () => {
    measure();
    lastP = -1;
    lastBeat = -1;
    follow();
  };
  const kill = () => {
    if (idleId) cancelIdle(idleId);
    idleId = 0;
    job = null;
    pending.clear();
  };
  return { tl, remeasure, follow, kill };
}

/**
 * (04) Approach.
 *
 * 1024px and up, with motion: the section holds one screen (CSS sticky in a
 * tall wrapper, so engaging and releasing shifts nothing) for 5.5 screens of
 * scroll, one scrubbed timeline throughout. Beat 0 is the headline alone; it
 * fades and the one-line version fades in, docked in the 72px top row between
 * the label and the scene counter. Then the three scenes (Plan, Design,
 * Light), 1.6 screens each, handing off 24px left to 24px right.
 *
 * Under 1024px, with motion: no hold. Title, paragraph, stage, and each stage
 * plays its scene once, on a 5 second timer, when 30% of it is in view.
 *
 * Reduced motion and no JavaScript: no hold, no drawing; each step shows its
 * photo and caption, and the drawing small and finished beside the paragraph.
 *
 * Performance: the scrub moves transform, opacity and stroke-dashoffset only
 * (the label letters step their fill-opacity on, the measurements count up as
 * text). The pen follows precomputed points, so no frame reads layout.
 * Everything is reverted on unmount.
 */
export default function Approach() {
  const root = useRef<HTMLElement>(null);

  useMotion(
    (m) => {
      const { gsap, ScrollTrigger } = m;
      const mm = gsap.matchMedia();
      const html = document.documentElement;
      // Keep the CSS flag in step if the reduced-motion setting changes while the page is open.
      const rm = window.matchMedia("(prefers-reduced-motion: no-preference)");
      const sync = () => html.classList.toggle("ap-motion", rm.matches);
      rm.addEventListener("change", sync);

      mm.add(PINNED, () => {
        const section = root.current!;
        const one = <E extends Element = HTMLElement>(sel: string) => section.querySelector<E>(sel)!;
        const scenes = Array.from(section.querySelectorAll<HTMLElement>(".ap-scene"));
        const veil = one(".ap-veil");
        const counter = one(".ap-count-n");
        const built = scenes.map((el, i) => buildScene(m, el, approach.panels[i].drawing, true, veil));
        const remeasure = () => built.forEach((b) => b.remeasure());
        ScrollTrigger.addEventListener("refreshInit", remeasure);

        // One ScrollTrigger holds the panel and drives everything in it. The hold is
        // its pin, applied as a transform (pinType "transform") inside the same tall
        // wrapper, which already reserves the scroll (so pinSpacing: false): CSS
        // sticky holds the panel until this runs, but Safari 27 will not stick under
        // body's overflow-x: hidden, and a fixed-position pin registered as two
        // full-screen layout shifts. Lenis scrolls and updates ScrollTrigger on the
        // same ticker, so the pin moves in the frame the page scrolls.
        const panel = one(".ap");
        gsap.set(panel, { position: "relative" });
        const master = gsap.timeline({
          defaults: { ease: "none" },
          // No invalidateOnRefresh: no value here depends on layout, and the site refreshes on every
          // late image load (components/SmoothScroll.tsx), which would re-record every tween.
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: "bottom bottom",
            scrub: SCRUB,
            pin: panel,
            pinType: "transform",
            pinSpacing: false,
            anticipatePin: 1,
          },
        });

        // Scene counter and pens, from the timeline's time on each tick. Not from its
        // callbacks: ScrollTrigger renders a first jump into the hold (a reload mid-page)
        // without them, which left both stale until the next scroll.
        let shown = 0;
        let last = -1;
        const tick = () => {
          const t = master.time();
          if (t === last) return;
          last = t;
          const i = Math.min(2, Math.max(0, Math.floor((t - BEAT0 - SCENE * 0.05) / SCENE)));
          if (i !== shown) counter.textContent = String((shown = i) + 1).padStart(2, "0");
          built.forEach((b) => b.follow());
        };
        gsap.ticker.add(tick);

        // Beat 0: the headline alone, then out before the docked line comes in.
        master
          .fromTo(".ap-headline", { opacity: 1, y: 0 }, { opacity: 0, y: -24, duration: 0.18, ease: EASE }, 0.3)
          .fromTo([".ap-dock", ".ap-label", ".ap-count"], { opacity: 0 }, { opacity: 1, duration: 0.14, ease: EASE }, 0.5);
        // The progress line follows the hold.
        master.fromTo(".ap-progress i", { scaleX: 0 }, { scaleX: 1, duration: TOTAL }, 0);

        scenes.forEach((scene, i) => {
          const start = BEAT0 + i * SCENE;
          const handoff = SCENE * 0.1;
          // In from 24px right: the first as beat 0 ends, the rest over their own first 10%
          // (while the title rises), as the one before leaves 24px left after its hold.
          master.fromTo(scene, { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: i ? handoff : 0.12, ease: EASE }, i ? start : start - 0.12);
          master.add(built[i].tl.duration(SCENE), start);
          if (i < scenes.length - 1) master.to(scene, { opacity: 0, x: -24, duration: handoff, ease: EASE }, start + SCENE);
        });
        master.set({}, {}, TOTAL);

        return () => {
          gsap.ticker.remove(tick);
          built.forEach((b) => b.kill());
          ScrollTrigger.removeEventListener("refreshInit", remeasure);
          counter.textContent = "01";
        };
      });

      mm.add(STACKED, () => {
        const section = root.current!;
        const scenes = Array.from(section.querySelectorAll<HTMLElement>(".ap-scene"));
        const built = scenes.map((el, i) => buildScene(m, el, approach.panels[i].drawing, false));
        const remeasure = () => built.forEach((b) => b.remeasure());
        ScrollTrigger.addEventListener("refreshInit", remeasure);
        scenes.forEach((el, i) => {
          const { tl } = built[i];
          ScrollTrigger.create({
            trigger: el.querySelector(".ap-frame"),
            start: "30% bottom",
            once: true,
            onEnter: () => tl.play(),
          });
        });
        return () => {
          built.forEach((b) => b.kill());
          ScrollTrigger.removeEventListener("refreshInit", remeasure);
        };
      });

      return () => {
        rm.removeEventListener("change", sync);
        mm.revert();
      };
    },
    { scope: root },
  );

  return (
    <section ref={root} id="approach" aria-label="My approach" className="ap-wrap text-ground">
      <script dangerouslySetInnerHTML={{ __html: FLAG }} />
      <div className="blueprint ap">
        <div className="ap-grid" aria-hidden="true" />
        {/* Lightens the navy 3% per fixture in the Light scene. */}
        <div className="ap-veil" aria-hidden="true" />

        <div className="ap-top">
          <h2 className="ap-label cap text-on-dark">{approach.eyebrow}</h2>
          <p className="ap-dock font-cormorant" aria-hidden="true">
            {approach.heading[0]} <em>{approach.heading[1]}</em>
          </p>
          <p className="ap-count cap text-on-dark" aria-hidden="true">
            <span className="ap-count-n">01</span> / {String(approach.panels.length).padStart(2, "0")}
          </p>
        </div>

        <p className="ap-headline font-cormorant font-medium">
          <span>{approach.heading[0]}</span> <em>{approach.heading[1]}</em>
        </p>

        <div className="ap-scenes">
          {approach.panels.map((panel, i) => (
            <article key={panel.title} className="ap-scene" data-kind={panel.drawing}>
              <div className="ap-text">
                <span className="ap-num font-cormorant italic">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="ap-title font-cormorant font-medium">
                  <span className="ap-title-in">{panel.title}</span>
                </h3>
                <div className="ap-body">
                  <p className="ap-para font-outfit font-light">{panel.text}</p>
                  <div className="ap-fig">
                    <ApproachDrawing kind={panel.drawing} still />
                  </div>
                </div>
              </div>
              <figure className="ap-stage">
                <div className="ap-frame">
                  <div className="ap-photo">
                    <div className="ap-rise">
                      <div className="ap-rise-in">
                        <Photo
                          src={panel.photo.src}
                          alt={panel.photo.alt}
                          sizes="(min-width: 1024px) min(56vw, 108vh), calc(100vw - 48px)"
                          box={3 / 2}
                          style={{ objectPosition: panel.photo.focus }}
                        />
                        <div className="ap-photo-dim" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                  <ApproachDrawing kind={panel.drawing} />
                  {panel.drawing === "elevation" && (
                    <div className="ap-swatches" aria-hidden="true">
                      {SCENES.elevation.swatches!.map((s) => (
                        <span
                          key={s.name}
                          className="ap-swatch"
                          style={{ left: `${(s.at[0] / 600) * 100}%`, top: `${(s.at[1] / 400) * 100}%` }}
                        >
                          <span
                            className="ap-swatch-img"
                            style={{
                              backgroundImage: `url(${panel.photo.src.replace(/\.jpg$/, "-768.webp")})`,
                              // Six times the swatch's width, centred on the sampled point.
                              backgroundPosition: `${((s.from[0] * 6 - 0.5) / 5) * 100}% ${((s.from[1] * 4.5 - 0.5) / 3.5) * 100}%`,
                            }}
                          />
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="ap-cross" aria-hidden="true">
                    <i />
                    <i />
                  </div>
                  <div className="ap-pen" aria-hidden="true" />
                </div>
                <figcaption className="ap-cap cap">
                  {panel.caption.title}
                  {/* A city still owed shows as its marker in development and drops out, comma and all, in production. */}
                  {(!isPlaceholder(panel.caption.city) || SHOW_PLACEHOLDERS) && (
                    <>
                      , <Copy text={panel.caption.city} />
                    </>
                  )}
                </figcaption>
              </figure>
            </article>
          ))}
        </div>

        <div className="ap-progress" aria-hidden="true">
          <i />
        </div>
      </div>
    </section>
  );
}
