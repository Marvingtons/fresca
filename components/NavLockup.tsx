import { NAV_LOCKUP, NAV_LOCKUP_STACKED } from "./navLockupFiles";

/** Logo heights in px. Widths follow each file's viewBox. */
export const LINE_HEIGHT = 40; // 600px and wider
export const STACKED_HEIGHT = 48; // under 600px: 12px above and below in the 72px bar
const box = (svg: { ratio: number }, height: number) => ({ width: `${+(svg.ratio * height).toFixed(2)}px`, height: `${height}px` });

/**
 * The header logo: Karen's script "Fresca" with INTERIOR DESIGN in serif
 * capitals (assets/brand/). Each lockup is a static SVG (public/brand/, cached
 * for a year) used as a CSS mask over currentColor, so it takes the header's
 * text colour (light over the hero, ink on the ivory bar and the open menu)
 * without its paths being in the page. app/page.tsx preloads the file for the
 * current breakpoint. Styles: .nav-logo in globals.css.
 *
 * Decorative: the home link carries the name ("Fresca Interior Design") with
 * aria-label. Where masks are unsupported, the name shows as text instead.
 */
export default function NavLockup() {
  return (
    <span className="nav-logo" aria-hidden="true">
      <span className="nav-logo-mask nav-logo-line" style={{ ...box(NAV_LOCKUP, LINE_HEIGHT), "--logo": `url(${NAV_LOCKUP.src})` } as React.CSSProperties} />
      <span
        className="nav-logo-mask nav-logo-stacked"
        style={{ ...box(NAV_LOCKUP_STACKED, STACKED_HEIGHT), "--logo": `url(${NAV_LOCKUP_STACKED.src})` } as React.CSSProperties}
      />
      <span className="nav-logo-text">Fresca Interior Design</span>
    </span>
  );
}

/** Preload for the lockup the current breakpoint shows. crossOrigin matches the
 *  CORS-mode request a CSS mask image makes, so the preload is used. */
export function NavLockupPreload() {
  return (
    <>
      <link rel="preload" as="image" href={NAV_LOCKUP.src} media="(min-width: 600px)" crossOrigin="anonymous" />
      <link rel="preload" as="image" href={NAV_LOCKUP_STACKED.src} media="(max-width: 599.98px)" crossOrigin="anonymous" />
    </>
  );
}
