import type { CSSProperties } from "react";
import { approach } from "@/content/site";
import { lookup } from "@/lib/photos";
import {
  COMPARE,
  DIMS,
  LAMP_CIRCLE,
  LAMPS_CAPTION,
  LAMPS_PHOTO,
  LIGHTS,
  PIECES,
  QUOTE_Y,
  THIN,
  TILES,
  VIEW,
  WALL,
  bbox,
  inches,
  outer,
  px,
  py,
  sx,
  sy,
  type Piece,
} from "./approachPlan";
import Photo from "./Photo";

/**
 * The (04) Approach stages (layouts and motion in components/Approach.tsx,
 * app/globals.css and components/approachTimeline.ts).
 *
 * Every stage renders its finished state. With motion, app/globals.css hides
 * what a stage animates (`data-anim`) until the scroll or a timer plays it.
 */

const room = approach.oneRoom;
const VIEWBOX = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`;
const pct = (n: number) => `${n.toFixed(3)}%`;
/** Never shown wider than 1.5 times the file's own width (or taller than 1.5 times its height). */
const cap = (...srcs: string[]) => Math.floor(Math.min(...srcs.map((s) => lookup(s).entry.width)) * 1.5);

export type Phase = "concept" | "layout" | "furniture" | "lighting" | "room";

// ───────── 01 Concept

export function Tray({ anim }: { anim: boolean }) {
  return (
    <div className="tray" data-anim={anim ? "concept" : undefined}>
      {TILES.map((t, i) => {
        const m = room.materials[i];
        return (
          <div
            key={t.texture}
            className="tile"
            data-texture={t.texture}
            style={{ left: pct(sx(t.x)), top: pct(sy(t.y)), width: pct(sx(t.w)), height: pct(sy(t.h)) }}
          >
            {/* Unrolls from the bottom: the window rises, its face moves the other way. */}
            <div className="tile-win">
              <div className="tile-face">
                <div className="tile-in">
                  {m?.image && <Photo src={m.image.src} alt={m.image.alt} sizes="(min-width: 1024px) 24vw, 40vw" box={t.w / t.h} />}
                </div>
                <span className="tile-tab">{m?.name}</span>
              </div>
            </div>
          </div>
        );
      })}
      <figure className="quote" style={{ top: pct(sy(QUOTE_Y)) }}>
        <blockquote className="font-cormorant italic">
          <p>
            {room.brief.lines.map((line, i, all) => (
              <span key={line} className="q-line">
                <span>
                  {i === 0 && "“"}
                  {line}
                  {i === all.length - 1 && "”"}
                </span>
              </span>
            ))}
          </p>
        </blockquote>
        <figcaption className="q-label cap">{room.brief.label}</figcaption>
      </figure>
    </div>
  );
}

// ───────── 02 to 04: the plan

function PieceSvg({ p, className }: { p: Piece; className: string }) {
  const b = bbox(p);
  return (
    <svg className={`apl-pc ${className}`} viewBox={`${b.x} ${b.y} ${b.w} ${b.h}`} aria-hidden="true">
      {p.rects.map((r, i) => (
        <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.rx} />
      ))}
      {p.lines && <path d={p.lines} />}
    </svg>
  );
}

/** One shadow per outer rectangle of a piece (the pillows sit inside the bed's). */
function Shadows({ p, className }: { p: Piece; className: string }) {
  const b = bbox(p);
  return (
    <div className={className} aria-hidden="true">
      {outer(p).map((r, i) => (
        <i
          key={i}
          style={{
            left: pct(((r.x - b.x) / b.w) * 100),
            top: pct(((r.y - b.y) / b.h) * 100),
            width: pct((r.w / b.w) * 100),
            height: pct((r.h / b.h) * 100),
            borderRadius: `calc(${r.rx ?? 0} * var(--u))`,
          }}
        />
      ))}
    </div>
  );
}

/** Plan units, centred on a point, as a positioned box. */
const around = (cx: number, cy: number, r: number): CSSProperties => ({
  left: pct(px(cx - r)),
  top: pct(py(cy - r)),
  width: pct(((2 * r) / VIEW.w) * 100),
  height: pct(((2 * r) / VIEW.h) * 100),
});

/**
 * The plan, with the phases this stage shows. `anim` lists the phases it plays;
 * the rest are shown finished. `end` is its last phase, which decides the
 * finished state (ghosts gone once furniture is down, night once lit).
 */
export function Plan({ phases, anim }: { phases: Phase[]; anim: Phase[] }) {
  const has = (p: Phase) => phases.includes(p);
  const end = phases[phases.length - 1];
  const furniture = has("furniture");
  const lighting = has("lighting");
  const dims = [
    { key: "width", text: room.dimensions.width, ...DIMS.width },
    { key: "depth", text: room.dimensions.depth, ...DIMS.depth },
  ];
  const lampSrc = room.lampsOn.photo.src;
  const c = LAMP_CIRCLE;

  return (
    <div className="apl" data-anim={anim.join(" ") || undefined} data-end={end}>
      {lighting && <div className="apl-night" aria-hidden="true" />}
      <div className="apl-body" aria-hidden="true">
        {lighting &&
          LIGHTS.map((l, i) =>
            // Two fixed-size layers per pool: the light, then its brightness. Only their opacity changes.
            l.glows.flatMap(([cx, cy, r], j) =>
              ["apl-glow", "apl-glow apl-glow-hot"].map((name) => <div key={`${name}${j}`} className={name} data-light={i} style={around(cx, cy, r)} />),
            ),
          )}
        <svg className="apl-ink" viewBox={VIEWBOX}>
          <path className="apl-wall" pathLength={1} d={WALL} />
          <path className="apl-thin" pathLength={1} d={THIN} />
          <g className="apl-dims">
            {dims.map((d) => (
              <path key={d.key} className="apl-dim" pathLength={1} d={d.d} />
            ))}
          </g>
        </svg>
        {lighting && (
          <svg className="apl-bone" viewBox={VIEWBOX}>
            <path className="apl-wall" d={WALL} />
            <path className="apl-thin" d={THIN} />
          </svg>
        )}
        <div className="apl-dts">
          {dims.map((d) => (
            <span
              key={d.key}
              className="apl-dt"
              data-in={inches(d.text)}
              data-rotate={d.rotate || undefined}
              style={{ left: pct(px(d.at[0])), top: pct(py(d.at[1])) }}
            >
              {d.text}
            </span>
          ))}
        </div>
        {furniture &&
          PIECES.map((p) => {
            const b = bbox(p);
            return (
              <div
                key={p.key}
                className="apl-f"
                style={{ left: pct(px(b.x)), top: pct(py(b.y)), width: pct((b.w / VIEW.w) * 100), height: pct((b.h / VIEW.h) * 100) }}
              >
                <Shadows p={p} className="apl-deep" />
                <div className="apl-day">
                  <Shadows p={p} className="apl-shallow" />
                  <PieceSvg p={p} className="apl-pc-ink" />
                </div>
                <PieceSvg p={p} className="apl-pc-gold" />
                {lighting && <PieceSvg p={p} className="apl-pc-bone" />}
              </div>
            );
          })}
        {/* Over the pieces: each dashed outline closes to a solid line as its piece lands in it. */}
        <svg className="apl-ghosts" viewBox={VIEWBOX}>
          {PIECES.map((p) => (
            <g key={p.key} className="apl-ghost">
              {outer(p).map((r, i) => (
                <rect key={i} x={r.x} y={r.y} width={r.w} height={r.h} rx={r.rx} />
              ))}
            </g>
          ))}
        </svg>
        {furniture && (
          <div className="apl-mks">
            {PIECES.map((p, i) => (
              <span key={p.key} className="apl-mk font-cormorant italic" style={{ left: pct(px(p.marker[0])), top: pct(py(p.marker[1])) }}>
                {i + 1}
              </span>
            ))}
          </div>
        )}
        {lighting && (
          <div className="apl-lamps">
            {LIGHTS.map((l, i) => l.lamps.map(([cx, cy, r], j) => <i key={`${l.key}${j}`} className="apl-lamp" data-light={i} style={around(cx, cy, r)} />))}
          </div>
        )}
        {has("layout") && anim.includes("layout") && (
          <div className="apl-cross">
            <i className="apl-cx" />
            <i className="apl-cy" />
            <i className="apl-pen" />
          </div>
        )}
      </div>
      {lighting && (
        <figure
          className="apl-photo"
          style={{
            left: pct(sx(LAMPS_PHOTO.x)),
            top: pct(sy(LAMPS_PHOTO.y)),
            width: pct(sx(LAMPS_PHOTO.w)),
            aspectRatio: `${LAMPS_PHOTO.w} / ${LAMPS_PHOTO.h}`,
            maxWidth: cap(lampSrc),
          }}
        >
          {/* Opens as a circle from the left bedside lamp: the circle scales up, the photo inside
              is counter-scaled about the same point so it stays still. */}
          <div
            className="apl-photo-circ"
            style={{
              left: pct(((c.ox - c.r) / c.w) * 100),
              top: pct(((c.oy - c.r) / c.h) * 100),
              width: pct(((2 * c.r) / c.w) * 100),
              height: pct(((2 * c.r) / c.h) * 100),
            }}
          >
            <div
              className="apl-photo-counter"
              style={{
                left: pct(((c.r - c.ox) / (2 * c.r)) * 100),
                top: pct(((c.r - c.oy) / (2 * c.r)) * 100),
                width: pct((c.w / (2 * c.r)) * 100),
                height: pct((c.h / (2 * c.r)) * 100),
                transformOrigin: `${pct((c.ox / c.w) * 100)} ${pct((c.oy / c.h) * 100)}`,
              }}
            >
              <div className="apl-photo-box">
                <div className="apl-photo-in">
                  <Photo src={lampSrc} alt={room.lampsOn.photo.alt} sizes="(min-width: 1024px) 44vw, calc(100vw - 48px)" box={LAMPS_PHOTO.w / LAMPS_PHOTO.h} />
                </div>
              </div>
            </div>
          </div>
          <figcaption className="apl-cap cap" style={{ top: pct(((LAMPS_CAPTION.y - LAMPS_PHOTO.y) / LAMPS_PHOTO.h) * 100) }}>
            {room.lampsOn.caption}
          </figcaption>
        </figure>
      )}
    </div>
  );
}

// ───────── 05 The room

/**
 * Before underneath, after wiping across from the left. Without motion (and
 * without JavaScript): the after photo, with the before smaller beside it.
 * components/approachTimeline.ts makes the box a slider.
 */
export function Compare({ anim, shared = false }: { anim: boolean; shared?: boolean }) {
  const w = (COMPARE.h * 3) / 4;
  const style = shared
    ? ({
        "--cap": `${cap(room.before.src, room.after.src)}px`,
        "--cw": pct(sx(w)),
        "--cx": pct(sx(COMPARE.cx)),
        top: pct(sy(COMPARE.y)),
      } as CSSProperties)
    : ({ "--cap": `${cap(room.before.src, room.after.src)}px` } as CSSProperties);
  return (
    <figure className="cmp" data-anim={anim ? "room" : undefined} data-shared={shared || undefined} data-label={room.compareLabel} style={style}>
      <div className="cmp-box">
        {/* Stacked: rises from the bottom, the window up and its contents down by the same amount.
            Pinned: the window opens from the lamps photo's box (approachTimeline.ts, room). */}
        <div className="cmp-rise">
          <div className="cmp-rise-in">
            <div className="cmp-side cmp-before">
              <div className="cmp-img">
                <Photo src={room.before.src} alt={room.before.alt} sizes="(min-width: 1024px) 32vw, calc(50vw - 24px)" box={3 / 4} />
              </div>
              <span className="cmp-tag">Before</span>
            </div>
            {/* The wipe: the after window slides in from the left, its contents the other way. */}
            <div className="cmp-side cmp-after">
              <div className="cmp-after-in">
                <div className="cmp-img">
                  <Photo src={room.after.src} alt={room.after.alt} sizes="(min-width: 1024px) 32vw, calc(100vw - 48px)" box={3 / 4} />
                </div>
                <span className="cmp-tag">After</span>
              </div>
            </div>
            <div className="cmp-bar" aria-hidden="true">
              <i />
            </div>
          </div>
        </div>
      </div>
      <figcaption className="cmp-cap cap">{room.caption}</figcaption>
    </figure>
  );
}
