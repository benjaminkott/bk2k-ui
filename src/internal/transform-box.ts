/** The geometry of a box that the user moves, resizes and turns over a picture. All lengths are in pixels of the picture, `y` goes down. */

/** A box: its centre, its size without the rotation, and the rotation in degrees clockwise. */
export interface TransformBox {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
}

/** A place where an edge or a middle snaps, on one axis. */
export interface Guides {
  x: number[];
  y: number[];
}

/** The guides that a box reached. */
export interface Reached {
  x?: number;
  y?: number;
}

/** The smallest size that a drag gives a side. */
export const MIN_SIZE = 8;
const NOISE = 1e-6;

const turnBy = (x: number, y: number, degrees: number) => {
  const a = (degrees * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
  return { x: x * cos - y * sin, y: x * sin + y * cos };
};
const tidy = (n: number) => Number(n.toFixed(3)) || 0;

/** The rectangle around a turned box. */
export function outerBox({ x, y, width, height, rotation }: TransformBox) {
  const a = turnBy(width / 2, height / 2, rotation), b = turnBy(width / 2, -height / 2, rotation);
  const w = Math.max(Math.abs(a.x), Math.abs(b.x)), h = Math.max(Math.abs(a.y), Math.abs(b.y));
  return { left: tidy(x - w), right: tidy(x + w), top: tidy(y - h), bottom: tidy(y + h) };
}

/** Whether a point is in a turned box. */
export function inBox(box: TransformBox, x: number, y: number) {
  const p = turnBy(x - box.x, y - box.y, -box.rotation);
  return Math.abs(p.x) <= box.width / 2 && Math.abs(p.y) <= box.height / 2;
}

/** The edges and the middle of the picture, and of the other boxes. */
export function guidesOf(width: number, height: number, others: readonly TransformBox[]): Guides {
  const boxes = others.map((box) => ({ ...outerBox(box), x: box.x, y: box.y }));
  return { x: [width / 2, 0, width, ...boxes.flatMap((b) => [b.x, b.left, b.right])], y: [height / 2, 0, height, ...boxes.flatMap((b) => [b.y, b.top, b.bottom])] };
}

/** The nearest way from one of some places to a guide. */
function nearest(places: readonly number[], guides: readonly number[], reach: number) {
  let best: { by: number; at: number } | undefined;
  for (const at of guides) for (const place of places) {
    const by = at - place;
    if (Math.abs(by) <= reach && (!best || Math.abs(by) < Math.abs(best.by) - NOISE)) best = { by, at };
  }
  return best;
}

/** Moves a box. Without a guide, it moves by whole pixels. */
export function moveBox(box: TransformBox, dx: number, dy: number, guides?: Guides, reach = 0): { box: TransformBox; reached: Reached } {
  const outer = outerBox(box);
  const x = guides && nearest([box.x + dx, outer.left + dx, outer.right + dx], guides.x, reach), y = guides && nearest([box.y + dy, outer.top + dy, outer.bottom + dy], guides.y, reach);
  return { box: { ...box, x: tidy(box.x + (x ? dx + x.by : Math.round(dx))), y: tidy(box.y + (y ? dy + y.by : Math.round(dy))) }, reached: { x: x?.at, y: y?.at } };
}

/**
 * Drags one grip of a box. `hx` and `hy` name the grip: -1 is left or top, 1 right or bottom, 0 the middle. The opposite side stays. With `keep`, the box keeps its ratio.
 * Only a box without a rotation snaps: the edges of a turned one are not parallel to the guides.
 */
export function resizeBox(box: TransformBox, hx: number, hy: number, dx: number, dy: number, keep: boolean, guides?: Guides, reach = 0): { box: TransformBox; reached: Reached } {
  const by = turnBy(dx, dy, -box.rotation), reached: Reached = {};
  let width = box.width + hx * by.x, height = box.height + hy * by.y;
  const straight = Math.abs(box.rotation % 360) < NOISE;
  const edgeX = (w: number) => box.x + hx * (w - box.width / 2), edgeY = (h: number) => box.y + hy * (h - box.height / 2);
  const ratio = box.width / box.height;
  if (keep) {
    // At a corner, the way of the pointer along the diagonal counts.
    const scale = hx && hy ? 1 + ((width - box.width) * box.width + (height - box.height) * box.height) / (box.width ** 2 + box.height ** 2) : hx ? width / box.width : height / box.height;
    width = box.width * scale;
    height = box.height * scale;
  }
  const x = guides && straight && hx ? nearest([edgeX(width)], guides.x, reach) : undefined, y = guides && straight && hy ? nearest([edgeY(height)], guides.y, reach) : undefined;
  if (keep && (x || y)) {
    const lead = x && (!y || Math.abs(x.by) <= Math.abs(y.by)) ? "x" : "y";
    if (lead === "x") { width += hx * x!.by; height = width / ratio; reached.x = x!.at; } else { height += hy * y!.by; width = height * ratio; reached.y = y!.at; }
  } else {
    if (x) { width += hx * x.by; reached.x = x.at; }
    if (y) { height += hy * y.by; reached.y = y.at; }
  }
  const least = keep ? Math.max(1, MIN_SIZE / Math.min(width > 0 ? width : NOISE, height > 0 ? height : NOISE)) : 1;
  if (keep && least > 1) { height = ratio < 1 ? MIN_SIZE / ratio : MIN_SIZE; width = height * ratio; }
  width = Math.max(MIN_SIZE, reached.x === undefined && !(keep && reached.y !== undefined) ? Math.round(width) : width);
  height = Math.max(MIN_SIZE, reached.y === undefined && !keep ? Math.round(height) : height);
  if (keep) height = width / ratio;
  const shift = turnBy((hx * (width - box.width)) / 2, (hy * (height - box.height)) / 2, box.rotation);
  return { box: { ...box, width: tidy(width), height: tidy(height), x: tidy(box.x + shift.x), y: tidy(box.y + shift.y) }, reached };
}

/** Makes a box larger by a step along its own axes, as a grip does: the opposite side stays. With `keep`, the other length follows. */
export function growBox(box: TransformBox, hx: number, hy: number, dw: number, dh: number, keep: boolean): TransformBox {
  const ratio = box.width / box.height;
  if (keep) { if (dw) dh = dw / ratio; else dw = dh * ratio; }
  const width = Math.max(1, box.width + dw), height = Math.max(1, box.height + dh);
  const shift = turnBy((hx * (width - box.width)) / 2, (hy * (height - box.height)) / 2, box.rotation);
  return { ...box, width: tidy(width), height: tidy(height), x: tidy(box.x + shift.x), y: tidy(box.y + shift.y) };
}

/**
 * Two fingers on a box: it gets another size and rotation, and the spot of the box that was at `from` is at `to`. The box keeps its ratio.
 * `from` and `to` are the middle between the fingers. The width has whole pixels.
 */
export function pinchBox(box: TransformBox, from: { x: number; y: number }, to: { x: number; y: number }, scale: number, rotation: number): TransformBox {
  // A side that is already shorter than the smallest size does not get longer on its own.
  const least = Math.min(1, MIN_SIZE / Math.min(box.width, box.height)), wanted = Math.max(scale, least) * box.width;
  const width = scale === 1 ? box.width : scale > least ? Math.max(1, Math.round(wanted)) : wanted, by = width / box.width;
  const arm = turnBy((box.x - from.x) * by, (box.y - from.y) * by, rotation - box.rotation);
  return { width: tidy(width), height: tidy(box.height * by), rotation, x: tidy(to.x + arm.x), y: tidy(to.y + arm.y) };
}

/** An angle from -180 (not part of it) to 180. */
export const tidyAngle = (degrees: number) => {
  const a = ((degrees % 360) + 360) % 360;
  return tidy(a > 180 ? a - 360 : a);
};

/** Turns a box to an angle. It snaps to each eighth of a turn, or goes in steps. */
export function turnBox(box: TransformBox, degrees: number, step = 1, reach = 0): TransformBox {
  const eighth = Math.round(degrees / 45) * 45;
  return { ...box, rotation: tidyAngle(step === 1 && Math.abs(degrees - eighth) <= reach ? eighth : Math.round(degrees / step) * step) };
}
