import { resolveRelative } from "./date-field.js";
const formats = /* @__PURE__ */ new Map();
function format(zone) {
  let f = formats.get(zone);
  if (f === void 0) {
    try {
      f = new Intl.DateTimeFormat("en-CA", { timeZone: zone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    } catch {
      f = null;
    }
    formats.set(zone, f);
  }
  return f;
}
function wallAsUtc(ms, zone) {
  const f = format(zone);
  if (!f)
    return NaN;
  const p = Object.fromEntries(f.formatToParts(ms).map((x) => [x.type, +x.value]));
  return Date.UTC(p.year, p.month - 1, p.day, p.hour % 24, p.minute, p.second, (ms % 1e3 + 1e3) % 1e3);
}
function resolveInZone(value, now, end, zone) {
  const wall = zone ? wallAsUtc(now.getTime(), zone) : NaN;
  if (!Number.isFinite(wall))
    return resolveRelative(value, now, end);
  const w = new Date(wall);
  const fake = new Date(w.getUTCFullYear(), w.getUTCMonth(), w.getUTCDate(), w.getUTCHours(), w.getUTCMinutes(), w.getUTCSeconds(), w.getUTCMilliseconds());
  const r = resolveRelative(value, fake, end);
  if (!r)
    return null;
  const asUtc = Date.UTC(r.getFullYear(), r.getMonth(), r.getDate(), r.getHours(), r.getMinutes(), r.getSeconds(), r.getMilliseconds());
  let t = asUtc - (wallAsUtc(asUtc, zone) - asUtc);
  t = asUtc - (wallAsUtc(t, zone) - t);
  return new Date(t);
}
function dayInZone(d, zone) {
  const wall = zone ? wallAsUtc(d.getTime(), zone) : NaN;
  if (Number.isFinite(wall))
    return new Date(wall).toISOString().slice(0, 10);
  return `${String(d.getFullYear()).padStart(4, "0")}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
export {
  dayInZone,
  resolveInZone
};
//# sourceMappingURL=time-zone.js.map
