import type { Motion } from "@/lib/gsap";
import { CIRCLE_FROM, LIGHTS, PIECES, VIEW, feet } from "./approachPlan";

/**
 * (04) Approach motion. Loaded after hydration with GSAP (components/ApproachMotion.tsx).
 *
 * Every stage sequence is written in the approved mock's own seconds
 * (docs/reference/fresca-one-room-case-study-mock-v2.html), and a Clock maps
 * them onto a timeline: onto the scroll when pinned (STEPS screens a step), onto
 * about 5 seconds when stacked.
 *
 * Pinned: one ScrollTrigger pins the panel, and its progress sets one master timeline.
 * Nothing else scrubs and nothing else pins. Text (title, hairline,
 * paragraph, list rows, figures) is not scrubbed: timed reveals fire when the
 * master timeline's time reaches their step or row.
 *
 * Only transform, opacity and stroke-dashoffset change, plus the counting
 * values as text. No clip-path: every reveal is a window and its contents
 * moving in opposite directions (or, for the lamps photo, a circle scaling up
 * with the photo counter-scaled inside it). Shadows are their own layers,
 * crossfaded.
 */

/**
 * Each step's length in those seconds: where its last move ends, so the stage
 * is never at rest while the page scrolls. 03 ends 0.6s before its last marker
 * has settled, so the night of 04 falls over it.
 */
const D = [4, 6.4, 9.6, 10, 5.9];
/** Pinned, in screens of scroll: the headline alone, then each step. */
const BEAT0 = 1;
/**
 * Each step's length in screens. 03 Furniture and 04 Lighting have 2: with no
 * scrub trail, at 1.5 a brisk trackpad flick played either sequence in about
 * a second.
 */
const STEPS = [1.5, 1.5, 2, 2, 1.5];
/** Where each step starts on the timeline. */
const STARTS = STEPS.map((_, i) => BEAT0 + STEPS.slice(0, i).reduce((a, b) => a + b, 0));
const TOTAL = BEAT0 + STEPS.reduce((a, b) => a + b, 0);
/**
 * No scrub smoothing: the timeline is set from the scroll's progress in the
 * same update that moves the pin, and Lenis's own smoothing (components/
 * SmoothScroll.tsx) is the only easing of the scroll. Measured at 2x with
 * trackpad-style scrolling, any lag between the timeline and the scroll
 * (ScrollTrigger's scrub: 1.2, or easing the timeline in a tick) left Chrome
 * dropping 260 to 370 frames through the pin; locked, it dropped none.
 */
/** Stacked: where each step's sequence ends, in mock seconds, played in about 5 seconds. */
const ENDS = [4, 6.4, 10.2, 10, 6.8];
const STACKED_SECONDS = 5;

const PINNED = "(min-width: 1024px) and (prefers-reduced-motion: no-preference)";
const STACKED = "(max-width: 1023px) and (prefers-reduced-motion: no-preference)";

