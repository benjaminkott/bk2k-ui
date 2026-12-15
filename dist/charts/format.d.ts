/**
 * Number and date formatting for charts, on Intl in the element's locale.
 *
 * Axis rule (dataviz): ticks in full under 10,000 (0 / 1,000 / 2,000), compact on an axis that
 * reaches 10,000 (0 / 10K / 20K), one style per axis.
 */
import type { TimeUnit } from "./scale.js";
/** A cached Intl.NumberFormat for `locale` (English when the locale is invalid). Invalid options throw. */
export declare function numberFormat(locale: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat;
/** Formats a data value (tooltips, tables, direct labels) with the chart's Intl options. */
export declare function formatValue(locale: string, v: number | null | undefined, opts?: Intl.NumberFormatOptions): string;
/** Formats a share 0..1 in whole percent; a share above 0 below 1 % reads "<1%", not "0%". */
export declare function formatShare(locale: string, share: number): string;
/** Formats a share 0..1 as a percentage ("46 %" in German). */
export declare function formatPercent(locale: string, share: number, digits?: number): string;
/**
 * A formatter for one axis: full numbers under 10,000, compact when the axis reaches it. The ticks take the fraction
 * digits of their step, not the minimumFractionDigits of the app: the minimum would be above the maximum of the step,
 * and Intl throws then.
 */
export declare function axisFormatter(locale: string, ticks: readonly number[], opts?: Intl.NumberFormatOptions): (v: number) => string;
/**
 * A tick label formatter for a time axis stepping in `unit`. Months print the year on the first
 * tick and on January only ("Sep 2026", "Oct", …, "Jan 2027"), never an ambiguous "Sep 26".
 */
export declare function timeTickFormatter(locale: string, unit: TimeUnit): (t: number, index?: number) => string;
/** Full date (and time, when the data steps below a day) for tooltips and tables. */
export declare function formatTime(locale: string, t: number, opts?: Intl.DateTimeFormatOptions, withTime?: boolean): string;
//# sourceMappingURL=format.d.ts.map