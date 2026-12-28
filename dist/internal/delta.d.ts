/** The direction of a change. */
export type DeltaDirection = "up" | "down" | "flat";
/** The meaning of a change: `good`, `bad` or `flat` (no change). */
export type DeltaTone = "good" | "bad" | "flat";
/** The direction of the change `d`: its sign. */
export declare function deltaDirection(d: number): DeltaDirection;
/** The meaning of a direction. Up is good, unless `inverted` (costs, latency, error rate). */
export declare function deltaTone(dir: DeltaDirection, inverted: boolean): DeltaTone;
/**
 * Formats a change in `locale`. The default is up to one decimal. `sign` is the Intl `signDisplay`:
 * `exceptZero` gives "+12", `never` gives "12" for a mark that shows the direction.
 */
export declare function formatDelta(locale: string, d: number, opts?: Intl.NumberFormatOptions, sign?: Intl.NumberFormatOptions["signDisplay"]): string;
/** Returns true when `notation="compact"` shortens the number `n`: from 10,000 on, a smaller number shows in full. */
export declare function shortens(n: number, compact: boolean): boolean;
/**
 * Formats a figure in `locale`. `compact` shortens a number from 10,000 (12.9K); a smaller number
 * shows in full. `opts` replaces the default options.
 */
export declare function formatFigure(locale: string, n: number, compact: boolean, opts?: Intl.NumberFormatOptions): string;
//# sourceMappingURL=delta.d.ts.map