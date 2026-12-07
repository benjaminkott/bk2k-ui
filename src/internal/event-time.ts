import { fromUtc, utc, validIso } from "../components/bk-calendar.js";

/* Times of calendar events (`bk-calendar-week`, `bk-calendar-month`): local wall-clock minutes, counted from 1970-01-01. */

const TIME_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/;
const DAY_MS = 86400000;
const OFFSET_RE = /(Z|[+-]\d{2}:?\d{2})$/i;
const pad = (n: number) => String(n).padStart(2, "0");

/** The number of the day `yyyy-mm-dd` since 1970-01-01. */
export const dayNumber = (iso: string) => Math.round(utc(iso).getTime() / DAY_MS);

/** The day `yyyy-mm-dd` of a day number. */
export const dayOfNumber = (n: number) => fromUtc(new Date(n * DAY_MS));

/** Minutes since 1970-01-01 (local wall clock) of `yyyy-mm-ddThh:mm`, or NaN. */
export function minutesOf(value: string) {
  const m = TIME_RE.exec(value ?? "");
  return m && validIso(m[1]) ? dayNumber(m[1]) * 1440 + +m[2] * 60 + +m[3] : NaN;
}

const zoneFormats = new Map<string, Intl.DateTimeFormat>();

/** Date (`yyyy-mm-dd`) and wall-clock minutes of the instant `ms` in the IANA zone `zone`; the zone of the browser when unset or unknown. */
export function wallClock(ms: number, zone: string | undefined) {
  let f = zone ? zoneFormats.get(zone) : undefined;
  if (zone && !f) {
    try {
      zoneFormats.set(zone, (f = new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })));
    } catch {
      f = undefined; // an unknown zone name: the browser's zone
    }
  }
  if (!f) {
    const d = new Date(ms);
    return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, minute: d.getHours() * 60 + d.getMinutes() };
  }
  const parts = f.formatToParts(ms);
  const part = (t: string) => parts.find((x) => x.type === t)?.value ?? "0";
  return { date: `${part("year")}-${part("month")}-${part("day")}`, minute: (+part("hour") % 24) * 60 + +part("minute") };
}

/** Minutes (wall clock) of an event time. A time with an offset or `Z` is converted to `zone`; a time without one is a wall-clock time. */
export function eventMinutes(value: string, zone: string | undefined) {
  if (zone && OFFSET_RE.test(value ?? "")) {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) {
      const w = wallClock(ms, zone);
      return dayNumber(w.date) * 1440 + w.minute;
    }
  }
  return minutesOf(value);
}

/** The `yyyy-mm-ddThh:mm` of a minute count. */
export function stampOf(abs: number) {
  const day = Math.floor(abs / 1440), rest = abs - day * 1440;
  return `${dayOfNumber(day)}T${pad(Math.floor(rest / 60))}:${pad(rest % 60)}`;
}

/** A date-time with its parts: the date, the hours and minutes, the seconds (with fractions) and the offset (`Z`, `+01:00`). */
const STAMP_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(:\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;

/** The offset of `Z`, `+01:00` or `-0530` in minutes. */
function offsetMinutes(offset: string) {
  if (/^z$/i.test(offset)) return 0;
  const m = /^([+-])(\d{2}):?(\d{2})$/.exec(offset);
  return m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
}

/** The instant (ms) of the wall-clock minute `minute` (since 1970-01-01) in the zone `zone`. */
export function zonedInstant(minute: number, zone: string | undefined) {
  // The offset of the zone at the guess, twice: the second pass finds the offset after a change of the summer time.
  let ms = minute * 60000;
  for (let i = 0; i < 2; i++) {
    const w = wallClock(ms, zone);
    ms -= (dayNumber(w.date) * 1440 + w.minute - minute) * 60000;
  }
  return ms;
}

/**
 * Moves an event time by `delta` wall-clock minutes in `zone` and keeps the form of the value. A day (`yyyy-mm-dd`)
 * moves by whole days and stays a day. A time without an offset moves its wall clock. A time with an offset or `Z`
 * moves in `zone` and keeps its offset (the same instant in the same notation). The seconds stay. An empty or
 * unknown value stays as it is.
 */
export function shiftEventTime(value: string, delta: number, zone: string | undefined) {
  const day = validIso(value);
  if (day) return dayOfNumber(dayNumber(day) + Math.round(delta / 1440));
  const m = STAMP_RE.exec(value ?? "");
  if (!m || !validIso(m[1])) return value;
  const seconds = m[4] ?? "", offset = m[5] ?? "";
  const target = eventMinutes(value, zone) + delta;
  if (zone && offset) return stampOf(Math.round(zonedInstant(target, zone) / 60000) + offsetMinutes(offset)) + seconds + offset;
  return stampOf(target) + seconds + offset;
}
