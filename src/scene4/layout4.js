// Scene four's measured geometry — every number read off the supplied
// reference (section 4 image.jpg, 1600x900), which is the source of truth.
// The card sprites and the environment plate are cut from that image by
// tools/extract_s4.py; this module records where each piece goes back.
//
// Coordinates are reference-frame pixels. fitCover() maps the frame onto the
// viewport the way the plate shader does (cover: fill, centre-anchored), so
// the DOM cards and the canvas can never drift apart.

export const FRAME = [1600, 900];

// screen: the lit glass inside each sprite (sprite px, clockwise from top left);
// a real video is projected onto it.
export const CARDS = [
  { id: 'p01_timeless', title: 'PY Bucket Biryani: New Spot',
    box: [185, 360, 175, 311], depth: 0.25, rim: '255, 255, 255',
    screen: [[4, 4], [171, 4], [171, 307], [4, 307]],
    tint: [0.2, 0.2, 0.2] },
  { id: 'p02_game', title: 'Car Wheel Alignment',
    box: [390, 175, 178, 316], depth: 0.45, rim: '255, 255, 255',
    screen: [[4, 4], [174, 4], [174, 312], [4, 312]],
    tint: [0.2, 0.2, 0.2] },
  { id: 'p03_build', title: 'Sheru Bhai at Sri Guru Electronics',
    box: [600, 75, 185, 329], depth: 0.65, rim: '255, 255, 255',
    screen: [[4, 4], [181, 4], [181, 325], [4, 325]],
    tint: [0.2, 0.2, 0.2] },
  { id: 'p04_driven', title: 'Ravi Departmental Store: Daily Needs',
    box: [815, 75, 185, 329], depth: 0.65, rim: '255, 255, 255',
    screen: [[4, 4], [181, 4], [181, 325], [4, 325]],
    tint: [0.2, 0.2, 0.2] },
  { id: 'p05_ideas', title: 'Anbu Traders & Anbu Paints',
    box: [1032, 175, 178, 316], depth: 0.45, rim: '255, 255, 255',
    screen: [[4, 4], [174, 4], [174, 312], [4, 312]],
    tint: [0.2, 0.2, 0.2] },
  { id: 'p06_sound', title: 'Pondy Boating for Kids',
    box: [1240, 360, 175, 311], depth: 0.25, rim: '255, 255, 255',
    screen: [[4, 4], [171, 4], [171, 307], [4, 307]],
    tint: [0.2, 0.2, 0.2] },
];

// the floor's lit ellipses (centre x, centre y, rx, ry) and the overhead ring,
// used by the live glints the canvas draws over the baked plate
export const FLOOR_OUT = [798, 735, 372, 80];
export const FLOOR_IN = [798, 741, 240, 57];
export const RING = [802, 34, 392, 148];

/** Cover-fit the reference frame onto a viewport. */
export function fitCover(w, h) {
  const s = Math.max(w / FRAME[0], h / FRAME[1]);
  return { s, ox: (w - FRAME[0] * s) / 2, oy: (h - FRAME[1] * s) / 2 };
}

/**
 * Fit the wall of screens inside the view: every screen clear of the header
 * (top, px) and of the sides, whatever the window's shape. The room behind it
 * keeps its own cover fit.
 */
export function fitWall(w, h, top) {
  const y0 = 75;                    // frame px: top edge of the highest screen
  const y1 = 671;                   // bottom edge of the lowest
  const room = h * 0.78 - top;
  const s = Math.min(w / FRAME[0], room / (y1 - y0));
  const slack = room - (y1 - y0) * s;
  return { s, ox: (w - FRAME[0] * s) / 2, oy: top + slack * 0.2 - y0 * s };
}

export const PORTRAIT = new Map([
  [0, { cx: 0.30, cy: 0.25, w: 0.25 }],
  [1, { cx: 0.70, cy: 0.25, w: 0.25 }],
  [2, { cx: 0.30, cy: 0.50, w: 0.25 }],
  [3, { cx: 0.70, cy: 0.50, w: 0.25 }],
  [4, { cx: 0.30, cy: 0.75, w: 0.25 }],
  [5, { cx: 0.70, cy: 0.75, w: 0.25 }],
]);

/** CSS matrix3d that maps a w x h box onto a quad (clockwise from top left). */
export function quadMatrix(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, sx = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2, dy2 = y3 - y2, sy = y0 - y1 + y2 - y3;
  const det = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / det;
  const k = (dx1 * sy - sx * dy1) / det;
  const m = [
    (x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w,
    (x3 - x0 + k * x3) / h, (y3 - y0 + k * y3) / h, 0, k / h,
    0, 0, 1, 0,
    x0, y0, 0, 1,
  ];
  return `matrix3d(${m.map((v) => +v.toFixed(8)).join(',')})`;
}
