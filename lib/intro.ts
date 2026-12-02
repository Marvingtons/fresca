/** sessionStorage key: the full preloader has played in this tab session. */
export const INTRO_KEY = "fresca-intro-played";

/** ms the page waits for the preloader's controller (components/preloaderController.ts)
 *  to start before it gives up and shows the page. */
const INTRO_TIMEOUT = 8000;

/**
 * Runs before first paint (inlined in <head>). On the home page only, it adds
 * `html.intro` and `data-preloader` (full, short or reduced), which shows the
 * preloader overlay (components/Preloader.tsx) from the first paint. Without
 * JavaScript none of this runs and the overlay never shows.
 *
 * - full: the first load of a tab session (the key is set now, so a reload
 *   mid-sequence gets the short version)
 * - short: later loads in the same session
 * - reduced: prefers-reduced-motion
 *
 * It also sets --k (the short version runs at 0.8 times the duration) and
 * --dw (the pencil and guide line width in SVG units, 1.5px under 600px wide),
 * and preloads the hero poster, which is the LCP image in every case.
 */
export function introScript(poster: string) {
  const preload = `var l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.setAttribute('fetchpriority','high');l.href=${JSON.stringify(poster)};document.head.appendChild(l);`;
  const fallback = `setTimeout(function(){if(!h.hasAttribute('data-preloader-run')){h.classList.remove('intro');h.removeAttribute('data-preloader')}},${INTRO_TIMEOUT});`;
  return (
    `(function(){var h=document.documentElement;${preload}` +
    `try{if(location.pathname!=='/')return;` +
    `var m=matchMedia('(prefers-reduced-motion: reduce)').matches?'reduced':sessionStorage.getItem('${INTRO_KEY}')?'short':'full';` +
    `if(m==='full')sessionStorage.setItem('${INTRO_KEY}','1');` +
    `h.setAttribute('data-preloader',m);h.classList.add('intro');` +
    `h.style.setProperty('--k',m==='short'?'.8':'1');` +
    `h.style.setProperty('--dw',String(${DRAFT_WIDTH_JS}));` +
    `${fallback}}catch(e){}})()`
  );
}

/** Pencil and guide line width in SVG units (as JS source, for the head script).
 *  The logo is min(82vmin, 640px) wide over 580 units. */
const DRAFT_WIDTH_JS =
  "(function(w,v){var u=Math.min(Math.min(w,v)*.82,640)/580;return w<600?(1.5/u).toFixed(3):1})(innerWidth,innerHeight)"; // also in preloaderController.ts

export function introIsPlaying() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("intro");
}
