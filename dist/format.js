/**
 * Locale-aware display helpers on Intl, free of DOM. Pass the locale a component renders in
 * (`this.i18n.locale`); without one they use `<html lang>`, else "en".
 *
 *   formatRelative(Date.now() - 180_000, { locale: "de" }); // "vor 3 Minuten"
 *   formatDuration(8_130_000, { locale: "en" });            // "2 hr, 15 min"
 *   formatCompactNumber(12_400, { locale: "en" });          // "12.4K"
 */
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
export function toDate(value) {
    if (value === null || value === undefined || value === "")
        return undefined;
    const d = value instanceof Date ? value : new Date(typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value);
    return Number.isNaN(d.getTime()) ? undefined : d;
}
// Intl formatters are costly to create, so the module reuses them across every instance.
const cache = new Map();
function cached(key, make) {
    let f = cache.get(key);
    if (!f)
        cache.set(key, (f = make()));
    return f;
}
const rtf = (locale, numeric, style) => cached(`rtf|${locale}|${numeric}|${style}`, () => new Intl.RelativeTimeFormat(locale, { numeric, style }));
/** The unit and rounded amount a time difference reads best in. */
export function relativeParts(diff) {
    const abs = Math.abs(diff);
    const pick = (ms, unit) => ({ value: Math.round(diff / ms) || 0, unit });
    if (abs < 45 * SECOND)
        return { value: Math.round(diff / SECOND) || 0, unit: "second" };
    if (abs < 45 * MINUTE)
        return pick(MINUTE, "minute");
    if (abs < 22 * HOUR)
        return pick(HOUR, "hour");
    if (abs < 6.5 * DAY)
        return pick(DAY, "day");
    if (abs < 26 * DAY)
        return pick(WEEK, "week");
    if (abs < 11 * MONTH)
        return pick(MONTH, "month");
    return pick(YEAR, "year");
}
/** "3 minutes ago", "in 2 days", "yesterday", "now" in the given locale. */
export function formatRelative(value, options = {}) {
    const d = toDate(value);
    if (!d)
        return "";
    const numeric = options.numeric ?? "auto";
    const diff = d.getTime() - (options.now ?? Date.now());
    let { value: n, unit } = relativeParts(diff);
    // Under 45 s reads as "now" (numeric auto) rather than a ticking second count.
    if (unit === "second" && numeric === "auto")
        n = 0;
    return rtf(options.locale ?? defaultLocale(), numeric, options.style ?? "long").format(n, unit);
}
const DURATION_UNITS = [["days", DAY], ["hours", HOUR], ["minutes", MINUTE], ["seconds", SECOND]];
/** A length of time in ms as "2 hr, 15 min" (Intl.DurationFormat where available, Intl units otherwise). */
export function formatDuration(ms, options = {}) {
    if (!Number.isFinite(ms))
        return "";
    const locale = options.locale ?? defaultLocale();
    const style = options.style ?? "short";
    let rest = Math.round(Math.abs(ms) / SECOND) * SECOND;
    const parts = {};
    if (style === "digital") {
        for (const [unit, size] of DURATION_UNITS.slice(1)) {
            parts[unit] = Math.floor(rest / size);
            rest -= parts[unit] * size;
        }
    }
    else {
        // The largest unit present and the next ones up to `units`; the function leaves out zeros in between.
        const max = Math.max(1, options.units ?? 2);
        const first = DURATION_UNITS.findIndex(([, size]) => rest >= size);
        if (first < 0)
            parts.seconds = 0;
        else
            for (const [unit, size] of DURATION_UNITS.slice(first, first + max)) {
                const n = Math.floor(rest / size);
                rest -= n * size;
                if (n)
                    parts[unit] = n;
            }
    }
    const DF = Intl.DurationFormat;
    // DurationFormat leaves out zero units, so "0 seconds" goes through the unit formatter below.
    const zero = style !== "digital" && parts.seconds === 0 && Object.keys(parts).length === 1;
    if (DF && !zero)
        return cached(`df|${locale}|${style}`, () => new DF(locale, { style })).format(parts);
    if (style === "digital") {
        const two = (n = 0) => String(n).padStart(2, "0");
        return `${parts.hours ?? 0}:${two(parts.minutes)}:${two(parts.seconds)}`;
    }
    const unitDisplay = style === "long" ? "long" : style === "narrow" ? "narrow" : "short";
    return Object.entries(parts)
        .map(([unit, n]) => cached(`nf|${locale}|${unit}|${unitDisplay}`, () => new Intl.NumberFormat(locale, { style: "unit", unit: unit.slice(0, -1), unitDisplay })).format(n))
        .join(style === "narrow" ? " " : ", ");
}
/** 12_400 as "12.4K" ("12.400" stays "12.400" under 10,000 in German: Intl decides per locale). */
export function formatCompactNumber(n, options = {}) {
    const locale = options.locale ?? defaultLocale();
    const display = options.display ?? "short";
    const digits = options.maximumFractionDigits ?? 1;
    return cached(`cn|${locale}|${display}|${digits}`, () => new Intl.NumberFormat(locale, { notation: "compact", compactDisplay: display, maximumFractionDigits: digits })).format(n);
}
/**
 * A date (and time) as the locale writes it: "1 Nov 2026, 14:05" (en-GB), "01.11.2026, 14:05" (de).
 * `timeZone` takes an IANA zone ("Europe/Berlin", "America/New_York", "UTC") and writes the date in
 * that zone, not in the zone of the browser; add `timeZoneName: "short"` to print its name ("CET").
 */
