/**
 * Number and date formatting for charts, on Intl in the element's locale.
 *
 * Axis rule (dataviz): ticks in full under 10,000 (0 / 1,000 / 2,000), compact on an axis that
 * reaches 10,000 (0 / 10K / 20K), one style per axis.
 */
import type { TimeUnit } from "./scale.js";

const cache = new Map<string, Intl.NumberFormat | Intl.DateTimeFormat>();
/** A cached Intl.NumberFormat for `locale` (English when the locale is invalid). Invalid options throw. */
export function numberFormat(locale: string, opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = `n|${locale}|${JSON.stringify(opts)}`;
  let f = cache.get(key) as Intl.NumberFormat | undefined;
  if (!f) {
    try { f = new Intl.NumberFormat(locale, opts); } catch { f = new Intl.NumberFormat("en", opts); }
    cache.set(key, f);
  }
  return f;
}
function dtf(locale: string, opts: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `d|${locale}|${JSON.stringify(opts)}`;
  let f = cache.get(key) as Intl.DateTimeFormat | undefined;
  if (!f) {
    try { f = new Intl.DateTimeFormat(locale, opts); } catch { f = new Intl.DateTimeFormat("en", opts); }
    cache.set(key, f);
  }
  return f;
}

/** Formats a data value (tooltips, tables, direct labels) with the chart's Intl options. */
export function formatValue(locale: string, v: number | null | undefined, opts: Intl.NumberFormatOptions = {}): string {
  if (v === null || v === undefined || !Number.isFinite(v)) return "–";
  // An app's minimumFractionDigits above 2 raises the default maximum with it: Intl throws when the minimum is larger.
  return numberFormat(locale, { maximumFractionDigits: Math.max(2, opts.minimumFractionDigits ?? 0), ...opts }).format(v);
}

/** Formats a share 0..1 in whole percent; a share above 0 below 1 % reads "<1%", not "0%". */
export function formatShare(locale: string, share: number): string {
  return share > 0 && share < 0.01 ? `<${formatPercent(locale, 0.01)}` : formatPercent(locale, share);
}

/** Formats a share 0..1 as a percentage ("46 %" in German). */
export function formatPercent(locale: string, share: number, digits = 0): string {
  return numberFormat(locale, { style: "percent", maximumFractionDigits: digits }).format(Number.isFinite(share) ? share : 0);
}

/**
 * A formatter for one axis: full numbers under 10,000, compact when the axis reaches it. The ticks take the fraction
 * digits of their step, not the minimumFractionDigits of the app: the minimum would be above the maximum of the step,
 * and Intl throws then.
 */
export function axisFormatter(locale: string, ticks: readonly number[], opts: Intl.NumberFormatOptions = {}) {
  const reach = Math.max(...ticks.map(Math.abs), 0);
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1;
  if (opts.style === "percent") {
    const digits = Math.max(0, -Math.floor(Math.log10(step * 100 || 1)));
    const f = numberFormat(locale, { ...opts, minimumFractionDigits: 0, maximumFractionDigits: digits });
    return (v: number) => f.format(v);
  }
  if (reach >= 10_000) {
    const f = numberFormat(locale, { ...opts, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
    return (v: number) => f.format(v);
  }
  const digits = step >= 1 ? 0 : Math.min(6, Math.ceil(-Math.log10(step) - 1e-9));
  const f = numberFormat(locale, { ...opts, minimumFractionDigits: 0, maximumFractionDigits: Math.max(digits, opts.maximumFractionDigits ?? 0) });
  return (v: number) => f.format(v);
}

/**
 * A tick label formatter for a time axis stepping in `unit`. Months print the year on the first
 * tick and on January only ("Sep 2026", "Oct", …, "Jan 2027"), never an ambiguous "Sep 26".
 */
export function timeTickFormatter(locale: string, unit: TimeUnit) {
  if (unit === "month") {
    const short = dtf(locale, { month: "short" }), long = dtf(locale, { month: "short", year: "numeric" });
    return (t: number, index = 1) => (index === 0 || new Date(t).getMonth() === 0 ? long : short).format(t);
  }
  const opts: Intl.DateTimeFormatOptions =
    unit === "second" ? { hour: "2-digit", minute: "2-digit", second: "2-digit" }
    : unit === "minute" || unit === "hour" ? { hour: "2-digit", minute: "2-digit" }
    : unit === "day" || unit === "week" ? { day: "numeric", month: "short" }
    : { year: "numeric" };
  const f = dtf(locale, opts);
  return (t: number, _index = 1) => f.format(t);
}

/** Full date (and time, when the data steps below a day) for tooltips and tables. */
export function formatTime(locale: string, t: number, opts?: Intl.DateTimeFormatOptions, withTime = false): string {
  if (!Number.isFinite(t)) return "–";
  return dtf(locale, opts ?? (withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" })).format(t);
}
