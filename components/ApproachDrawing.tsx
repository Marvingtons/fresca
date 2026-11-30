import type { CSSProperties } from "react";
import type { ApproachDrawingKind } from "@/content/site";
import { DUR } from "@/lib/motion";

/**
 * Line drawings for the (04) Approach scenes, after the v6 design source. Drawn 4:3,
 * which is the shape of their column, and out to its edges, so drawing, text and photo
 * share one top and one bottom edge. Each draws once, like a plotter, when it gains
 * `.drawn` (components/Approach.tsx; timings in app/globals.css, "approach drawings"):
 *
 *   .wall    walls and carcasses        from 0ms      stroke-dashoffset
 *   .fx      fixtures (and .fd, dashed)  from 400ms
 *   .tk .dm  dimension lines and ticks   from 800ms, drawn out from their first tick
 *   label    letters                     from 950ms, one after another
 *
 * Each step takes the short duration, and the last letter ends at the long one (1800ms).
 * Every stroke has pathLength 1, so one dash of length 1 covers it whatever its size.
 */

// ms. Letters start across LABELS_FOR; each then fades in over the short duration.
const LABELS_AT = 950;
const LABELS_FOR = (DUR.long - DUR.short) * 1000 - LABELS_AT;

/** A label set letter by letter: the one letter stagger on the site, because it imitates a plotter. */
function Label({ x, y, children }: { x: number; y: number; children: string }) {
  const letters = [...children];
  const step = LABELS_FOR / Math.max(letters.length - 1, 1);
  return (
    <text className="lbl" x={x} y={y} textAnchor="middle">
      {letters.map((c, i) => (
        <tspan key={i} style={{ "--d": `${Math.round(LABELS_AT + i * step)}ms` } as CSSProperties}>
          {c}
        </tspan>
      ))}
    </text>
  );
}

function Plan() {
  return (
    <>
      <rect className="dw wall" pathLength={1} x="1" y="1" width="358" height="268" />
      <path className="dw wall" pathLength={1} d="M250 269 V229 M250 229 A40 40 0 0 1 290 269" />
      <path className="dw fx" pathLength={1} d="M1 38 H359 M38 38 V269" />
      <rect className="dw fx" pathLength={1} x="190" y="7" width="60" height="25" />
      <circle className="dw fx" pathLength={1} cx="207" cy="19.5" r="6" />
      <circle className="dw fx" pathLength={1} cx="233" cy="19.5" r="6" />
      <rect className="dw fx" pathLength={1} x="7" y="122" width="25" height="50" rx="3" />
      <rect className="dw fx" pathLength={1} x="130" y="126" width="150" height="56" />
      <path className="tk" d="M304 38 H316 M304 126 H316" />
      <path className="dw dm" pathLength={1} d="M310 38 V126" />
      <path className="tk" d="M130 200 V212 M280 200 V212" />
      <path className="dw dm" pathLength={1} d="M130 206 H280" />
      <Label x={205} y={158}>ISLAND</Label>
      <Label x={128} y={78}>KITCHEN · PLAN</Label>
    </>
  );
}

function Elevation() {
  return (
    <>
      <path className="dw wall" pathLength={1} d="M1 269 H359" />
      <path className="dw wall" pathLength={1} d="M1 1 H359" />
      <rect className="dw wall" pathLength={1} x="24" y="172" width="312" height="97" />
      <rect className="dw wall" pathLength={1} x="24" y="26" width="112" height="88" />
      <rect className="dw wall" pathLength={1} x="224" y="26" width="112" height="88" />
      <path className="dw fx" pathLength={1} d="M102 172 V269 M180 172 V269 M258 172 V269" />
      <rect className="dw fx" pathLength={1} x="16" y="162" width="328" height="10" />
      <path className="dw fx" pathLength={1} d="M80 26 V114" />
      <path className="dw fx" pathLength={1} d="M280 26 V114" />
      <path className="dw fx" pathLength={1} d="M166 1 V50 L144 106 H216 L194 50 V1" />
      <path className="tk" d="M346 162 H358 M346 269 H358" />
      <path className="dw dm" pathLength={1} d="M352 162 V269" />
      <path className="tk" d="M2 114 H14 M2 162 H14" />
      <path className="dw dm" pathLength={1} d="M8 114 V162" />
      <Label x={180} y={143}>KITCHEN · ELEVATION A</Label>
    </>
  );
}

function Ceiling() {
  return (
    <>
      <rect className="dw wall" pathLength={1} x="1" y="1" width="358" height="268" />
      <rect className="fd" x="90" y="112" width="180" height="60" />
      <circle className="fd" cx="130" cy="142" r="32" />
      <circle className="fd" cx="180" cy="142" r="32" />
      <circle className="fd" cx="230" cy="142" r="32" />
      {[130, 180, 230].map((x) => (
        <g key={x}>
          <circle className="dw fx" pathLength={1} cx={x} cy="142" r="10" />
          <path className="dw fx" pathLength={1} d={`M${x - 7} 135 L${x + 7} 149 M${x + 7} 135 L${x - 7} 149`} />
        </g>
      ))}
      <circle className="dw fx" pathLength={1} cx="48" cy="48" r="5" />
      <circle className="dw fx" pathLength={1} cx="48" cy="222" r="5" />
      <circle className="dw fx" pathLength={1} cx="312" cy="48" r="5" />
      <circle className="dw fx" pathLength={1} cx="312" cy="222" r="5" />
      <path className="tk" d="M130 80 V92 M180 80 V92" />
      <path className="dw dm" pathLength={1} d="M130 86 H180" />
      <Label x={180} y={226}>REFLECTED CEILING PLAN</Label>
    </>
  );
}

const DRAWINGS = { plan: Plan, elevation: Elevation, ceiling: Ceiling };

export default function ApproachDrawing({ kind }: { kind: ApproachDrawingKind }) {
  const Drawing = DRAWINGS[kind];
  return (
    <div data-drawing className="ap-drawing">
      <svg className="ap-draw" viewBox="0 0 360 270" aria-hidden="true">
        <Drawing />
      </svg>
    </div>
  );
}
