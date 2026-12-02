import { LOGO_SVG, LOGO_VIEWBOX } from "./preloaderLogo";
import { runPreloader } from "./preloaderController";
import styles from "./Preloader.module.css";

/**
 * The home page preloader: the Fresca logo drawn, then gilded, on black; then
 * the hero appears inside the ring and the opening grows to the full screen.
 * Approved motion and timing: docs/reference/fresca-preloader-drawn-then-gilded.html.
 *
 * Server-rendered markup plus an inline controller script
 * (preloaderController.ts), so it paints with the first frame, runs before
 * hydration and adds no client JavaScript. It shows only when the <head>
 * script (lib/intro.ts) has set html.intro, so without JavaScript it never
 * appears. No images, fonts, libraries or network.
 *
 * The markup goes in through innerHTML so React doesn't own it and the
 * controller can remove it from the DOM when it finishes.
 *
 * The black is the box-shadow of one centred circle (the hole), sized to the
 * inside of the ring; scaling it opens the hole (transform only). The disc
 * inside it covers the hero until 3.00s, then fades.
 */
const markup =
  `<div class="${styles.root}" aria-hidden="true">` +
  `<div class="${styles.hole}"><div class="${styles.disc}"></div></div>` +
  `<div class="${styles.stage}"><svg class="${styles.logo}" viewBox="${LOGO_VIEWBOX}" focusable="false">${LOGO_SVG}</svg></div>` +
  `</div>`;

const script = `(${runPreloader.toString()})(document.getElementById("preloader"))`;

export default function Preloader() {
  return (
    <>
      <div id="preloader" className="contents" dangerouslySetInnerHTML={{ __html: markup }} />
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  );
}
