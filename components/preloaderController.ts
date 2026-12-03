/**
 * The preloader's controller. Not bundled: Preloader.tsx inlines it as a
 * <script> right after the overlay's markup (via toString), so it runs as the
 * HTML is parsed, before hydration, and adds nothing to First Load JS. It must
 * stay self-contained: no imports, no closures over module scope.
 *
 * The drawing (steps 1 to 5) is CSS (Preloader.module.css) and has been running
 * since the first paint; this decides when the hero appears, starts the opening
 * and removes the overlay.
 *
 * The handoff (full version; the short version runs the same steps from 0.35s
 * at 0.8x). The steps overlap, so something is always moving:
 * - 2.85s: the signature and the capitals fade (0.30s)
 * - 2.95s: the room fades in inside the ring (the disc, 0.40s) and the hero
 *   media starts one continuous drift from hero.ringFocus at 1.2x back to no
 *   transform, to 4.35s
 * - 3.25s: the opening grows (1.1s, to 4.35s)
 *
 * Signals to the rest of the page, all on <html>:
 * - data-hero-focus (2.95s): the hero media's drift (globals.css, --hx and
 *   --hy set here)
 * - data-preloader-stage="open" (3.25s): the header and hero text become
 *   visible and the scrim fades in; Hero.tsx runs the text reveals 0.60s later
 * - html.intro removed (4.35s): the preloader is complete. This is the event
 *   the rest of the site listens for: Hero.tsx (scroll unlock, parallax,
 *   ScrollTrigger refresh, text accessibility), SmoothScroll.tsx (Lenis is
 *   stopped while html.intro is set) and Reveal.tsx (elements in view on load).
 */
