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
// Intl formatters are costly to create and are reused across every instance.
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
        // The largest unit present and the next ones up to `units`; zeros in between are left out.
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
/** A date (and time) as the locale writes it: "1 Nov 2026, 14:05" (en-GB), "01.11.2026, 14:05" (de). */
export function formatDateTime(value, options = {}) {
    const d = toDate(value);
    if (!d)
        return "";
    const { locale, ...fmt } = options;
    const opts = Object.keys(fmt).length ? fmt : { dateStyle: "medium", timeStyle: "short" };
    return cached(`dtf|${locale ?? defaultLocale()}|${JSON.stringify(opts)}`, () => new Intl.DateTimeFormat(locale ?? defaultLocale(), opts)).format(d);
}
//# sourceMappingURL=format.js.map