function bezier(x1: number, y1: number, x2: number, y2: number) {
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
/** Reveals. */
const E = bezier(0.22, 0.61, 0.36, 1);
/** Wipes: tiles unrolling, the lamps photo, the comparison. */
const X = bezier(0.7, 0, 0.2, 1);
/** The furniture settling. */
const S = bezier(0.16, 1, 0.3, 1);

type Ease = (x: number) => number;
type GsapT = Motion["gsap"];
type Timeline = ReturnType<GsapT["timeline"]>;
type El = Element | Element[] | object | null;

/** Mock seconds onto a timeline. */
type Clock = { tl: Timeline; at: (u: number) => number; d: (s: number) => number };

/** Values written straight to style (each frame, from proxies), removed again on revert. */
class Writes {
  private set = new Map<HTMLElement | SVGElement, Set<string>>();
  style(el: HTMLElement | SVGElement, prop: string, value: string) {
    let props = this.set.get(el);
    if (!props) this.set.set(el, (props = new Set()));
    props.add(prop);
    el.style.setProperty(prop, value);
  }
  private undo: (() => void)[] = [];
  /** Also run this on revert. */
  onRevert(fn: () => void) {
    this.undo.push(fn);
  }
  revert() {
    this.set.forEach((props, el) => props.forEach((p) => el.style.removeProperty(p)));
    this.set.clear();
    for (const fn of this.undo) fn();
    this.undo = [];
  }
}

/** fromTo at mock seconds; never renders before its start, so CSS holds the initial state. */
function ft(c: Clock, target: El, from: object, to: object, u: number, dur: number, ease: Ease | string = E) {
  if (!target || (Array.isArray(target) && !target.length)) return;
  c.tl.fromTo(target, { ...from }, { ...to, duration: Math.max(c.d(dur), 0.0001), ease, immediateRender: false }, c.at(u));
}

const $ = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => root.querySelector<T>(sel);
const $$ = <T extends Element = HTMLElement>(root: ParentNode, sel: string) => Array.from(root.querySelectorAll<T>(sel));

type Sync = () => void;

// ───────── 01 Concept: tiles unroll, the brief rises line by line.
function concept(c: Clock, root: ParentNode) {
  $$(root, ".tile").forEach((tile, i) => {
    const dl = i * 0.15;
    ft(c, $(tile, ".tile-win"), { y: 0, yPercent: 100 }, { y: 0, yPercent: 0 }, dl, 1.5, X);
    ft(c, $(tile, ".tile-face"), { y: 0, yPercent: -100 }, { y: 0, yPercent: 0 }, dl, 1.5, X);
    ft(c, $(tile, ".tile-in"), { scale: 1.16 }, { scale: 1 }, dl, 2.6, E);
    ft(c, $(tile, ".tile-tab"), { opacity: 0 }, { opacity: 1 }, dl + 1.2, 0.8, E);
  });
  $$(root, ".q-line > span").forEach((line, i) => ft(c, line, { y: 0, yPercent: 130 }, { y: 0, yPercent: 0 }, 1.9 + i * 0.2, 1.4, E));
  ft(c, $(root, ".q-label"), { opacity: 0 }, { opacity: 1 }, 3, 1, E);
}

/** The dashed outlines' opacity before their pieces land (app/globals.css, .apl-ghost). */
const GHOST = 0.38;

// ───────── 02 Layout: walls under the pen, thin lines, dimensions, ghosts.
function layout(c: Clock, plan: HTMLElement, w: Writes): Sync {
  const wall = $<SVGPathElement>(plan, ".apl-ink .apl-wall")!;
  const cx = $(plan, ".apl-cx")!;
  const cy = $(plan, ".apl-cy")!;
  const pen = $(plan, ".apl-pen")!;
  // The wall's points, sampled once here (the only layout read), in percentages of the plan.
  const N = 320;
  const len = wall.getTotalLength();
  const pts = new Float32Array((N + 1) * 2);
  for (let i = 0; i <= N; i++) {
    const p = wall.getPointAtLength((i / N) * len);
    pts[i * 2] = ((p.x - VIEW.x) / VIEW.w) * 100;
    pts[i * 2 + 1] = ((p.y - VIEW.y) / VIEW.h) * 100;
  }

  const draw = { p: 0 };
  const count = { k: 0 };
  // The pen's point is there from 0.2, while the tray's last label is still fading.
  ft(c, $(plan, ".apl-cross"), { opacity: 0 }, { opacity: 1 }, 0.2, 0.5, E);
  ft(c, draw, { p: 0 }, { p: 1 }, 0.4, 3.2, "power3.inOut");
  ft(c, $(plan, ".apl-cross"), { opacity: 1 }, { opacity: 0 }, 3.6, 0.5, E);
  ft(c, $(plan, ".apl-ink .apl-thin"), { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 3.2, 1.6, E);
  ft(c, $$(plan, ".apl-dim"), { strokeDashoffset: 1 }, { strokeDashoffset: 0 }, 4.2, 1.3, E);
  ft(c, $$(plan, ".apl-dt"), { opacity: 0 }, { opacity: 1 }, 4.7, 0.8, E);
  ft(c, count, { k: 0 }, { k: 1 }, 4.4, 1.6, "power3.out");
  ft(c, $$(plan, ".apl-ghost"), { opacity: 0 }, { opacity: GHOST }, 5.2, 1.2, E);

  const dts = $$(plan, ".apl-dt").map((el) => ({ el, to: Number(el.dataset.in), shown: el.textContent }));
  let lastP = -1;
  let lastK = -1;
  // The pen's hairlines are 1px lines moved in pixels, so each is a small layer. The plan's
  // size comes from a ResizeObserver: nothing reads layout per frame.
  let pw = plan.clientWidth;
  let ph = plan.clientHeight;
  const ro = new ResizeObserver(([e]) => {
    pw = e.contentRect.width;
    ph = e.contentRect.height;
    lastP = -1;
  });
  ro.observe(plan);
  w.onRevert(() => ro.disconnect());
  return () => {
    if (draw.p !== lastP) {
      lastP = draw.p;
      // 1.02 hides the dash and its round cap entirely before the pen starts.
      w.style(wall, "stroke-dashoffset", String(draw.p > 0 ? 1 - draw.p : 1.02));
      const f = draw.p * N;
      const i = Math.min(Math.floor(f), N - 1);
      const r = f - i;
      const x = ((pts[i * 2] + (pts[i * 2 + 2] - pts[i * 2]) * r) / 100) * pw;
      const y = ((pts[i * 2 + 1] + (pts[i * 2 + 3] - pts[i * 2 + 1]) * r) / 100) * ph;
      w.style(cx, "transform", `translate3d(${x.toFixed(2)}px,0,0)`);
      w.style(cy, "transform", `translate3d(0,${y.toFixed(2)}px,0)`);
      w.style(pen, "transform", `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`);
    }
    if (count.k !== lastK) {
      lastK = count.k;
      for (const d of dts) {
        const text = feet(d.to * count.k);
        if (text !== d.shown) d.el.textContent = d.shown = text;
      }
    }
  };
}

// ───────── 03 Furniture: each piece set down into its ghost, gold, then ink. Returns each row's moment.
function furniture(c: Clock, plan: HTMLElement) {
  const moments: number[] = [];
  const ghosts = $$<SVGGElement>(plan, ".apl-ghost");
  $$(plan, ".apl-f").forEach((f, i) => {
    const a = 0.1 + i * 1.4;
    ft(c, f, { opacity: 0 }, { opacity: 1 }, a, 0.6, E);
    ft(c, f, { scale: 1.14, y: -12 }, { scale: 1, y: 0 }, a, 1.3, S);
    const gold = $(f, ".apl-pc-gold");
    const deep = $(f, ".apl-deep");
    ft(c, gold, { opacity: 0 }, { opacity: 1 }, a, 0.01, "none");
    ft(c, gold, { opacity: 1 }, { opacity: 0 }, a + 1.5, 1.4, E);
    ft(c, deep, { opacity: 0 }, { opacity: 1 }, a, 0.01, "none");
    ft(c, deep, { opacity: 1 }, { opacity: 0 }, a + 1, 1.3, E);
    ft(c, $(f, ".apl-shallow"), { opacity: 0 }, { opacity: 1 }, a + 1, 1.3, E);
    ft(c, $$(plan, ".apl-mk")[i], { opacity: 0 }, { opacity: 1 }, a + 0.5, 2.6, E);
    // The ghost becomes the piece: its dashes close to a solid line as the piece lands in
    // it, then the piece's own ink line, in the same place, takes over.
    ft(c, ghosts[i], { strokeDasharray: "5 5" }, { strokeDasharray: "10 0" }, a, 1.3, E);
    ft(c, ghosts[i], { opacity: GHOST }, { opacity: 1 }, a, 1.3, E);
    ft(c, ghosts[i], { opacity: 1 }, { opacity: 0 }, a + 1.5, 1.4, E);
    moments.push(c.at(a));
  });
  return moments;
}

/** The night panel's fade; the first light comes on 0.4s after it. */
const NIGHT = 1.2;
/** When the lamps photo starts to open. */
const PHOTO = 6.6;

// ───────── 04 Lighting: night, three fixtures, then the photo opens from the left bedside lamp.
function lighting(c: Clock, plan: HTMLElement, w: Writes) {
  ft(c, $(plan, ".apl-night"), { opacity: 0 }, { opacity: 1 }, 0, NIGHT, E);
  ft(c, [$(plan, ".apl-ink")!, ...$$(plan, ".apl-day")], { opacity: 1 }, { opacity: 0 }, 0, NIGHT, E);
  // The plan in bone is still rising when the panel is dark, until the first light.
  ft(c, [$(plan, ".apl-bone")!, ...$$(plan, ".apl-pc-bone")], { opacity: 0 }, { opacity: 1 }, 0.2, 1.8, E);
  ft(c, [$(plan, ".apl-dims")!, $(plan, ".apl-dts")!], { opacity: 1 }, { opacity: 0 }, 0, 0.8, E);
  ft(c, $(plan, ".apl-mks"), { opacity: 1 }, { opacity: 0 }, 0.3, 0.8, E);

  const moments: number[] = [];
  LIGHTS.forEach((_, i) => {
    const a = NIGHT + 0.4 + i * 1.7;
    // Opacity only. Scaling a soft gradient sends its contours crawling across the plan:
    // at 2x that was the shake in this step (docs/PERF.md).
    ft(c, $$(plan, `.apl-glow[data-light="${i}"]:not(.apl-glow-hot)`), { opacity: 0 }, { opacity: 1 }, a, 1.6, E);
    ft(c, $$(plan, `.apl-glow-hot[data-light="${i}"]`), { opacity: 0 }, { opacity: 1 }, a + 0.6, 1.8, E);
    ft(c, $$(plan, `.apl-lamp[data-light="${i}"]`), { opacity: 0 }, { opacity: 1 }, a, 0.5, E);
    moments.push(c.at(a));
  });

  // The circle scales up from the lamp; the photo inside is counter-scaled (1 / s) so it stays still.
  const photo = $(plan, ".apl-photo")!;
  const circ = $(photo, ".apl-photo-circ")!;
  const counter = $(photo, ".apl-photo-counter")!;
  const open = { s: CIRCLE_FROM };
  ft(c, circ, { opacity: 0 }, { opacity: 1 }, PHOTO, 0.15, "none");
  ft(c, open, { s: CIRCLE_FROM }, { s: 1 }, PHOTO, 2, X);
  ft(c, $(photo, ".apl-photo-in"), { scale: 1.1 }, { scale: 1 }, PHOTO, 3.4, E);
  // The plan goes fully out under the photo.
  ft(c, $(plan, ".apl-body"), { opacity: 1 }, { opacity: 0 }, PHOTO, 1.6, E);
  ft(c, $(photo, ".apl-cap"), { opacity: 0 }, { opacity: 0.8 }, PHOTO + 1.2, 0.9, E);
  let last = -1;
  const sync = () => {
    if (open.s === last) return;
    last = open.s;
    w.style(circ, "transform", `scale(${open.s})`);
    w.style(counter, "transform", `scale(${1 / open.s})`);
  };
  return { moments, sync };
}

// ───────── 05 The room: the comparison arrives, then the after photo wipes across.

/** The comparison as a slider: scrubbed or timed (`auto`) until a person moves it. */
function makeCompare(fig: HTMLElement, w: Writes, enabled: () => boolean) {
  const label = fig.dataset.label ?? "";
  const box = $(fig, ".cmp-box")!;
  const after = $(fig, ".cmp-after")!;
  const afterIn = $(fig, ".cmp-after-in")!;
  const bar = $(fig, ".cmp-bar")!;
  let auto = 0;
  let user: number | null = null;
  let shown = -1;
  const apply = (v: number) => {
    if (v === shown) return;
    shown = v;
    w.style(after, "transform", `translate3d(${v - 100}%,0,0)`);
    w.style(afterIn, "transform", `translate3d(${100 - v}%,0,0)`);
    w.style(bar, "transform", `translate3d(${v}%,0,0)`);
    fig.classList.toggle("cmp-no-before", v > 80);
    fig.classList.toggle("cmp-no-after", v < 20);
    fig.classList.toggle("cmp-no-bar", v < 1 || v > 99);
    const r = Math.round(v);
    box.setAttribute("aria-valuenow", String(r));
    box.setAttribute("aria-valuetext", `${r}% after`);
  };
  const take = (v: number) => {
    user = Math.min(100, Math.max(0, v));
    apply(user);
  };

  box.setAttribute("role", "slider");
  box.setAttribute("tabindex", "0");
  box.setAttribute("aria-label", label);
  box.setAttribute("aria-valuemin", "0");
  box.setAttribute("aria-valuemax", "100");
  box.setAttribute("aria-orientation", "horizontal");
  apply(0);

  let dragging = false;
  const at = (e: PointerEvent) => {
    const r = box.getBoundingClientRect();
    take(((e.clientX - r.left) / r.width) * 100);
  };
  const down = (e: PointerEvent) => {
    if (!enabled() || e.button !== 0) return;
    dragging = true;
    box.setPointerCapture(e.pointerId);
    at(e);
  };
  const move = (e: PointerEvent) => dragging && at(e);
  const up = () => (dragging = false);
  const key = (e: KeyboardEvent) => {
    const now = user ?? auto;
    const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -10, PageUp: 10 }[e.key];
    if (step != null) take(now + step);
    else if (e.key === "Home") take(0);
    else if (e.key === "End") take(100);
    else return;
    e.preventDefault();
  };
  box.addEventListener("pointerdown", down);
  box.addEventListener("pointermove", move);
  box.addEventListener("pointerup", up);
  box.addEventListener("pointercancel", up);
  box.addEventListener("keydown", key);

  return {
    setAuto(v: number) {
      auto = v;
      if (user == null) apply(v);
    },
    /** Back to following the scroll. */
    release() {
      if (user == null) return;
      user = null;
      apply(auto);
    },
    destroy() {
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      box.removeEventListener("keydown", key);
      for (const a of ["role", "tabindex", "aria-label", "aria-valuemin", "aria-valuemax", "aria-orientation", "aria-valuenow", "aria-valuetext"]) box.removeAttribute(a);
      fig.classList.remove("cmp-no-before", "cmp-no-after", "cmp-no-bar");
    },
  };
}

function room(c: Clock, fig: HTMLElement, cmp: ReturnType<typeof makeCompare>): Sync {
  ft(c, $(fig, ".cmp-rise"), { opacity: 0 }, { opacity: 1 }, 0.2, 0.01, "none");
  ft(c, $(fig, ".cmp-rise"), { y: 0, yPercent: 100 }, { y: 0, yPercent: 0 }, 0.2, 1.6, X);
  ft(c, $(fig, ".cmp-rise-in"), { y: 0, yPercent: -100 }, { y: 0, yPercent: 0 }, 0.2, 1.6, X);
  ft(c, $$(fig, ".cmp-img"), { scale: 1.1 }, { scale: 1 }, 0.2, 3.2, E);
  ft(c, $(fig, ".cmp-cap"), { opacity: 0 }, { opacity: 1 }, 1.4, 0.9, E);
  return wipe(c, 3.4, cmp);
}

function wipe(c: Clock, u: number, cmp: ReturnType<typeof makeCompare>): Sync {
  const v = { p: 0 };
  ft(c, v, { p: 0 }, { p: 100 }, u, 3.4, X);
  let last = -1;
  return () => {
    if (v.p === last) return;
    last = v.p;
    cmp.setAuto(v.p);
  };
}

/**
 * Pinned, 04 into 05. The before photo dissolves in over the lamps photo, in
 * the lamps photo's own box; that window then opens to the comparison's box
 * while the night goes. The window is scaled and its contents counter-scaled,
 * as with the lamps photo's circle.
 */
function roomFromLamps(c: Clock, fig: HTMLElement, plan: HTMLElement, cmp: ReturnType<typeof makeCompare>, w: Writes): Sync {
  const DISSOLVE = 0.8;
  const lamps = $(plan, ".apl-photo")!;
  const box = $(fig, ".cmp-box")!;
  const win = $(fig, ".cmp-rise")!;
  const inner = $(fig, ".cmp-rise-in")!;
  const open = { p: 0 };
  ft(c, $(lamps, ".apl-cap"), { opacity: 0.8 }, { opacity: 0 }, 0, DISSOLVE, E);
  ft(c, win, { opacity: 0 }, { opacity: 1 }, 0, DISSOLVE, E);
  // Fully covered by now; gone before the window narrows past it.
  ft(c, lamps, { opacity: 1 }, { opacity: 0 }, DISSOLVE, 0.01, "none");
  ft(c, open, { p: 0 }, { p: 1 }, DISSOLVE, 1.8, E);
  ft(c, $(plan, ".apl-night"), { opacity: 1 }, { opacity: 0 }, DISSOLVE, 1.4, E);
  ft(c, $(fig, ".cmp-cap"), { opacity: 0 }, { opacity: 1 }, 1.8, 0.9, E);
  const syncWipe = wipe(c, 2.4, cmp);

  // The two boxes, measured on resize only.
  let from = { x: 0, y: 0, sx: 1, sy: 1, k: 1 };
  let last = -1;
  const measure = () => {
    const a = lamps.getBoundingClientRect();
    const b = box.getBoundingClientRect();
    if (!a.width || !b.width) return;
    const sx = a.width / b.width;
    const sy = a.height / b.height;
    from = { x: a.left + a.width / 2 - b.left - b.width / 2, y: a.top + a.height / 2 - b.top - b.height / 2, sx, sy, k: Math.max(sx, sy) };
    last = -1;
  };
  const sync = () => {
    syncWipe();
    if (open.p === last) return;
    last = open.p;
    const q = 1 - open.p;
    const sx = 1 + (from.sx - 1) * q;
    const sy = 1 + (from.sy - 1) * q;
    const k = 1 + (from.k - 1) * q;
    w.style(win, "transform", `translate3d(${from.x * q}px,${from.y * q}px,0) scale(${sx},${sy})`);
    w.style(inner, "transform", `scale(${k / sx},${k / sy})`);
  };
  measure();
  const ro = new ResizeObserver(() => {
    measure();
    sync();
  });
  ro.observe(box);
  w.onRevert(() => ro.disconnect());
  return sync;
}

// ───────── setup

/**
 * Decode the stage's photos before they are needed: once the section is one
 * screen away, each photo loads eagerly and is decoded (img.decode()), so none
 * decodes mid-animation. They wait in the DOM at opacity 0 until their reveal.
 */
function decodeAhead(section: HTMLElement, root: string) {
  let done = false;
  const io = new IntersectionObserver(
    (entries) => {
      if (done || !entries.some((e) => e.isIntersecting)) return;
      done = true;
      io.disconnect();
      for (const img of $$<HTMLImageElement>(section, `${root} .apl-photo img, ${root} .cmp img`)) {
        img.loading = "eager";
        img.decode().catch(() => {});
      }
    },
    { rootMargin: "100% 0px" },
  );
  io.observe(section);
  return () => io.disconnect();
}

export function setupApproach({ gsap, ScrollTrigger }: Motion, section: HTMLElement) {
  const mm = gsap.matchMedia(section);
  const html = document.documentElement;
  // Keep the CSS flag in step if the reduced-motion setting changes while the page is open.
  const rm = window.matchMedia("(prefers-reduced-motion: no-preference)");
  const syncFlag = () => html.classList.toggle("ap-motion", rm.matches);
  rm.addEventListener("change", syncFlag);

  mm.add(PINNED, () => {
    const w = new Writes();
    const stopDecode = decodeAhead(section, ".ap-shared");
    const panel = $(section, ".ap")!;
    const stage = $(section, ".ap-shared .ap-stage")!;
    const plan = $(stage, ".apl")!;
    const fig = $(stage, ".cmp")!;
    const articles = $$(section, ".ap-step");
    const countCol = $(section, ".ap-count-col")!;
    let shown = -1;
    const cmp = makeCompare(fig, w, () => shown === 4);

    // CSS sticky holds the panel until here; from now on the ScrollTrigger pin does,
    // as a transform inside the same tall wrapper (which already reserves the scroll,
    // so no pin spacing). Safari will not stick under body's overflow-x: hidden, and a
    // fixed-position pin registered as two full-screen layout shifts.
    gsap.set(panel, { position: "relative" });
    let ready = false; // the tick below exists once setup is done
    let panelInView = false;
    const panelIO = new IntersectionObserver(([e]) => {
      panelInView = e.isIntersecting;
      if (!panelInView && !st.isActive) section.classList.remove("ap-pinned");
    });
    panelIO.observe(panel);
    // The one ScrollTrigger: it pins the panel and gives the scroll's progress. No
    // invalidateOnRefresh: no value here depends on layout, and the site refreshes on late
    // image loads.
    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      pin: panel,
      pinType: "transform",
      pinSpacing: false,
      anticipatePin: 1,
      // The layers (app/globals.css, .ap-pinned) go on as the pin starts. They come off once
      // the released panel has left the screen, not at the release itself: removing them
      // while it is still in view cost WebKit a 23 ms frame.
      onToggle: (self) => {
        if (self.isActive) section.classList.add("ap-pinned");
        else if (!panelInView) section.classList.remove("ap-pinned");
      },
      // The timeline moves in the same update that moves the pin.
      onUpdate: () => ready && tick(),
    });
    // The one timeline, paused: tick() sets it from the scroll.
    const master = gsap.timeline({ paused: true, defaults: { ease: "none" } });
    const clock = (b: number): Clock => ({ tl: master, at: (u) => STARTS[b] + u * (STEPS[b] / D[b]), d: (s) => s * (STEPS[b] / D[b]) });

    // The headline alone, then it docks as one line in the top row.
    master
      .fromTo(".ap-headline", { opacity: 1, y: 0 }, { opacity: 0, y: -24, duration: 0.25, ease: E }, 0.35)
      .fromTo([".ap-dock", ".ap-label", ".ap-count"], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: E }, 0.6);
    master.fromTo(".ap-progress i", { scaleX: 0 }, { scaleX: 1, duration: TOTAL }, 0);

    // The stage: tray, then the plan (steps 02 to 04, drawn once), then the room.
    concept(clock(0), $(stage, ".tray")!);
    // 01 into 02: the tray goes, its last tile's label last, as the pen's point arrives.
    // The plan needs no fade: everything on it starts hidden.
    const tiles = $$(stage, ".tile");
    const lastTile = tiles.pop()!;
    ft(clock(1), [...tiles, $(stage, ".quote")!, $(lastTile, ".tile-in")!], { opacity: 1 }, { opacity: 0 }, 0, 0.7, E);
    ft(clock(1), lastTile, { opacity: 1 }, { opacity: 0 }, 0.2, 1, E);
    ft(clock(1), $(stage, ".ap-plan-wrap"), { opacity: 0 }, { opacity: 1 }, 0, 0.01, "none");
    const syncs: Sync[] = [layout(clock(1), plan, w)];
    const lit = lighting(clock(3), plan, w);
    syncs.push(lit.sync);
    const rowMoments = [...furniture(clock(2), plan), ...lit.moments];
    syncs.push(roomFromLamps(clock(4), fig, plan, cmp, w));
    master.set({}, {}, TOTAL);

    // Text: timed reveals, once per activation.
    const intros = articles.map((a, i) => {
      const tl = gsap.timeline({ paused: true });
      tl.fromTo($(a, ".ap-num"), { opacity: 0 }, { opacity: 1, duration: 0.8, ease: E }, 0)
        .fromTo($(a, ".ap-title-in"), { y: 0, yPercent: 130 }, { y: 0, yPercent: 0, duration: 1.4, ease: E }, 0)
        .fromTo($(a, ".ap-hr"), { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: E }, 0.3);
      const para = $(a, ".ap-para");
      if (para) tl.fromTo(para, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 1.1, ease: E }, 0.6);
      if (i === 4) {
        tl.fromTo($(a, ".ap-proof"), { opacity: 0 }, { opacity: 1, duration: 1, ease: E }, 1.4)
          .add(countOnce, 1.4)
          .fromTo($(a, ".ap-cta"), { opacity: 0 }, { opacity: 1, duration: 1, ease: E }, 2.2);
      }
      return tl;
    });
    // The three figures count up once, the first time step 05 shows.
    const figures = $$(section, ".ap-proof-n").map((el) => ({ el, to: Number(el.dataset.to) }));
    let counted = false;
    function countOnce() {
      if (counted) return;
      counted = true;
      const n = { v: 0 };
      gsap.fromTo(n, { v: 0 }, {
        v: 1,
        duration: 1.6,
        ease: "power3.out",
        onUpdate: () => figures.forEach((f) => (f.el.textContent = String(Math.round(f.to * n.v)))),
      });
    }

    // List rows: 03's with their piece, 04's with their fixture.
    const rows = [...$$(articles[2], ".ap-row"), ...$$(articles[3], ".ap-row")];
    const rowStep = rows.map((_, i) => (i < PIECES.length ? 2 : 3));
    const rowIn = rows.map(() => false);

    let pending: ReturnType<GsapT["delayedCall"]> | null = null;
    const show = (b: number) => {
      if (b === shown) return;
      const prev = shown;
      shown = b;
      section.classList.toggle("ap-at-room", b === 4);
      if (b !== 4) cmp.release();
      // The counter rolls (a CSS transition on its column).
      countCol.style.transform = `translate3d(0,${-Math.max(b, 0) * (100 / articles.length)}%,0)`;
      pending?.kill();
      pending = null;
      if (prev >= 0) {
        const out = articles[prev];
        out.classList.remove("is-active");
        gsap.to(out, {
          opacity: 0,
          duration: 0.6,
          ease: E,
          overwrite: true,
          onComplete: () => intros[prev].pause(0),
        });
      }
      if (b < 0) return;
      // Outgoing text fades over 0.6s; the incoming reveals after a 0.25s gap.
      pending = gsap.delayedCall(prev >= 0 ? 0.85 : 0, () => {
        const a = articles[b];
        gsap.set(a, { opacity: 1, overwrite: true });
        a.classList.add("is-active");
        intros[b].restart();
      });
    };

    // Each frame the timeline moved: the step, the rows, the values written from proxies.
    // From the timeline's time, not its callbacks: ScrollTrigger renders a jump into the
    // pin (a reload mid-page) without them.
    let last = -1;
    // Runs on GSAP's ticker, the same requestAnimationFrame loop as Lenis (components/
    // SmoothScroll.tsx), so the scroll, the pin and the timeline move in the same frame.
    // Called from the pin's update as the page scrolls, and on GSAP's ticker (the same
    // requestAnimationFrame loop as Lenis) for anything that moved without a scroll event:
    // the first render, a jump into the pin on reload.
    function tick() {
      const target = st.progress * TOTAL;
      if (target !== master.time()) master.time(target);
      const t = master.time();
      if (t === last) return;
      last = t;
      let b = -1;
      for (let i = 0; i < STARTS.length; i++) if (t >= STARTS[i]) b = i;
      show(b);
      rows.forEach((row, i) => {
        const on = b === rowStep[i] && t >= rowMoments[i];
        if (on === rowIn[i]) return;
        rowIn[i] = on;
        gsap.to(row, on ? { opacity: 1, y: 0, duration: 0.7, ease: E, overwrite: true } : { opacity: 0, y: 8, duration: 0.4, ease: E, overwrite: true });
      });
      for (const s of syncs) s();
    };
    gsap.ticker.add(tick);
    ready = true;
    tick();

    // Keyboard: the link and the slider live in step 05. Focusing either while another
    // step shows moves the page to the end of the pin, where they are.
    const onFocus = (e: FocusEvent) => {
      if (shown === 4 || !(e.target instanceof Element) || !e.target.closest(".ap-cta, .cmp-box")) return;
      window.scrollTo({ top: st.end, behavior: "instant" });
    };
    section.addEventListener("focusin", onFocus);

    return () => {
      stopDecode();
      panelIO.disconnect();
      gsap.ticker.remove(tick);
      pending?.kill();
      section.removeEventListener("focusin", onFocus);
      section.classList.remove("ap-pinned", "ap-at-room");
      articles.forEach((a) => a.classList.remove("is-active"));
      countCol.style.removeProperty("transform");
      figures.forEach((f) => (f.el.textContent = String(f.to)));
      cmp.destroy();
      w.revert();
    };
  });

  mm.add(STACKED, () => {
    const w = new Writes();
    const cleanups: (() => void)[] = [decodeAhead(section, ".ap-own")];
    $$(section, ".ap-own .ap-stage").forEach((stage, b) => {
      const tl = gsap.timeline({ paused: true });
      const k = STACKED_SECONDS / ENDS[b];
      const c: Clock = { tl, at: (u) => u * k, d: (s) => s * k };
      const syncs: Sync[] = [];
      const plan = $(stage, ".apl");
      if (b === 0) concept(c, stage);
      if (b === 1) syncs.push(layout(c, plan!, w));
      if (b === 2) furniture(c, plan!);
      if (b === 3) syncs.push(lighting(c, plan!, w).sync);
      if (b === 4) {
        const cmp = makeCompare($(stage, ".cmp")!, w, () => true);
        syncs.push(room(c, $(stage, ".cmp")!, cmp));
        cleanups.push(() => cmp.destroy());
      }
      tl.set({}, {}, STACKED_SECONDS);
      if (syncs.length) tl.eventCallback("onUpdate", () => syncs.forEach((s) => s()));
      ScrollTrigger.create({ trigger: stage, start: "30% bottom", once: true, onEnter: () => tl.play() });
    });
    return () => {
      cleanups.forEach((f) => f());
      w.revert();
    };
  });

  return () => {
    rm.removeEventListener("change", syncFlag);
    mm.revert();
  };
}