export function runPreloader(
  wrap: HTMLElement | null,
  focus: { x: number; y: number },
  posterRatio: number,
) {
  const html = document.documentElement;
  const root = wrap && (wrap.firstElementChild as HTMLElement | null);
  const mode = html.getAttribute("data-preloader");
  // [the handoff starts, gate] in seconds from the start of the drawing.
  const times: Record<string, [number, number]> = { full: [2.85, 2.8], short: [0.35, 0.35], reduced: [0.6, 0.6] };
  if (!root || !html.classList.contains("intro") || !mode || !times[mode]) {
    if (wrap) wrap.textContent = "";
    return;
  }
  html.setAttribute("data-preloader-run", ""); // stops the fallback in lib/intro.ts
  const [revealAt, gateAt] = times[mode];
  const k = mode === "short" ? 0.8 : 1;
  const logo = root.querySelector("svg");
  // The drawing's clock starts with the first frame (the CSS animations start
  // then, after the stylesheet has loaded), not when this script runs.
  let t0 = 0;
  const elapsed = () => (performance.now() - t0) / 1000;
  const timers: number[] = [];
  const later = (s: number, fn: () => void) => timers.push(window.setTimeout(fn, Math.max(0, s * 1000)));
  let finished = false;
  let revealed = false;

  // The ring's on-screen size, from the logo's rendered width (580 SVG units).
  // --r0: the hole's radius, the inside edge of the ring (193.1 units).
  // --sc: the scale that takes the hole (and the ring with it) past the corners.
  // --dw: pencil lines 1.5px under 600px wide (in SVG units).
  const size = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const lw = (logo && logo.getBoundingClientRect().width) || Math.min(Math.min(w, h) * 0.82, 640);
    const r0 = (lw * 193.1) / 580;
    root.style.setProperty("--r0", r0.toFixed(2) + "px");
    root.style.setProperty("--sc", ((Math.hypot(w, h) / 2 / r0) * 1.04).toFixed(3));
    html.style.setProperty("--dw", w < 600 ? ((1.5 * 580) / lw).toFixed(3) : "1");
    if (html.hasAttribute("data-hero-focus")) aim();
  };

  // Ring focus: the translate that brings the focus point (percent of the
  // poster frame) to the centre of the viewport, with the media at 1.2x.
  // Clamped so the media always covers the hero.
  const aim = () => {
    const hero = document.getElementById("top");
    if (!hero) return;
    const W = hero.offsetWidth, H = hero.offsetHeight;
    const S = 1.2;
    const base = 1.06; // .hero-final's own scale (Hero.tsx)
    // object-fit: cover
    const c = Math.max(W / posterRatio, H);
    const dw = c * posterRatio, dh = c;
    let px = (W - dw) / 2 + (focus.x / 100) * dw - W / 2;
    let py = (H - dh) / 2 + (focus.y / 100) * dh - H / 2;
    px *= base * S;
    py *= base * S;
    const room = (base * S - 1) / 2;
    const clamp = (v: number, m: number) => Math.max(-m, Math.min(m, v));
    const tx = clamp(window.innerWidth / 2 - W / 2 - px, room * W);
    const ty = clamp(window.innerHeight / 2 - H / 2 - py, room * H);
    html.style.setProperty("--hx", tx.toFixed(1) + "px");
    html.style.setProperty("--hy", ty.toFixed(1) + "px");
  };

  size();
  window.addEventListener("resize", size);

  const open = () => {
    if (finished) return;
    html.setAttribute("data-preloader-stage", "open");
  };
  const complete = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    window.removeEventListener("resize", size);
    document.removeEventListener("visibilitychange", onVisibility);
    root.remove();
    html.classList.remove("intro"); // the preloader's complete signal
    for (const a of ["data-preloader", "data-preloader-stage", "data-preloader-run", "data-hero-focus"]) html.removeAttribute(a);
    for (const p of ["--dw", "--hx", "--hy"]) html.style.removeProperty(p);
  };
  const reveal = () => {
    if (finished || revealed) return;
    revealed = true;
    if (mode === "reduced") {
      root.dataset.stage = "fade";
      open();
      later(0.3, complete);
      return;
    }
    // 2.85s: the signature and the capitals fade.
    root.dataset.stage = "sign";
    // 2.95s: the room fades in inside the ring, already drifting.
    later(0.1 * k, () => {
      aim();
      html.setAttribute("data-hero-focus", "");
      root.dataset.stage = "reveal";
    });
    // 3.25s: the opening grows.
    later(0.4 * k, () => {
      root.dataset.stage = "open";
      open();
      grow();
    });
    // 4.35s: the opening and the drift finish together.
    later(1.5 * k, complete);
  };

  // 7: the hole and the ring scale together, set in the same frame (see
  // Preloader.module.css). cubic-bezier(.45,0,.1,1) over 1.1s, so it moves from
  // its first frame and settles long; the ring's opacity holds to 60% of the
  // time, then eases to 0 on the same curve.
  const bezier = (x1: number, y1: number, x2: number, y2: number) => {
    const at = (a: number, b: number, t: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
    return (x: number) => {
      let lo = 0, hi = 1;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if (at(x1, x2, mid) < x) lo = mid;
        else hi = mid;
      }
      return at(y1, y2, (lo + hi) / 2);
    };
  };
  const ease = bezier(0.45, 0, 0.1, 1);
  const grow = () => {
    const hole = root.firstElementChild as HTMLElement | null;
    const ring = root.querySelector<SVGGElement>(".ringwrap");
    const ms = 1100 * k;
    let start = 0;
    const frame = (now: number) => {
      if (finished || !hole || !ring) return;
      if (!start) start = now;
      const p = Math.min(1, (now - start) / ms);
      const s = 1 + (parseFloat(root.style.getPropertyValue("--sc")) - 1) * ease(p);
      hole.style.transform = ring.style.transform = `scale(${s.toFixed(4)})`;
      ring.style.opacity = p < 0.6 ? "1" : String(1 - ease((p - 0.6) / 0.4));
      if (p < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  // Gate: the poster (the LCP image) is decoded before it shows in the ring.
  // If it isn't by gateAt (2.8s), hold on the finished logo until it is, up to
  // 2.5s more; the whole handoff then starts that much later.
  requestAnimationFrame((now) => {
    t0 = now;
    size(); // the stylesheet has applied by the first frame
    later(gateAt, () => {
      // The drawing's own start time, now the CSS animations have one.
      const starts = root
        .getAnimations({ subtree: true })
        .map((a) => a.startTime)
        .filter((t): t is number => typeof t === "number");
      if (starts.length) t0 = Math.min(...starts);
      const poster = document.querySelector<HTMLImageElement>("img[data-hero-poster]");
      const go = () => later(revealAt - elapsed(), reveal);
      if (!poster) return go();
      poster.decode().then(go, go);
      later(2.5, go);
    });
  });

  // Whatever happens (a throttled or occluded page, a poster that never decodes),
  // the page is never held behind the preloader for more than 12s.
  window.setTimeout(() => {
    open();
    complete();
  }, 12000);

  // A hidden tab: finish at once when it is shown again.
  let wasHidden = document.hidden;
  function onVisibility() {
    if (document.hidden) wasHidden = true;
    else if (wasHidden && !finished) {
      open();
      complete();
    }
  }
  document.addEventListener("visibilitychange", onVisibility);
}
