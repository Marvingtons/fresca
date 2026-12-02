import type { ApproachDrawingKind } from "@/content/site";
import { SCENES, VIEW_H, VIEW_W, feet, type Point, type Shape } from "./approachScenes";

/**
 * The (04) Approach drawings (geometry in components/approachScenes.ts).
 *
 * The live drawing sits over the photo in the stage and is drawn by
 * components/Approach.tsx. Its groups come in drawing order, each element a
 * pathLength-1 stroke:
 *
 *   walls       the outer wall, one stroke round the stage's edge
 *   openings    windows, doors
 *   fixtures    lights, appliances
 *   furniture   furniture and joinery
 *   dimensions  each line in two halves from its centre, end ticks, a measurement
 *   labels      one tspan per letter, typed on
 *   special     the step's own beat (walking path, light glows)
 *
 * A finished copy of the lines sits underneath as a 1px navy shadow, shown
 * while the lines overlay the photo (a <use> clone would not get the page's CSS). Dashed shapes are revealed through a mask that
 * is drawn like a stroke. `still` is the small finished figure for reduced
 * motion and no JavaScript: no ids, no labels.
 */

/** The outer wall, from the lower left corner up and round, inset by half a stroke. */
export function wallPath(radius: number, inset: number) {
  const r = radius;
  const a = inset;
  const w = VIEW_W - a;
  const h = VIEW_H - a;
  return `M${a} ${h - r}V${a + r}A${r} ${r} 0 0 1 ${a + r} ${a}H${w - r}A${r} ${r} 0 0 1 ${w} ${a + r}V${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}H${a + r}A${r} ${r} 0 0 1 ${a} ${h - r}Z`;
}

const tick = ([x, y]: Point, s = 5) => `M${x - s} ${y}H${x + s}M${x} ${y - s}V${y + s}`;

