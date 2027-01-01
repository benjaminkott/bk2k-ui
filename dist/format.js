import { DATE_ONLY, cached, dateFormat, numberFormat } from "./internal/intl.js";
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
  return Object.entries(parts).map(([unit, n]) => numberFormat(locale, { style: "unit", unit: unit.slice(0, -1), unitDisplay }).format(n)).join(style === "narrow" ? " " : ", ");
}
function formatTimecode(time, options = {}) {
  const rate = options.rate && options.rate > 0 ? options.rate : 1;
  if (!Number.isFinite(time))
    return "";
  const two = (n) => String(n).padStart(2, "0");
  const size = Math.abs(time);
  if ((options.style ?? (rate > 1 ? "frames" : "clock")) === "frames") {
    const base = Math.max(1, Math.round(rate));
    const all2 = Math.floor(size + 1e-6);
    const s = Math.floor(all2 / base);
    const frame = String(all2 % base).padStart(Math.max(2, String(base - 1).length), "0");
    return `${time < 0 && all2 ? "-" : ""}${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}:${frame}`;
  }
  const { locale = defaultLocale(), digits = 2 } = options;
  const scale = 10 ** digits;
  const all = Math.round(size / rate * scale);
  const whole = Math.floor(all / scale);
  const h = Math.floor(whole / 3600), m = Math.floor(whole / 60) % 60;
  const write = (n, minimumIntegerDigits, fraction = 0) => numberFormat(locale, { minimumIntegerDigits, minimumFractionDigits: fraction, maximumFractionDigits: fraction, useGrouping: false }).format(n);
  const seconds = write((all - Math.floor(whole / 60) * 60 * scale) / scale, 2, digits);
  return `${time < 0 && all ? "-" : ""}${h ? `${write(h, 1)}:${write(m, 2)}` : write(m, 1)}:${seconds}`;
}
function formatNumber(n, options = {}) {
  const { locale = defaultLocale(), ...fmt } = options;
  return Number.isFinite(n) ? numberFormat(locale, fmt).format(n) : "";
}
function formatCompactNumber(n, options = {}) {
  const locale = options.locale ?? defaultLocale();
  const display = options.display ?? "short";
  const digits = options.maximumFractionDigits ?? 1;
  return numberFormat(locale, { notation: "compact", compactDisplay: display, maximumFractionDigits: digits }).format(n);
}
function formatDateTime(value, options = {}) {
  const d = toDate(value);
  if (!d)
    return "";
  const { locale = defaultLocale(), ...fmt } = options;
  if (fmt.timeZoneName && (fmt.dateStyle || fmt.timeStyle))
    return formatStyledWithZone(d, locale, fmt);
  return dateFormat(locale, Object.keys(fmt).length ? fmt : { dateStyle: "medium", timeStyle: "short" }).format(d);
}
function formatStyledWithZone(d, locale, options) {
  const { dateStyle, timeStyle, timeZoneName, ...rest } = options;
  const name = dateFormat(locale, { ...rest, timeZoneName }).formatToParts(d).find((p) => p.type === "timeZoneName")?.value ?? "";
  if (!timeStyle)
    return `${dateFormat(locale, { ...rest, dateStyle }).format(d)} ${name}`;
  const style = timeStyle === "short" ? "short" : "medium";
  const time = dateFormat(locale, { ...rest, timeStyle: style }).format(d);
  const medium = dateFormat(locale, { ...rest, timeStyle: "medium" }).format(d);
  const long = dateFormat(locale, { ...rest, timeStyle: "long" }).formatToParts(d).map((p) => p.type === "timeZoneName" ? name : p.value).join("");
  const zoned = long.includes(medium) ? long.replace(medium, () => time) : `${time} ${name}`;
  return dateStyle ? dateFormat(locale, { ...rest, dateStyle, timeStyle: style }).format(d).replace(time, () => zoned) : zoned;
}
function formatDateRange(start, end, options = {}) {
  const a = toDate(start), b = toDate(end);
  if (!a || !b)
    return "";
  const { locale = defaultLocale(), ...fmt } = options;
  const days = [start, end].every((v) => typeof v === "string" && DATE_ONLY.test(v));
  const { timeZone, ...style } = fmt;
  return dateFormat(locale, {
    ...Object.keys(style).length ? style : { dateStyle: "medium" },
    timeZone: days ? "UTC" : timeZone
  }).formatRange(a, b);
}
const BYTE_UNITS = ["byte", "kilobyte", "megabyte", "gigabyte", "terabyte"];
function formatBytes(bytes, options = {}) {
  const locale = options.locale ?? defaultLocale();
  let n = Math.max(0, bytes);
  let u = 0;
  while (n >= 1e3 && u < BYTE_UNITS.length - 1) {
    n /= 1e3;
    u++;
  }
  const format = (unit) => numberFormat(locale, { style: "unit", unit: BYTE_UNITS[unit], unitDisplay: "short", maximumFractionDigits: unit ? 1 : 0 });
  if (u)
    return format(u).format(n);
  return format(1).formatToParts(n).map((p) => p.type === "unit" ? p.value.replace(/^k/i, "") : p.value).join("");
}
function toDateTimeLocal(value, options = {}) {
  const d = toDate(value);
  if (!d)
    return "";
  const parts = dateFormat("en-CA", { timeZone: options.timeZone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }).formatToParts(d);
  const get = (type) => parts.find((p) => p.type === type)?.value ?? "00";
  const time = `${get("hour")}:${get("minute")}`;
  return `${get("year")}-${get("month")}-${get("day")}T${get("second") === "00" ? time : `${time}:${get("second")}`}`;
}
export {
  formatBytes,
  formatCompactNumber,
  formatDateRange,
  formatDateTime,
  formatDuration,
  formatNumber,
  formatRelative,
  formatTimecode,
  relativeParts,
  toDate,
  toDateTimeLocal
};
//# sourceMappingURL=format.js.map
