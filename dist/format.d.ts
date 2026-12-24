/**
 * Locale-aware display helpers on Intl, free of DOM. Pass the locale a component renders in
 * (`this.i18n.locale`); without one they use `<html lang>`, else "en".
 *
 *   formatRelative(Date.now() - 180000, { locale: "de" }); // "vor 3 Minuten"
 *   formatDuration(8130000, { locale: "en" });            // "2 hr, 15 min"
 *   formatCompactNumber(12400, { locale: "en" });          // "12.4K"
 */
export type DateInput = Date | string | number;
/** A Date from a Date, ISO string or epoch milliseconds; `undefined` when it isn't a valid date. */
export declare function toDate(value: DateInput | null | undefined): Date | undefined;
export interface RelativeOptions {
    locale?: string;
    /** `auto` (default): "yesterday", "now"; `always`: "1 day ago", "in 0 seconds". */
    numeric?: "auto" | "always";
    style?: Intl.RelativeTimeFormatStyle;
    /** Reference time in ms (default: Date.now()). */
    now?: number;
}
/** The unit and rounded amount a time difference reads best in. */
export declare function relativeParts(diff: number): {
    value: number;
    unit: Intl.RelativeTimeFormatUnit;
};
/** "3 minutes ago", "in 2 days", "yesterday", "now" in the given locale. */
export declare function formatRelative(value: DateInput, options?: RelativeOptions): string;
export interface DurationOptions {
    locale?: string;
    /** `short` (default) "2 hr, 15 min", `long` "2 hours, 15 minutes", `narrow` "2h 15m", `digital` "2:15:00". */
    style?: "long" | "short" | "narrow" | "digital";
    /** How many units to show, largest first (default 2): "2 hr, 15 min" rather than "2 hr, 15 min, 30 sec". */
    units?: number;
}
/** A length of time in ms as "2 hr, 15 min" (Intl.DurationFormat where available, Intl units otherwise). */
export declare function formatDuration(ms: number, options?: DurationOptions): string;
/**
 * A number as the locale writes it: "12,400" (en), "12.400" (de). The other options are those of `Intl.NumberFormat`:
 * `{ style: "percent" }` writes 0.46 as "46%", `{ style: "currency", currency: "EUR" }` writes "€19.90", and
 * `{ style: "unit", unit: "kilometer" }` writes "12 km". Returns "" for NaN and an infinite number.
 */
export declare function formatNumber(n: number, options?: {
    locale?: string;
} & Intl.NumberFormatOptions): string;
export interface CompactOptions {
    locale?: string;
    /** `short` (default) "12K", `long` "12 thousand". */
    display?: "short" | "long";
    /** Default 1: "12.4K". */
    maximumFractionDigits?: number;
}
/** 12400 as "12.4K" ("12.400" stays "12.400" under 10,000 in German: Intl decides per locale). */
export declare function formatCompactNumber(n: number, options?: CompactOptions): string;
/**
 * A date (and time) as the locale writes it: "1 Nov 2026, 14:05" (en-GB), "01.11.2026, 14:05" (de).
 * `timeZone` takes an IANA zone ("Europe/Berlin", "America/New_York", "UTC") and writes the date in
 * that zone, not in the zone of the browser. `timeZoneName: "short"` adds the name of the zone ("CET"),
 * also with `dateStyle` and `timeStyle`, where `Intl.DateTimeFormat` throws.
 */
export declare function formatDateTime(value: DateInput, options?: {
    locale?: string;
} & Intl.DateTimeFormatOptions): string;
/**
 * A period as the locale writes it, without the parts that the two dates share: "Dec 16 – 18, 2026" (en),
 * "16.–18.12.2026" (de). The options are those of `Intl.DateTimeFormat`; the default is `dateStyle: "medium"`.
 * Two strings without a time (`2026-12-16`) are calendar days: they stay the same in every zone. Returns "" when one
 * of the dates is invalid.
 */
export declare function formatDateRange(start: DateInput, end: DateInput, options?: {
    locale?: string;
} & Intl.DateTimeFormatOptions): string;
/** A size in bytes as the locale writes it, in steps of 1000: "512 B", "1.5 MB" ("1,5 MB" in German). Units stop at terabyte. */
export declare function formatBytes(bytes: number, options?: {
    locale?: string;
}): string;
/**
 * A date and time as the value of an `<input type="datetime-local">`: "2026-11-12T09:30" (seconds only
 * when they are not zero). The function writes it in `timeZone` (an IANA zone, default: the zone of the
 * browser), without an offset, like the native input. Returns "" for an invalid date.
 */
export declare function toDateTimeLocal(value: DateInput, options?: {
    timeZone?: string;
}): string;
//# sourceMappingURL=format.d.ts.map