/** A way from a point, in parts of the picture. */
export interface ImagePointHandle {
    x: number;
    y: number;
}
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
type P = {
    x: number;
    y: number;
};
/** Five digits: less than a tenth of a pixel in a picture of 6000 px. */
export declare const round: (v: number) => number;
/** The place at `t` (0 to 1) on the line from `a` to `b`. */
export declare function curveAt(a: ImagePoint, b: ImagePoint, t: number): P;
/** Splits the line after the point `i` at `t`. The shape stays the same. */
export declare function splitAt(points: readonly ImagePoint[], i: number, t: number): ImagePoint[];
/** Gives a point handles that follow its neighbours: the curve goes through it without a corner. */
export declare function roundPoint(points: readonly ImagePoint[], i: number): ImagePoint;
/** Takes the handles away: a corner. */
export declare function cornerPoint({ in: _in, out: _out, smooth: _smooth, ...p }: ImagePoint): ImagePoint;
/**
 * The outline of an area as the data of an SVG path, for `<path d>`, for `new Path2D(d)` on a canvas or for a server. Give the size of the
 * picture in pixels to get a path in pixels. `closed` false leaves the last line out.
 */
export declare function imageAreaPath(points: readonly ImagePoint[], width?: number, height?: number, closed?: boolean): string;
/** The outline of an area as a list of points without curves, for a program that knows only straight lines. `steps` is the number of pieces of each curve. */
export declare function imageAreaOutline(points: readonly ImagePoint[], steps?: number): {
    x: number;
    y: number;
}[];
export {};
//# sourceMappingURL=area-path.d.ts.map