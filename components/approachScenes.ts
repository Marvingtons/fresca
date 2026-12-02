/**
 * Geometry for the three (04) Approach drawings, traced from each step's photo
 * as it is cropped to the 3:2 stage (the `focus` in content/site.ts). Every
 * drawing is 600 x 400 user units, the stage's own shape, so a point here sits
 * over the same point of the photo.
 *
 * Mapping from photo pixels to these units, for retracing:
 *   Plan    two-story-living-room 1600x2143 at focus 50% 80%:  x = X * 0.375,  y = (Y - 861) * 0.375
 *   Design  lantern-pendant-kitchen-wide 1600x1200 at 50% 30%: x = X * 0.375,  y = (Y - 40) * 0.375
 *   Light   stenciled-ceiling-guest-bath 1200x1600 at 50% 0%:  x = X * 0.5,    y = Y * 0.5
 *
 * The outer walls are not listed: they are the stage's own edge, drawn by
 * components/ApproachDrawing.tsx at the photo's corner radius.
 *
 * Dimension values are illustrative, like the plan drawing's labels elsewhere
 * on the site (docs/RELEASE-1.0.md, v1.0.2).
 */

export const VIEW_W = 600;
export const VIEW_H = 400;

export type Point = [number, number];

/** One drawn line. `o` is where the pen starts (and the overshoot's origin). */
export type Shape = {
  d: string;
  o: Point;
  /** Corners that flash registration ticks when the shape completes. */
  ticks?: Point[];
  /** Drawn dashed: revealed through a mask instead of its own dash. */
  dashed?: boolean;
};

export type Dimension = {
  a: Point;
  b: Point;
  /** Inches; counts up from zero as the line extends. */
  inches: number;
  /** Where the measurement sits. */
  at: Point;
  anchor?: "start" | "middle" | "end";
  /** Room left clear at the centre of the line for the measurement. */
  gap?: number;
};

export type Label = { at: Point; text: string; anchor?: "start" | "middle" | "end" };

export type Fixture = { at: Point; r: number; throw: number };

export type Scene = {
  openings: Shape[];
  fixtures: Shape[];
  furniture: Shape[];
  dimensions: Dimension[];
  labels: Label[];
  /** Plan: the walking path. */
  path?: string;
  /** Light: the recessed fixtures, switched on in order. */
  lights?: Fixture[];
  /** Design: material swatches, cropped from the photo (fractions of it) and dropped at `at`. */
  swatches?: { name: string; from: Point; at: Point }[];
};

/** A rectangle drawn from its lower left corner, up and clockwise. */
function rect(x: number, y: number, w: number, h: number, extra = ""): Shape {
  return {
    d: `M${x} ${y + h}V${y}H${x + w}V${y + h}Z${extra}`,
    o: [x, y + h],
    ticks: [
      [x, y],
      [x + w, y],
      [x + w, y + h],
      [x, y + h],
    ],
  };
}

function line(d: string): Shape {
  const m = /^M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)/.exec(d);
  return { d, o: m ? [Number(m[1]), Number(m[2])] : [0, 0] };
}

/** A circle as a path, starting from its left-hand point. */
function circle(cx: number, cy: number, r: number): string {
  return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;
}

/** A recessed fixture: circle and cross. */
function can(cx: number, cy: number, r: number): Shape {
  const k = r * 0.7;
  return line(`${circle(cx, cy, r)}M${cx - k} ${cy - k}L${cx + k} ${cy + k}M${cx + k} ${cy - k}L${cx - k} ${cy + k}`);
}

/** Two-story living room, as a floor plan. The window wall is the top edge. */
const plan: Scene = {
  openings: [
    rect(16, 2, 76, 10, "M16 7H92"),
    rect(133, 2, 144, 10, "M133 7H277"),
    rect(350, 2, 60, 10, "M350 7H410"),
    // The way in, bottom left, where the floorboards show.
    line("M22 398V330A68 68 0 0 1 90 398"),
  ],
  fixtures: [],
  furniture: [
    // Linen sectional: the run under the painting, the return along the right and the near piece.
    { ...line("M330 170V88H592V392H380V314H536V170Z"), ticks: [[330, 88], [592, 88], [592, 392], [380, 392], [380, 314]] },
    line("M330 106H574V392"),
    // The two wood armchairs, backs to the windows.
    rect(30, 168, 106, 84, "M30 181H136"),
    rect(196, 142, 84, 70, "M196 153H280"),
    // Coffee table.
    rect(286, 204, 240, 96),
    // Rug.
    { ...rect(14, 150, 500, 236), dashed: true },
  ],
  dimensions: [
    { a: [286, 188], b: [526, 188], inches: 60, at: [406, 192.5], gap: 44 },
    { a: [283, 136], b: [327, 136], inches: 36, at: [305, 126] },
  ],
  labels: [
    { at: [133, 32], text: "WINDOW WALL" },
    { at: [24, 76], text: "LIVING ROOM · PLAN" },
    { at: [462, 146], text: "SECTIONAL", anchor: "middle" },
    { at: [200, 372], text: "RUG" },
  ],
  // From the way in, between the armchairs, to the windows.
  path: "M58 384C80 330 140 302 165 262S172 150 160 22",
};

