/**
 * (04) Approach geometry, taken as it is from the approved mock
 * (docs/reference/fresca-one-room-case-study-mock-v2.html). Do not redraw:
 * Karen's room plan, in the mock's own units.
 *
 * The plan's viewBox is VIEW; the stage is 800 by 650 (STAGE), and the plan
 * fills it. Tiles, the lamps photo and the comparison are placed in stage
 * units, converted to percentages where they are drawn.
 */

export const VIEW = { x: -75, y: -60, w: 680, h: 553 } as const;
export const STAGE = { w: 800, h: 650 } as const;

/** The walls (5 units), drawn as one stroke with the pen riding its end. */
export const WALL = "M0 385V426H30M265 426H530V385M530 268V0H0V60";
/** Window, closet doors, door swing (1 unit). */
export const THIN = "M-3 60V385M3 60V385M30 422H265M30 430H265M530 385H425A105 105 0 0 1 530 280";

/** Dimension lines and where their values sit. */
export const DIMS = {
  width: { d: "M0 -26H530M0 -33V-19M530 -33V-19", at: [265, -37] as const, rotate: false },
  depth: { d: "M-32 0V426M-39 0H-25M-39 426H-25", at: [-44, 213] as const, rotate: true },
};

export type Rect = { x: number; y: number; w: number; h: number; rx?: number };
export type Piece = { key: string; rects: Rect[]; lines?: string; marker: readonly [number, number] };

/** The six pieces in the order they are set down (content/site.ts approach.oneRoom.furniture). */
export const PIECES: Piece[] = [
  {
    key: "bed",
    rects: [
      { x: 158, y: 22, w: 218, h: 288, rx: 12 },
      { x: 172, y: 40, w: 90, h: 62, rx: 8 },
      { x: 272, y: 40, w: 90, h: 62, rx: 8 },
    ],
    lines: "M158 168H376M158 190H376",
    marker: [267, 236],
  },
  {
    key: "ns",
    rects: [
      { x: 71, y: 22, w: 76, h: 50 },
      { x: 388, y: 22, w: 76, h: 50 },
    ],
    marker: [109, 47],
  },
  { key: "desk", rects: [{ x: 14, y: 128, w: 58, h: 155 }], marker: [43, 170] },
  { key: "stool", rects: [{ x: 86, y: 184, w: 30, h: 42, rx: 4 }], marker: [101, 205] },
  {
    key: "rack",
    rects: [{ x: 14, y: 308, w: 58, h: 74 }],
    lines: "M14 322H72M14 337H72M14 352H72M14 367H72M33 308V382M53 308V382",
    marker: [43, 345],
  },
  { key: "dresser", rects: [{ x: 276, y: 372, w: 122, h: 36 }], marker: [337, 390] },
];

/**
 * A piece's outer rectangles (the pillows sit inside the bed's). Also its dashed
 * ghost in step 02: the same shape, so the ghost's line becomes the piece's.
 */
export const outer = (p: Piece) =>
  p.rects.filter((r) => !p.rects.some((o) => o !== r && o.x <= r.x && o.y <= r.y && o.x + o.w >= r.x + r.w && o.y + o.h >= r.y + r.h));

/** The bounding box of a piece's outer rectangles. */
export function bbox(p: Piece) {
  const x = Math.min(...p.rects.map((r) => r.x));
  const y = Math.min(...p.rects.map((r) => r.y));
  const w = Math.max(...p.rects.map((r) => r.x + r.w)) - x;
  const h = Math.max(...p.rects.map((r) => r.y + r.h)) - y;
  return { x, y, w, h };
}

/** Fixtures A, B, C (content/site.ts approach.oneRoom.fixtures): glows [cx, cy, r] and bright points. */
export const LIGHTS = [
  { key: "ceil", glows: [[267, 205, 250]], lamps: [[267, 205, 9]] },
  {
    key: "bedl",
    glows: [
      [109, 47, 105],
      [425, 47, 105],
    ],
    lamps: [
      [109, 47, 6],
      [425, 47, 6],
    ],
  },
  { key: "deskl", glows: [[43, 262, 115]], lamps: [[43, 262, 6]] },
] as const;

/** 01 Concept: the tray, in stage units, in the order of approach.oneRoom.materials. */
export const TILES = [
  { texture: "linen", x: 0, y: 14, w: 250, h: 410 },
  { texture: "sage", x: 270, y: 14, w: 170, h: 200 },
  { texture: "woven", x: 460, y: 14, w: 340, h: 200 },
  { texture: "cane", x: 270, y: 234, w: 250, h: 190 },
  { texture: "carpet", x: 540, y: 234, w: 150, h: 190 },
  { texture: "iron", x: 710, y: 234, w: 90, h: 190 },
] as const;
/** The brief's top edge, under the tray. */
export const QUOTE_Y = 474;

/**
 * 04 Lighting: the photo's box and caption, in stage units. The photo and its
 * caption (14 below it) are centred as one group in the dark panel.
 */
export const LAMPS_PHOTO = { x: 90, y: 151, w: 620, h: 320 } as const;
export const LAMPS_CAPTION = { x: 90, y: 151 + 320 + 14 } as const;
/** The left bedside lamp (LIGHTS[1]), where the photo opens from. */
export const LAMP_ORIGIN = [109, 47] as const;

/**
 * The circle the lamps photo opens in: centred on the left bedside lamp, big
 * enough to cover the photo's farthest corner, in the photo box's own pixels
 * (stage units). It scales from CIRCLE_FROM to 1; the photo inside is
 * counter-scaled so it stays still.
 */
export const LAMP_CIRCLE = (() => {
  const ox = (LAMP_ORIGIN[0] - VIEW.x) * (STAGE.w / VIEW.w) - LAMPS_PHOTO.x;
  const oy = (LAMP_ORIGIN[1] - VIEW.y) * (STAGE.h / VIEW.h) - LAMPS_PHOTO.y;
  const { w, h } = LAMPS_PHOTO;
  const r = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(([x, y]) => Math.hypot(x - ox, y - oy))) * 1.02;
  return { ox, oy, r, w, h };
})();
export const CIRCLE_FROM = 0.02;

/**
 * 05 The room: the comparison, in stage units. The mock's 490 by 652 box,
 * shortened to leave room for the caption under it, on the same centre line.
 */
export const COMPARE = { cx: 425, y: 0, h: 610 } as const;

/** Plan units to percentages of the stage. */
export const px = (x: number) => ((x - VIEW.x) / VIEW.w) * 100;
export const py = (y: number) => ((y - VIEW.y) / VIEW.h) * 100;
/** Stage units to percentages. */
export const sx = (x: number) => (x / STAGE.w) * 100;
export const sy = (y: number) => (y / STAGE.h) * 100;

/** "12 FT 7 IN" to inches. */
export function inches(text: string) {
  const m = /(\d+)\s*FT\s*(\d+)?\s*(?:IN)?/i.exec(text);
  return m ? Number(m[1]) * 12 + Number(m[2] ?? 0) : 0;
}
/** Inches to "12 FT 7 IN". */
export function feet(n: number) {
  const r = Math.round(n);
  return `${Math.floor(r / 12)} FT ${r % 12} IN`;
}
