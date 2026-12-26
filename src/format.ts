/**
 * Locale-aware display helpers on Intl, free of DOM. Pass the locale a component renders in
 * (`this.i18n.locale`); without one they use `<html lang>`, else "en".
 *
 *   formatRelative(Date.now() - 180000, { locale: "de" }); // "vor 3 Minuten"
 *   formatDuration(8130000, { locale: "en" });            // "2 hr, 15 min"
 *   formatCompactNumber(12400, { locale: "en" });          // "12.4K"
 */

import { DATE_ONLY, cached, dateFormat, numberFormat } from "./internal/intl.js";

export type DateInput = Date | string | number;

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30.44 * DAY;
const YEAR = 365.25 * DAY;

function defaultLocale() {
  return globalThis.document?.documentElement.lang || "en";
}

/** A Date from a Date, ISO string or epoch milliseconds; `undefined` when it isn't a valid date. */
export function toDate(value: DateInput | null | undefined): Date | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  const d = value instanceof Date ? value : new Date(typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

const rtf = (locale: string, numeric: "auto" | "always", style: Intl.RelativeTimeFormatStyle) =>
  cached(`rtf|${locale}|${numeric}|${style}`, () => new Intl.RelativeTimeFormat(locale, { numeric, style }));

export interface RelativeOptions {
  locale?: string;
  /** `auto` (default): "yesterday", "now"; `always`: "1 day ago", "in 0 seconds". */
  numeric?: "auto" | "always";
  style?: Intl.RelativeTimeFormatStyle;
  /** Reference time in ms (default: Date.now()). */
  now?: number;
}

/** The unit and rounded amount a time difference reads best in. */
export function relativeParts(diff: number): { value: number; unit: Intl.RelativeTimeFormatUnit } {
  const abs = Math.abs(diff);
  const pick = (ms: number, unit: Intl.RelativeTimeFormatUnit) => ({ value: Math.round(diff / ms) || 0, unit });
  if (abs < 45 * SECOND) return { value: Math.round(diff / SECOND) || 0, unit: "second" };
  if (abs < 45 * MINUTE) return pick(MINUTE, "minute");
  if (abs < 22 * HOUR) return pick(HOUR, "hour");
  if (abs < 6.5 * DAY) return pick(DAY, "day");
  if (abs < 26 * DAY) return pick(WEEK, "week");
  if (abs < 11 * MONTH) return pick(MONTH, "month");
  return pick(YEAR, "year");
}

/** "3 minutes ago", "in 2 days", "yesterday", "now" in the given locale. */
export function formatRelative(value: DateInput, options: RelativeOptions = {}): string {
  const d = toDate(value);
  if (!d) return "";
  const numeric = options.numeric ?? "auto";
  const diff = d.getTime() - (options.now ?? Date.now());
  let { value: n, unit } = relativeParts(diff);
  // Under 45 s reads as "now" (numeric auto) rather than a ticking second count.
  if (unit === "second" && numeric === "auto") n = 0;
  return rtf(options.locale ?? defaultLocale(), numeric, options.style ?? "long").format(n, unit);
}

export interface DurationOptions {
  locale?: string;
  /** `short` (default) "2 hr, 15 min", `long` "2 hours, 15 minutes", `narrow` "2h 15m", `digital` "2:15:00". */
  style?: "long" | "short" | "narrow" | "digital";
  /** How many units to show, largest first (default 2): "2 hr, 15 min" rather than "2 hr, 15 min, 30 sec". */
  units?: number;
}

type DurationUnit = "days" | "hours" | "minutes" | "seconds";
const DURATION_UNITS: [DurationUnit, number][] = [["days", DAY], ["hours", HOUR], ["minutes", MINUTE], ["seconds", SECOND]];

interface DurationFormatLike { format(d: Partial<Record<DurationUnit, number>>): string }
type DurationFormatCtor = new (locale: string, opts: Record<string, string>) => DurationFormatLike;

/** A length of time in ms as "2 hr, 15 min" (Intl.DurationFormat where available, Intl units otherwise). */
export function formatDuration(ms: number, options: DurationOptions = {}): string {
  if (!Number.isFinite(ms)) return "";
  const locale = options.locale ?? defaultLocale();
  const style = options.style ?? "short";
  let rest = Math.round(Math.abs(ms) / SECOND) * SECOND;
  const parts: Partial<Record<DurationUnit, number>> = {};
  if (style === "digital") {
    for (const [unit, size] of DURATION_UNITS.slice(1)) {
      parts[unit] = Math.floor(rest / size);
      rest -= parts[unit]! * size;
    }
  } else {
    // The largest unit present and the next ones up to `units`; the function leaves out zeros in between.
    const max = Math.max(1, options.units ?? 2);
    const first = DURATION_UNITS.findIndex(([, size]) => rest >= size);
    if (first < 0) parts.seconds = 0;
    else for (const [unit, size] of DURATION_UNITS.slice(first, first + max)) {
      const n = Math.floor(rest / size);
      rest -= n * size;
      if (n) parts[unit] = n;
    }
  }
  const DF = (Intl as unknown as { DurationFormat?: DurationFormatCtor }).DurationFormat;
  // DurationFormat leaves out zero units, so "0 seconds" goes through the unit formatter below.
  const zero = style !== "digital" && parts.seconds === 0 && Object.keys(parts).length === 1;
  if (DF && !zero) return cached(`df|${locale}|${style}`, () => new DF(locale, { style })).format(parts);
  if (style === "digital") {
    const two = (n = 0) => String(n).padStart(2, "0");
    return `${parts.hours ?? 0}:${two(parts.minutes)}:${two(parts.seconds)}`;
  }
  const unitDisplay = style === "long" ? "long" : style === "narrow" ? "narrow" : "short";
  return (Object.entries(parts) as [DurationUnit, number][])
    .map(([unit, n]) => numberFormat(locale, { style: "unit", unit: unit.slice(0, -1), unitDisplay }).format(n))
    .join(style === "narrow" ? " " : ", ");
}

export interface TimecodeOptions {
  /** Units of the time in one second (default 1: the time is in seconds). 30 for frames at 30 in a second. */
  rate?: number;
  /**
   * `clock`: minutes and seconds with decimals ("1:05.20"). `frames`: hours, minutes, seconds and frames ("0:01:05:12").
   * Default: `frames` with a `rate` above 1, else `clock`.
   */
  style?: "clock" | "frames";
  /** Decimals of the seconds in the style `clock` (default 2). */
  digits?: number;
  locale?: string;
}

/**
 * A moment of a video or a sound as a timecode. The time is a number in the unit of the app, with `rate` units in one second.
 * `clock` writes "1:05.20" ("1:05,20" in German), and the hours only from one hour on. `frames` writes "0:01:05:12", the same in each
 * language. With a rate that is not a whole number (29.97) it counts the frames without a gap ("non-drop"). Returns "" for
 * NaN and an infinite number.
 */
export function formatTimecode(time: number, options: TimecodeOptions = {}): string {
  const rate = options.rate && options.rate > 0 ? options.rate : 1;
  if (!Number.isFinite(time)) return "";
  const two = (n: number) => String(n).padStart(2, "0");
  const size = Math.abs(time);
  if ((options.style ?? (rate > 1 ? "frames" : "clock")) === "frames") {
    const base = Math.max(1, Math.round(rate));
    // The small addend removes float noise: 12 frames as 11.999999 are still frame 12.
    const all = Math.floor(size + 1e-6);
    const s = Math.floor(all / base);
    const frame = String(all % base).padStart(Math.max(2, String(base - 1).length), "0");
    return `${time < 0 && all ? "-" : ""}${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}:${frame}`;
  }
  const { locale = defaultLocale(), digits = 2 } = options;
  const scale = 10 ** digits;
  const all = Math.round((size / rate) * scale);
  const whole = Math.floor(all / scale);
  const h = Math.floor(whole / 3600), m = Math.floor(whole / 60) % 60;
  const write = (n: number, minimumIntegerDigits: number, fraction = 0) =>
    numberFormat(locale, { minimumIntegerDigits, minimumFractionDigits: fraction, maximumFractionDigits: fraction, useGrouping: false }).format(n);
  const seconds = write((all - Math.floor(whole / 60) * 60 * scale) / scale, 2, digits);
  return `${time < 0 && all ? "-" : ""}${h ? `${write(h, 1)}:${write(m, 2)}` : write(m, 1)}:${seconds}`;
}

/**
 * A number as the locale writes it: "12,400" (en), "12.400" (de). The other options are those of `Intl.NumberFormat`:
 * `{ style: "percent" }` writes 0.46 as "46%", `{ style: "currency", currency: "EUR" }` writes "€19.90", and
 * `{ style: "unit", unit: "kilometer" }` writes "12 km". Returns "" for NaN and an infinite number.
 */
export function formatNumber(n: number, options: { locale?: string } & Intl.NumberFormatOptions = {}): string {
  const { locale = defaultLocale(), ...fmt } = options;
  return Number.isFinite(n) ? numberFormat(locale, fmt).format(n) : "";
}

export interface CompactOptions {
  locale?: string;
  /** `short` (default) "12K", `long` "12 thousand". */
  display?: "short" | "long";
  /** Default 1: "12.4K". */
  maximumFractionDigits?: number;
}

/** 12400 as "12.4K" ("12.400" stays "12.400" under 10,000 in German: Intl decides per locale). */
export function formatCompactNumber(n: number, options: CompactOptions = {}): string {
  const locale = options.locale ?? defaultLocale();
  const display = options.display ?? "short";
  const digits = options.maximumFractionDigits ?? 1;
  return numberFormat(locale, { notation: "compact", compactDisplay: display, maximumFractionDigits: digits }).format(n);
}

/**
 * A date (and time) as the locale writes it: "1 Nov 2026, 14:05" (en-GB), "01.11.2026, 14:05" (de).
 * `timeZone` takes an IANA zone ("Europe/Berlin", "America/New_York", "UTC") and writes the date in
 * that zone, not in the zone of the browser. `timeZoneName: "short"` adds the name of the zone ("CET"),
 * also with `dateStyle` and `timeStyle`, where `Intl.DateTimeFormat` throws.
 */
export function formatDateTime(value: DateInput, options: { locale?: string } & Intl.DateTimeFormatOptions = {}): string {
  const d = toDate(value);
  if (!d) return "";
  const { locale = defaultLocale(), ...fmt } = options;
  if (fmt.timeZoneName && (fmt.dateStyle || fmt.timeStyle)) return formatStyledWithZone(d, locale, fmt);
  return dateFormat(locale, Object.keys(fmt).length ? fmt : { dateStyle: "medium", timeStyle: "short" }).format(d);
}

/**
 * The date and time in `dateStyle` and `timeStyle`, with the name of the zone. Languages put the name in different
 * places: after the time, before it (Chinese), in brackets. The time style "long" is the style "medium" with the name,
 * so it shows the place: the function puts the time of the wanted style into it.
 */
function formatStyledWithZone(d: Date, locale: string, options: Intl.DateTimeFormatOptions): string {
  const { dateStyle, timeStyle, timeZoneName, ...rest } = options;
  const name = dateFormat(locale, { ...rest, timeZoneName }).formatToParts(d).find((p) => p.type === "timeZoneName")?.value ?? "";
  if (!timeStyle) return `${dateFormat(locale, { ...rest, dateStyle }).format(d)} ${name}`;
  // "long" and "full" contain a name of their own.
  const style = timeStyle === "short" ? "short" : "medium";
  const time = dateFormat(locale, { ...rest, timeStyle: style }).format(d);
  const medium = dateFormat(locale, { ...rest, timeStyle: "medium" }).format(d);
  const long = dateFormat(locale, { ...rest, timeStyle: "long" }).formatToParts(d).map((p) => p.type === "timeZoneName" ? name : p.value).join("");
  // Some languages write "long" in words (Korean, Thai). There the name follows the time.
  const zoned = long.includes(medium) ? long.replace(medium, () => time) : `${time} ${name}`;
  return dateStyle ? dateFormat(locale, { ...rest, dateStyle, timeStyle: style }).format(d).replace(time, () => zoned) : zoned;
}

/**
 * A period as the locale writes it, without the parts that the two dates share: "Dec 16 – 18, 2026" (en),
 * "16.–18.12.2026" (de). The options are those of `Intl.DateTimeFormat`; the default is `dateStyle: "medium"`.
 * Two strings without a time (`2026-12-16`) are calendar days: they stay the same in every zone. Returns "" when one
 * of the dates is invalid.
 */
export function formatDateRange(start: DateInput, end: DateInput, options: { locale?: string } & Intl.DateTimeFormatOptions = {}): string {
  const a = toDate(start), b = toDate(end);
  if (!a || !b) return "";
  const { locale = defaultLocale(), ...fmt } = options;
  const days = [start, end].every((v) => typeof v === "string" && DATE_ONLY.test(v));
  const { timeZone, ...style } = fmt;
  return dateFormat(locale, {
    ...(Object.keys(style).length ? style : { dateStyle: "medium" }),
    timeZone: days ? "UTC" : timeZone,
  }).formatRange(a, b);
}

const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"] as const;

/** A size in bytes as the locale writes it, in steps of 1000: "512 B", "1.5 MB" ("1,5 MB" in German). Units stop at terabyte. */
export function formatBytes(bytes: number, options: { locale?: string } = {}): string {
  const locale = options.locale ?? defaultLocale();
  let n = Math.max(0, bytes);
  let u = 0;
  while (n >= 1000 && u < BYTE_UNITS.length - 1) {
    n /= 1000;
    u++;
  }
  const format = (unit: number) => numberFormat(locale, { style: "unit", unit: BYTE_UNITS[unit], unitDisplay: "short", maximumFractionDigits: unit ? 1 : 0 });
  if (u) return format(u).format(n);
  // Intl writes a plain byte as a word ("512 byte"). Take the symbol of the kilobyte without its "k": "512 B", "512 o".
  return format(1).formatToParts(n).map((p) => p.type === "unit" ? p.value.replace(/^k/i, "") : p.value).join("");
}

/**
 * A date and time as the value of an `<input type="datetime-local">`: "2026-11-12T09:30" (seconds only
 * when they are not zero). The function writes it in `timeZone` (an IANA zone, default: the zone of the
 * browser), without an offset, like the native input. Returns "" for an invalid date.
 */
export function toDateTimeLocal(value: DateInput, options: { timeZone?: string } = {}): string {
  const d = toDate(value);
  if (!d) return "";
  const parts = dateFormat("en-CA", { timeZone: options.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })
    .formatToParts(d);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  const time = `${get("hour")}:${get("minute")}`;
  return `${get("year")}-${get("month")}-${get("day")}T${get("second") === "00" ? time : `${time}:${get("second")}`}`;
}