/** Lantern pendant kitchen, as a front elevation. */
const design: Scene = {
  openings: [
    // The arched doorway beside the pantry.
    line("M152 229V70A28 28 0 0 1 208 70V229"),
  ],
  fixtures: [
    // Lantern pendant: chain, cage, candle ring and bulbs.
    line("M248 0V14"),
    { ...line("M196 116V32L248 14L303 32V116Z"), ticks: [[196, 32], [303, 32], [303, 116], [196, 116]] },
    line("M248 14V116M206 92H293"),
    line(`M228 92V64M262 92V62${circle(228, 57, 6)}${circle(262, 55, 6)}`),
    // Tall fridge panel.
    rect(247, 86, 92, 162, "M283 86V248"),
    // Range and oven door, then the hood and its tiled chimney.
    rect(403, 201, 107, 135, "M407 216H506"),
    rect(411, 229, 88, 67),
    rect(419, 79, 108, 60),
    rect(424, 17, 103, 62),
  ],
  furniture: [
    // Tall pantry, left, running up past the frame.
    { ...line("M150 0V226H2M75 0V226M2 120H150"), ticks: [[150, 226]] },
    rect(242, 26, 97, 58, "M291 26V84"),
    rect(362, 26, 58, 113),
    { ...line("M527 0V141H598"), ticks: [[527, 141]] },
    rect(341, 206, 62, 116, "M341 231H403"),
    rect(510, 210, 88, 128, "M510 240H598"),
    // Island: the stone top, then the black front and its three panels.
    { ...line("M2 302V290H416V302Z"), ticks: [[416, 290], [416, 302]] },
    line("M14 398V302M404 302V398"),
    rect(28, 320, 112, 66),
    rect(156, 320, 112, 66),
    rect(284, 320, 106, 66),
  ],
  dimensions: [
    { a: [2, 274], b: [416, 274], inches: 84, at: [209, 278.5], gap: 44 },
    { a: [588, 206], b: [588, 338], inches: 36, at: [580, 276], anchor: "end" },
  ],
  labels: [
    { at: [36, 186], text: "PANTRY" },
    { at: [160, 262], text: "ELEVATION A" },
    { at: [456, 320], text: "RANGE", anchor: "middle" },
    { at: [34, 352], text: "ISLAND" },
  ],
  swatches: [
    { name: "Stone", from: [0.16, 0.8], at: [84, 353] },
    { name: "Tile", from: [0.79, 0.12], at: [476, 48] },
    { name: "Paint", from: [0.33, 0.37], at: [75, 60] },
    { name: "Wood", from: [0.76, 0.88], at: [212, 353] },
  ],
};

/** Stencilled ceiling guest bath, as a reflected ceiling plan. */
const light: Scene = {
  openings: [],
  fixtures: [
    // Exhaust fan housing, with its light.
    rect(170, 18, 112, 56),
    can(240, 46, 10),
    can(251, 161, 10),
    can(376, 62, 10),
    // Wall sconce: bracket on the right-hand wall, arm and globe.
    line(`M480 90V130M480 110H466${circle(454, 110, 12)}`),
  ],
  furniture: [
    // Shower zone.
    { ...rect(92, 124, 312, 268), dashed: true },
    // Mirror and the framed print on the left wall.
    { ...line("M458 398V118H512V398"), ticks: [[458, 118], [512, 118]] },
    rect(24, 226, 50, 132),
  ],
  dimensions: [{ a: [92, 104], b: [404, 104], inches: 48, at: [248, 108.5], gap: 44 }],
  labels: [
    { at: [104, 146], text: "SHOWER" },
    { at: [490, 114], text: "SCONCE" },
    { at: [104, 380], text: "REFLECTED CEILING PLAN" },
  ],
  lights: [
    { at: [240, 46], r: 10, throw: 58 },
    { at: [251, 161], r: 10, throw: 58 },
    { at: [376, 62], r: 10, throw: 58 },
  ],
};

export const SCENES = { plan, elevation: design, ceiling: light };

/** 0 to 7′ 0″ style. */
export function feet(inches: number) {
  const n = Math.round(inches);
  return `${Math.floor(n / 12)}′ ${n % 12}″`;
}
