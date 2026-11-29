/**
 * Scales and ticks for the chart components. Pure functions, no DOM.
 */
/** A linear map from a domain to a range, with its inverse. */
export interface LinearScale {
    (v: number): number;
    domain: [number, number];
    range: [number, number];
    invert(px: number): number;
}
export declare function linearScale(domain: [number, number], range: [number, number]): LinearScale;
/** A "nice" step (1, 2, 2.5 or 5 × 10^n) close to span / count. */
export declare function niceStep(span: number, count: number): number;
export interface Ticks {
    /** Domain extended to whole steps, always including 0 when `zero`. */
    min: number;
    max: number;
    step: number;
    ticks: number[];
}
/**
 * Round tick values covering [min, max] with about `count` intervals. With `zero` (default) the
 * domain always includes 0, so bars grow from a real baseline.
 */
export declare function niceTicks(min: number, max: number, count?: number, zero?: boolean): Ticks;
/** A band scale: `n` equal bands across [r0, r1]; returns the start and width of band `i`. */
export declare function bandScale(n: number, range: [number, number]): {
    width: number;
    start: (i: number) => number;
    center: (i: number) => number;
};
export type TimeUnit = "second" | "minute" | "hour" | "day" | "week" | "month" | "year";
/**
 * Calendar-aligned ticks inside [min, max] (epoch ms), about `count` of them: whole hours, days,
 * Mondays, first of month, … Returns the tick times and the unit they step in (for formatting).
 */
export declare function timeTicks(min: number, max: number, count?: number): {
    ticks: number[];
    unit: TimeUnit;
};
/** Index of the value in a sorted array nearest to `v`. */
export declare function nearestIndex(sorted: readonly number[], v: number): number;
//# sourceMappingURL=scale.d.ts.map