export function formatDateTime(value, options = {}) {
    const d = toDate(value);
    if (!d)
        return "";
    const { locale, ...fmt } = options;
    const opts = Object.keys(fmt).length ? fmt : { dateStyle: "medium", timeStyle: "short" };
    return cached(`dtf|${locale ?? defaultLocale()}|${JSON.stringify(opts)}`, () => new Intl.DateTimeFormat(locale ?? defaultLocale(), opts)).format(d);
}
const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"];
/** A size in bytes as the locale writes it, in steps of 1000: "512 B", "1.5 MB" ("1,5 MB" in German). Units stop at gigabyte. */
export function formatBytes(bytes, options = {}) {
    const locale = options.locale ?? defaultLocale();
    let n = Math.max(0, bytes);
    let u = 0;
    while (n >= 1000 && u < BYTE_UNITS.length - 1) {
        n /= 1000;
        u++;
    }
    const format = (unit) => cached(`nf-b|${locale}|${unit}`, () => new Intl.NumberFormat(locale, { style: "unit", unit: BYTE_UNITS[unit], unitDisplay: "short", maximumFractionDigits: unit ? 1 : 0 }));
    if (u)
        return format(u).format(n);
    // Intl writes a plain byte as a word ("512 byte"). Take the symbol of the kilobyte without its "k": "512 B", "512 o".
    return format(1).formatToParts(n).map((p) => p.type === "unit" ? p.value.replace(/^k/i, "") : p.value).join("");
}
/**
 * A date and time as the value of an `<input type="datetime-local">`: "2026-11-12T09:30" (seconds only
 * when they are not zero). The function writes it in `timeZone` (an IANA zone, default: the zone of the
 * browser), without an offset, like the native input. Returns "" for an invalid date.
 */
export function toDateTimeLocal(value, options = {}) {
    const d = toDate(value);
    if (!d)
        return "";
    const parts = cached(`dtl|${options.timeZone ?? ""}`, () => new Intl.DateTimeFormat("en-CA", { timeZone: options.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }))
        .formatToParts(d);
    const get = (type) => parts.find((p) => p.type === type)?.value ?? "00";
    const time = `${get("hour")}:${get("minute")}`;
    return `${get("year")}-${get("month")}-${get("day")}T${get("second") === "00" ? time : `${time}:${get("second")}`}`;
}
//# sourceMappingURL=format.js.map