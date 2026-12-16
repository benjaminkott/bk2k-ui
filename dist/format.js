const SECOND = 1e3;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30.44 * DAY;
const YEAR = 365.25 * DAY;
function defaultLocale() {
  return globalThis.document?.documentElement.lang || "en";
}
function toDate(value) {
  if (value === null || value === void 0 || value === "")
    return void 0;
  const d = value instanceof Date ? value : new Date(typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value);
  return Number.isNaN(d.getTime()) ? void 0 : d;
}
const cache = /* @__PURE__ */ new Map();
function cached(key, make) {
  let f = cache.get(key);
  if (!f)
    cache.set(key, f = make());
  return f;
}
const rtf = (locale, numeric, style) => cached(`rtf|${locale}|${numeric}|${style}`, () => new Intl.RelativeTimeFormat(locale, { numeric, style }));
function relativeParts(diff) {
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
function formatRelative(value, options = {}) {
  const d = toDate(value);
  if (!d)
    return "";
  const numeric = options.numeric ?? "auto";
  const diff = d.getTime() - (options.now ?? Date.now());
  let { value: n, unit } = relativeParts(diff);
  if (unit === "second" && numeric === "auto")
    n = 0;
  return rtf(options.locale ?? defaultLocale(), numeric, options.style ?? "long").format(n, unit);
}
const DURATION_UNITS = [["days", DAY], ["hours", HOUR], ["minutes", MINUTE], ["seconds", SECOND]];
function formatDuration(ms, options = {}) {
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
  } else {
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
  const zero = style !== "digital" && parts.seconds === 0 && Object.keys(parts).length === 1;
  if (DF && !zero)
    return cached(`df|${locale}|${style}`, () => new DF(locale, { style })).format(parts);
  if (style === "digital") {
    const two = (n = 0) => String(n).padStart(2, "0");
    return `${parts.hours ?? 0}:${two(parts.minutes)}:${two(parts.seconds)}`;
  }
  const unitDisplay = style === "long" ? "long" : style === "narrow" ? "narrow" : "short";
  return Object.entries(parts).map(([unit, n]) => cached(`nf|${locale}|${unit}|${unitDisplay}`, () => new Intl.NumberFormat(locale, { style: "unit", unit: unit.slice(0, -1), unitDisplay })).format(n)).join(style === "narrow" ? " " : ", ");
}
function formatCompactNumber(n, options = {}) {
  const locale = options.locale ?? defaultLocale();
  const display = options.display ?? "short";
  const digits = options.maximumFractionDigits ?? 1;
  return cached(`cn|${locale}|${display}|${digits}`, () => new Intl.NumberFormat(locale, { notation: "compact", compactDisplay: display, maximumFractionDigits: digits })).format(n);
}
function formatDateTime(value, options = {}) {
  const d = toDate(value);
  if (!d)
    return "";
  const { locale, ...fmt } = options;
  const opts = Object.keys(fmt).length ? fmt : { dateStyle: "medium", timeStyle: "short" };
  return cached(`dtf|${locale ?? defaultLocale()}|${JSON.stringify(opts)}`, () => new Intl.DateTimeFormat(locale ?? defaultLocale(), opts)).format(d);
}
const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte"];
function formatBytes(bytes, options = {}) {
  const locale = options.locale ?? defaultLocale();
  let n = Math.max(0, bytes);
  let u = 0;
  while (n >= 1e3 && u < BYTE_UNITS.length - 1) {
    n /= 1e3;
    u++;
  }
  const format = (unit) => cached(`nf-b|${locale}|${unit}`, () => new Intl.NumberFormat(locale, { style: "unit", unit: BYTE_UNITS[unit], unitDisplay: "short", maximumFractionDigits: unit ? 1 : 0 }));
  if (u)
    return format(u).format(n);
  return format(1).formatToParts(n).map((p) => p.type === "unit" ? p.value.replace(/^k/i, "") : p.value).join("");
}
function toDateTimeLocal(value, options = {}) {
  const d = toDate(value);
  if (!d)
    return "";
  const parts = cached(`dtl|${options.timeZone ?? ""}`, () => new Intl.DateTimeFormat("en-CA", { timeZone: options.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })).formatToParts(d);
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "00";
  const time = `${get("hour")}:${get("minute")}`;
  return `${get("year")}-${get("month")}-${get("day")}T${get("second") === "00" ? time : `${time}:${get("second")}`}`;
}
export {
  formatBytes,
  formatCompactNumber,
  formatDateTime,
  formatDuration,
  formatRelative,
  relativeParts,
  toDate,
  toDateTimeLocal
};
//# sourceMappingURL=format.js.map
