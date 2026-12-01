import { resolveRelative } from "./date-field.js";

const formats = new Map<string, Intl.DateTimeFormat | null>();

function format(zone: string) {
  let f = formats.get(zone);
  if (f === undefined) {
    try {
      f = new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      f = null; // an unknown zone name
    }
    formats.set(zone, f);
  }
  return f;
}

/** The wall clock of the instant `ms` in `zone`, as a number of ms as if it were UTC. NaN for an unknown zone. */
function wallAsUtc(ms: number, zone: string) {
  const f = format(zone);
  if (!f) return NaN;
  const p = Object.fromEntries(f.formatToParts(ms).map((x) => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second, ((ms % 1000) + 1000) % 1000);
}

/**
 * `resolveRelative()` in an IANA time zone: "now" is the wall clock of `zone`, `now-1d/d` rounds to midnight there, and a
 * date or `yyyy-mm-ddThh:mm` is a wall-clock time there. The result is the real instant. Without a (known) zone it is the
 * browser's zone, as `resolveRelative()`.
 */
export function resolveInZone(value: string, now: Date, end: boolean, zone: string | undefined): Date | null {
  const wall = zone ? wallAsUtc(now.getTime(), zone) : NaN;
  if (!Number.isFinite(wall)) return resolveRelative(value, now, end);
  const w = new Date(wall);
  // The same wall clock as a date in the browser's zone: the calendar arithmetic of resolveRelative() runs on it.
  const fake = new Date(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), w.getUTCHours(), w.getUTCMinutes(), w.getUTCSeconds(), w.getUTCMilliseconds());
  const r = resolveRelative(value, fake, end);
  if (!r) return null;
  const asUtc = Date.UTC(r.getFullYear(), r.getMonth(), r.getDate(), r.getHours(), r.getMinutes(), r.getSeconds(), r.getMilliseconds());
  // Instant whose wall clock in `zone` is `asUtc`; the function reads the offset at the guess, then once more for a change in between.
  let t = asUtc - (wallAsUtc(asUtc, zone!) - asUtc);
  t = asUtc - (wallAsUtc(t, zone!) - t);
  return new Date(t);
}

/** The calendar day (`yyyy-mm-dd`) of an instant in `zone`; the browser's zone for none or an unknown one. */
export function dayInZone(d: Date, zone: string | undefined): string {
  const wall = zone ? wallAsUtc(d.getTime(), zone) : NaN;
  if (Number.isFinite(wall)) return new Date(wall).toISOString().slice(0, 10);
  return `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
