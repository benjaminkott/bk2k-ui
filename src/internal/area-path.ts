/** A way from a point, in parts of the picture. */
export interface ImagePointHandle { x: number; y: number }

/** A point on a picture: parts of its width and height, from 0 to 1. */
export interface ImagePoint {
  /** From the left. */
  x: number;
  /** From the top. */
  y: number;
  /** The handle of the curve that comes to the point, counted from the point. Unset: the line comes straight. */
  in?: ImagePointHandle;
  /** The handle of the curve that leaves the point, counted from the point. Unset: the line leaves straight. */
  out?: ImagePointHandle;
  /** Both handles stay on one line, so the curve has no corner at the point. */
  smooth?: boolean;
  /** The accessible name, for example "Top left" (default: its number). */
  label?: string;
}

type P = { x: number; y: number };
/** Five digits: less than a tenth of a pixel in a picture of 6000 px. */
export const round = (v: number) => Math.round(v * 100000) / 100000;
const mix = (a: P, b: P, t: number): P => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
const way = (from: P, to: P): P => ({ x: round(to.x - from.x), y: round(to.y - from.y) });

/** The four points of the curve between two points. */
const curve = (a: ImagePoint, b: ImagePoint): [P, P, P, P] => [a, { x: a.x + (a.out?.x ?? 0), y: a.y + (a.out?.y ?? 0) }, { x: b.x + (b.in?.x ?? 0), y: b.y + (b.in?.y ?? 0) }, b];

/** The place at `t` (0 to 1) on the line from `a` to `b`. */
export function curveAt(a: ImagePoint, b: ImagePoint, t: number): P {
  if (!a.out && !b.in) return mix(a, b, t);
  const [p, q, r, s] = curve(a, b), u = mix(p, q, t), v = mix(q, r, t), w = mix(r, s, t);
  return mix(mix(u, v, t), mix(v, w, t), t);
}

/** Splits the line after the point `i` at `t`. The shape stays the same. */
export function splitAt(points: readonly ImagePoint[], i: number, t: number): ImagePoint[] {
  const j = (i + 1) % points.length, a = points[i], b = points[j], next = [...points];
  let point: ImagePoint;
  if (!a.out && !b.in) {
    const m = mix(a, b, t);
    point = { x: round(m.x), y: round(m.y) };
  } else {
    const [p, q, r, s] = curve(a, b), u = mix(p, q, t), v = mix(q, r, t), w = mix(r, s, t), x = mix(u, v, t), y = mix(v, w, t), m = mix(x, y, t);
    next[i] = { ...a, out: way(a, u) };
    next[j] = { ...next[j], in: way(b, w) };
    point = { x: round(m.x), y: round(m.y), in: way(m, x), out: way(m, y), smooth: true };
  }
  next.splice(i + 1, 0, point);
  return next;
}

/** Gives a point handles that follow its neighbours: the curve goes through it without a corner. */
export function roundPoint(points: readonly ImagePoint[], i: number): ImagePoint {
  const n = points.length, p = points[i], a = points[(i + n - 1) % n], b = points[(i + 1) % n];
  const before = Math.hypot(p.x - a.x, p.y - a.y), after = Math.hypot(b.x - p.x, b.y - p.y), all = (before + after || 1) * 3;
  const handle = (k: number) => ({ x: round(((b.x - a.x) * k) / all), y: round(((b.y - a.y) * k) / all) });
  return { ...p, in: handle(-before), out: handle(after), smooth: true };
}

/** Takes the handles away: a corner. */
export function cornerPoint({ in: _in, out: _out, smooth: _smooth, ...p }: ImagePoint): ImagePoint {
  return p;
}

const text = (v: number) => String(Math.round(v * 1000) / 1000);

/**
 * The outline of an area as the data of an SVG path, for `<path d>`, for `new Path2D(d)` on a canvas or for a server. Give the size of the
 * picture in pixels to get a path in pixels. `closed` false leaves the last line out.
 */
export function imageAreaPath(points: readonly ImagePoint[], width = 1, height = 1, closed = true): string {
  if (!points.length) return "";
  const at = (p: P) => `${text(p.x * width)} ${text(p.y * height)}`, last = points.length - (closed ? 0 : 1);
  let d = `M${at(points[0])}`;
  for (let i = 0; i < last; i++) {
    const a = points[i], b = points[(i + 1) % points.length], [, q, r] = curve(a, b);
    d += a.out || b.in ? `C${at(q)} ${at(r)} ${at(b)}` : `L${at(b)}`;
  }
  return closed ? `${d}Z` : d;
}

/** The outline of an area as a list of points without curves, for a program that knows only straight lines. `steps` is the number of pieces of each curve. */
export function imageAreaOutline(points: readonly ImagePoint[], steps = 16): { x: number; y: number }[] {
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length];
    return Array.from({ length: a.out || b.in ? steps : 1 }, (_, k) => { const p = curveAt(a, b, k / steps); return { x: round(p.x), y: round(p.y) }; });
  });
}