function Lines({ shapes, id, still }: { shapes: Shape[]; id: string; still?: boolean }) {
  return (
    <>
      {shapes.map((s, i) => {
        const key = `${id}-${i}`;
        if (s.dashed && !still) {
          return (
            <g key={key}>
              <mask id={`ap-m-${key}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width={VIEW_W + 20} height={VIEW_H + 20}>
                <path className="ap-mk" pathLength={1} d={s.d} data-o={s.o.join(" ")} />
              </mask>
              <path className="ap-ln ap-dash" d={s.d} mask={`url(#ap-m-${key})`} data-ticks={s.ticks ? i : undefined} />
            </g>
          );
        }
        return <path key={key} className={`ap-ln${s.dashed ? " ap-dash" : ""}`} pathLength={1} d={s.d} data-o={s.o.join(" ")} data-ticks={s.ticks ? i : undefined} />;
      })}
    </>
  );
}

function Ticks({ shapes }: { shapes: Shape[] }) {
  return (
    <>
      {shapes.map((s, i) => (s.ticks ? <path key={i} className="ap-tk" data-for={i} d={s.ticks.map((p) => tick(p)).join("")} /> : null))}
    </>
  );
}

export default function ApproachDrawing({ kind, still = false }: { kind: ApproachDrawingKind; still?: boolean }) {
  const s = SCENES[kind];
  const groups = [
    ["openings", s.openings],
    ["fixtures", s.fixtures],
    ["furniture", s.furniture],
  ] as const;

  if (still) {
    return (
      <svg className="ap-draw ap-still" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
        <path className="ap-ln" d={wallPath(14, 1.5)} />
        {groups.map(([name, shapes]) => (
          <Lines key={name} id={name} shapes={shapes} still />
        ))}
        {s.dimensions.map((d, i) => (
          <path key={i} className="ap-ln ap-acc" d={`M${d.a.join(" ")}L${d.b.join(" ")}`} />
        ))}
        {s.path && <path className="ap-walk" d={s.path} />}
      </svg>
    );
  }

  return (
    <svg className="ap-draw ap-live" viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
      {s.lights && (
        <defs>
          <radialGradient id={`ap-glow-${kind}`}>
            <stop offset="0" stopColor="var(--ground)" stopOpacity="0.12" />
            <stop offset="0.6" stopColor="var(--ground)" stopOpacity="0.07" />
            <stop offset="1" stopColor="var(--ground)" stopOpacity="0" />
          </radialGradient>
        </defs>
      )}
      {s.lights && (
        <g className="ap-glows">
          {s.lights.map((l, i) => (
            <circle key={i} className="ap-glow" cx={l.at[0]} cy={l.at[1]} r={l.throw} fill={`url(#ap-glow-${kind})`} />
          ))}
        </g>
      )}
      {/* The navy shadow: a finished copy of the lines, 1px down, shown while they overlay the photo. */}
      <g className="ap-shadow">
        <g data-sg="walls">
          <path className="ap-wall-sh" d={wallPath(10, 0.75)} />
        </g>
        {groups.map(([name, shapes]) => (
          <g key={name} data-sg={name}>
            {shapes.map((sh, i) => (
              <path key={i} className={sh.dashed ? "ap-dash" : undefined} d={sh.d} />
            ))}
          </g>
        ))}
        <g data-sg="dimensions">
          {s.dimensions.map((d, i) => (
            <g key={i}>
              <path d={`M${d.a.join(" ")}L${d.b.join(" ")}`} />
              <text className="ap-val" x={d.at[0]} y={d.at[1]} textAnchor={d.anchor ?? "middle"}>
                {feet(d.inches)}
              </text>
            </g>
          ))}
        </g>
        <g data-sg="labels">
          {s.labels.map((l, i) => (
            <text key={i} className="ap-lbl" x={l.at[0]} y={l.at[1]} textAnchor={l.anchor ?? "start"}>
              {l.text}
            </text>
          ))}
        </g>
      </g>
      <g className="ap-lines">
        <g data-g="walls">
          <path className="ap-ln ap-wall" pathLength={1} d={wallPath(10, 0.75)} data-o={`0.75 ${VIEW_H - 10.75}`} />
        </g>
        {groups.map(([name, shapes]) => (
          <g key={name} data-g={name}>
            <Lines id={`${kind}-${name}`} shapes={shapes} />
          </g>
        ))}
        <g data-g="dimensions">
          {s.dimensions.map((d, i) => {
            const c: Point = [(d.a[0] + d.b[0]) / 2, (d.a[1] + d.b[1]) / 2];
            const len = Math.hypot(d.b[0] - d.a[0], d.b[1] - d.a[1]);
            const half = (d.gap ?? 0) / 2 / len; // the gap as a fraction of the line
            const from = (p: Point): Point => [c[0] + (p[0] - c[0]) * half * 2, c[1] + (p[1] - c[1]) * half * 2];
            const vertical = Math.abs(d.b[1] - d.a[1]) > Math.abs(d.b[0] - d.a[0]);
            const end = ([x, y]: Point) => (vertical ? `M${x - 6} ${y}H${x + 6}` : `M${x} ${y - 6}V${y + 6}`);
            return (
              <g key={i} className="ap-dim">
                <path className="ap-ln ap-acc ap-dm" pathLength={1} d={`M${from(d.a).join(" ")}L${d.a.join(" ")}`} />
                <path className="ap-ln ap-acc ap-dm" pathLength={1} d={`M${from(d.b).join(" ")}L${d.b.join(" ")}`} />
                <path className="ap-ln ap-acc ap-de" d={end(d.a)} data-o={d.a.join(" ")} />
                <path className="ap-ln ap-acc ap-de" d={end(d.b)} data-o={d.b.join(" ")} />
                <text className="ap-val" x={d.at[0]} y={d.at[1]} textAnchor={d.anchor ?? "middle"} data-inches={d.inches}>
                  {feet(d.inches)}
                </text>
              </g>
            );
          })}
        </g>
        <g data-g="labels">
          {s.labels.map((l, i) => (
            <text key={i} className="ap-lbl" x={l.at[0]} y={l.at[1]} textAnchor={l.anchor ?? "start"}>
              {[...l.text].map((c, j) => (
                <tspan key={j}>{c}</tspan>
              ))}
            </text>
          ))}
        </g>
        <g data-g="special">
          {s.path && (
            <>
              <mask id={`ap-walk-${kind}`} maskUnits="userSpaceOnUse" x="-10" y="-10" width={VIEW_W + 20} height={VIEW_H + 20}>
                <path className="ap-mk ap-walk-mk" pathLength={1} d={s.path} />
              </mask>
              <path className="ap-walk" pathLength={1} d={s.path} mask={`url(#ap-walk-${kind})`} />
              <circle className="ap-lead" r="5" cx="0" cy="0" />
            </>
          )}
          {s.lights?.map((l, i) => (
            <g key={i} className="ap-light">
              <circle className="ap-throw" cx={l.at[0]} cy={l.at[1]} r={l.throw} />
              <circle className="ap-on" cx={l.at[0]} cy={l.at[1]} r={l.r * 0.55} />
            </g>
          ))}
        </g>
      </g>
      {/* Registration ticks: flash at a shape's corners as it completes. Not part of the shadow. */}
      <g className="ap-ticks">
        {groups.map(([name, shapes]) => (
          <g key={name} data-ticks-for={name}>
            <Ticks shapes={shapes} />
          </g>
        ))}
      </g>
    </svg>
  );
}
