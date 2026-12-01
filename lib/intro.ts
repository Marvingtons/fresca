/** sessionStorage key: the intro has played in this tab session. */
export const INTRO_KEY = "fresca-intro-played";

/**
 * Runs before first paint (inlined in <head>). Adds `html.intro` when the intro
 * will play, so CSS can hide the finished hero instead of flashing it.
 *
 * It also preloads whichever image is the first paint (the LCP image): the
 * intro's first frame when the intro plays, otherwise the hero: the film's poster, or
 * the first still under reduced motion or Save-Data (html.hero-still). On
 * repeat visits and under reduced motion the frame stays display:none and lazy,
 * so it is never downloaded; during the intro the hero photo loads at its normal
 * priority, well before the frame opens up.
 */
type Source = { srcSet: string; sizes: string; media?: string };

/** On <html>: the hero shows its first still instead of the poster and film. */
export const HERO_STILL = "hero-still";

export function introScript(frame: Source, poster: string, still: Source[]) {
  const preload = ({ srcSet, sizes, media }: Source) =>
    `var l=document.createElement('link');l.rel='preload';l.as='image';l.type='image/avif';l.setAttribute('fetchpriority','high');${media ? `l.media=${JSON.stringify(media)};` : ""}l.setAttribute('imagesrcset',${JSON.stringify(srcSet)});l.setAttribute('imagesizes',${JSON.stringify(sizes)});document.head.appendChild(l);`;
  const framePreload = preload(frame);
  const heroPreload = `if(d.classList.contains('${HERO_STILL}')){${still.map(preload).join("")}}else{${preload({ srcSet: poster, sizes: "100vw" })}}`;
  const pickStill = `try{if(r||(navigator.connection||{}).saveData)d.classList.add('${HERO_STILL}')}catch(e){}`;
  // If the intro has not started within INTRO_TIMEOUT (GSAP is a separate chunk,
  // lib/gsap.ts, and could be slow or fail), drop the class so the hero shows.
  const fallback = `setTimeout(function(){var h=document.documentElement;if(!h.hasAttribute('data-intro-run'))h.classList.remove('intro')},${INTRO_TIMEOUT});`;
  return `var d=document.documentElement,r=matchMedia('(prefers-reduced-motion: reduce)').matches;${pickStill}try{if(!r&&!sessionStorage.getItem('${INTRO_KEY}')){d.classList.add('intro');${framePreload}${fallback}}else{${heroPreload}}}catch(e){${heroPreload}}`;
}

/** ms the intro may wait for GSAP before the page gives up on it. */
const INTRO_TIMEOUT = 5000;

/** `sizes` shared by the intro frames and the preload above, so the URLs match. */
export const INTRO_SIZES = "100vw";

export function introIsPlaying() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("intro");
}
