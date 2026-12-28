import { fromUtc, utc, validIso } from "../components/bk-calendar.js";
const TIME_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})/;
const DAY_MS = 864e5;
const OFFSET_RE = /(Z|[+-]\d{2}:?\d{2})$/i;
const pad = (n) => String(n).padStart(2, "0");
const dayNumber = (iso) => Math.round(utc(iso).getTime() / DAY_MS);
const dayOfNumber = (n) => fromUtc(new Date(n * DAY_MS));
function minutesOf(value) {
  const m = TIME_RE.exec(value ?? "");
  return m && validIso(m[1]) ? dayNumber(m[1]) * 1440 + +m[2] * 60 + +m[3] : NaN;
}
const zoneFormats = /* @__PURE__ */ new Map();
function wallClock(ms, zone) {
  let f = zone ? zoneFormats.get(zone) : void 0;
  if (zone && !f) {
    try {
      zoneFormats.set(zone, f = new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }));
    } catch {
      f = void 0;
    }
  }
  if (!f) {
    const d = new Date(ms);
    return { date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, minute: d.getHours() * 60 + d.getMinutes() };
  }
  const parts = f.formatToParts(ms);
  const part = (t) => parts.find((x) => x.type === t)?.value ?? "0";
  return { date: `${part("year")}-${part("month")}-${part("day")}`, minute: +part("hour") % 24 * 60 + +part("minute") };
}
function eventMinutes(value, zone) {
  if (zone && OFFSET_RE.test(value ?? "")) {
    const ms = Date.parse(value);
    if (Number.isFinite(ms)) {
      const w = wallClock(ms, zone);
      return dayNumber(w.date) * 1440 + w.minute;
    }
  }
  return minutesOf(value);
}
function stampOf(abs) {
  const day = Math.floor(abs / 1440), rest = abs - day * 1440;
  return `${dayOfNumber(day)}T${pad(Math.floor(rest / 60))}:${pad(rest % 60)}`;
}
const STAMP_RE = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(:\d{2}(?:\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/i;
function offsetMinutes(offset) {
  if (/^z$/i.test(offset))
    return 0;
  const m = /^([+-])(\d{2}):?(\d{2})$/.exec(offset);
  return m ? (m[1] === "-" ? -1 : 1) * (+m[2] * 60 + +m[3]) : 0;
}
function zonedInstant(minute, zone) {
  let ms = minute * 6e4;
  for (let i = 0; i < 2; i++) {
    const w = wallClock(ms, zone);
    ms -= (dayNumber(w.date) * 1440 + w.minute - minute) * 6e4;
  }
  return ms;
}
function shiftEventTime(value, delta, zone) {
  const day = validIso(value);
  if (day)
    return dayOfNumber(dayNumber(day) + Math.round(delta / 1440));
  const m = STAMP_RE.exec(value ?? "");
  if (!m || !validIso(m[1]))
    return value;
  const seconds = m[4] ?? "", offset = m[5] ?? "";
  const target = eventMinutes(value, zone) + delta;
  if (zone && offset)
    return stampOf(Math.round(zonedInstant(target, zone) / 6e4) + offsetMinutes(offset)) + seconds + offset;
  return stampOf(target) + seconds + offset;
}
export {
  dayNumber,
  dayOfNumber,
  eventMinutes,
  minutesOf,
  shiftEventTime,
  stampOf,
  wallClock,
  zonedInstant
};
//# sourceMappingURL=event-time.js.map
