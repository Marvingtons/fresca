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
 * Signals to the rest of the page, all on <html>:
 * - data-hero-settle (3.00s): the hero photo's slow scale starts (globals.css),
 *   and Hero.tsx starts the parallax
 * - data-preloader-stage="open" and the "fresca:preloader-open" event (3.60s):
 *   the header and hero text become visible; Hero.tsx runs their reveals 0.48s later
 * - html.intro removed (4.41s): the preloader is complete. Hero.tsx (scroll
 *   unlock, ScrollTrigger refresh, text accessibility) and Reveal.tsx wait for it.
 */
export function runPreloader(wrap: HTMLElement | null) {
  const html = document.documentElement;
  const root = wrap && (wrap.firstElementChild as HTMLElement | null);
  const mode = html.getAttribute("data-preloader");
  // [hero in the ring, gate] in seconds from the start of the drawing.
  const times: Record<string, [number, number]> = { full: [3, 2.9], short: [0.35, 0.35], reduced: [0.6, 0.6] };
  if (!root || !html.classList.contains("intro") || !mode || !times[mode]) {
    if (wrap) wrap.textContent = "";
    return;
  }
  html.setAttribute("data-preloader-run", ""); // stops the fallback in lib/intro.ts
  const [revealAt, gateAt] = times[mode];
  const k = mode === "short" ? 0.8 : 1;
  // The drawing's clock starts with the first frame (the CSS animations start
  // then, after the stylesheet has loaded), not when this script runs.
  let t0 = 0;
  const elapsed = () => (performance.now() - t0) / 1000;
  const timers: number[] = [];
  const later = (s: number, fn: () => void) => timers.push(window.setTimeout(fn, Math.max(0, s * 1000)));
  let finished = false;
  let revealed = false;

  // --sc takes the hole (and the ring with it) past the viewport's corners.
  // --dw: pencil and guide lines 1.5px under 600px wide (in SVG units).
  const size = () => {
    const w = window.innerWidth, h = window.innerHeight;
    const lw = Math.min(Math.min(w, h) * 0.82, 640);
    root.style.setProperty("--sc", ((Math.hypot(w, h) / 2 / (lw * 0.333)) * 1.04).toFixed(3));
    html.style.setProperty("--dw", w < 600 ? ((1.5 * 580) / lw).toFixed(3) : "1");
  };
  size();
  window.addEventListener("resize", size);

  const open = () => {
    if (finished || html.getAttribute("data-preloader-stage") === "open") return;
    html.setAttribute("data-preloader-stage", "open");
    window.dispatchEvent(new CustomEvent("fresca:preloader-open", { detail: { k } }));
  };
  const complete = () => {
    if (finished) return;
    finished = true;
    timers.forEach(clearTimeout);
    window.removeEventListener("resize", size);
    document.removeEventListener("visibilitychange", onVisibility);
    root.remove();
    html.classList.remove("intro"); // the preloader's complete signal
    html.removeAttribute("data-preloader");
    html.removeAttribute("data-preloader-stage");
    html.removeAttribute("data-preloader-run");
    html.style.removeProperty("--dw");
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
    root.dataset.stage = "reveal";
    html.setAttribute("data-hero-settle", "");
    later(0.6 * k, () => {
      root.dataset.stage = "open";
      open();
    });
    later(1.41 * k, complete);
  };

  // Gate: the poster (the LCP image) is decoded before it shows in the ring.
  // If it isn't by gateAt, hold on the finished logo until it is, up to 2.5s more.
  requestAnimationFrame((now) => {
    t0 = now;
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
      html.setAttribute("data-hero-settle", "");
      open();
      complete();
    }
  }
  document.addEventListener("visibilitychange", onVisibility);
}
