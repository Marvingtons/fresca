import { NAV_LOCKUP, NAV_LOCKUP_STACKED } from "./navLockupSvg";

/** Rendered size of each lockup: height in px, width from its viewBox. */
const size = (svg: { viewBox: string }, height: number) => {
  const [, , w, h] = svg.viewBox.split(" ").map(Number);
  return { width: +((w / h) * height).toFixed(2), height };
};

/**
 * The header logo: Karen's script "Fresca" with INTERIOR DESIGN in serif
 * capitals (assets/brand/, inlined so fill="currentColor" takes the header's
 * text colour: light over the hero, ink on the ivory bar and the open menu).
 *
 * - 600px and wider: one line, 40px tall (capitals 7.9px).
 * - Under 600px: capitals under the script, 68px tall. At the 46px first asked
 *   for, the capitals were 4.8px; 68px is the smallest height that gives 7px.
 *
 * A server component: the path data stays in the HTML, out of the client
 * bundle. Navigation.tsx takes it as a prop. Each SVG carries its own title
 * ("Fresca Interior Design"); the hidden one is display:none, so the link has
 * one accessible name.
 */
export default function NavLockup() {
  const line = size(NAV_LOCKUP, 40);
  const stacked = size(NAV_LOCKUP_STACKED, 68);
  return (
    <>
      <svg
        viewBox={NAV_LOCKUP.viewBox}
        role="img"
        focusable="false"
        className="hidden min-[600px]:block"
        style={line}
        dangerouslySetInnerHTML={{ __html: NAV_LOCKUP.inner }}
      />
      <svg
        viewBox={NAV_LOCKUP_STACKED.viewBox}
        role="img"
        focusable="false"
        className="block min-[600px]:hidden"
        style={stacked}
        dangerouslySetInnerHTML={{ __html: NAV_LOCKUP_STACKED.inner }}
      />
    </>
  );
}
