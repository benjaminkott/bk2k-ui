function linearScale(domain, range) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  const f = ((v) => r0 + (v - d0) * k);
  f.domain = domain;
  f.range = range;
  f.invert = (px) => k ? d0 + (px - r0) / k : d0;
  return f;
}
function niceStep(span, count) {
  if (!(span > 0) || !(count > 0))
    return 1;
  const raw = span / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const f = raw / pow;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * pow;
}
const clean = (v, step) => {
  const digits = Math.max(0, -Math.floor(Math.log10(step)) + 2);
  return Number(v.toFixed(Math.min(20, digits)));
};
function niceTicks(min, max, count = 5, zero = true, whole = false) {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    min = 0;
    max = 1;
  }
  if (min > max)
    [min, max] = [max, min];
  if (zero) {
    min = Math.min(0, min);
    max = Math.max(0, max);
  }
  if (min === max) {
    if (min === 0)
      max = 1;
    else if (min > 0) {
      max = min * 2;
      if (!zero)
        min = 0;
    } else {
      min = min * 2;
      max = 0;
    }
  }
  count = Math.max(1, Math.round(count));
  const fix = (s) => whole ? Math.max(1, Math.floor(s)) : s;
  let step = fix(niceStep(max - min, count));
  let lo = Math.floor(min / step) * step;
  let hi = Math.ceil(max / step) * step;
  if ((hi - lo) / step > count + 1) {
    step = fix(niceStep(hi - lo, count - 0.5));
    lo = Math.floor(min / step) * step;
    hi = Math.ceil(max / step) * step;
  }
  const ticks = [];
  for (let v = lo, i = 0; v <= hi + step / 2 && i < 100; v += step, i++)
    ticks.push(clean(v, step));
  return { min: clean(lo, step), max: clean(hi, step), step, ticks };
}
function ticksFrom(t, start) {
  if (!Number.isFinite(start) || start === t.min)
    return t;
  const { step } = t;
  if (step <= 2) {
    const n = Math.max(1, Math.ceil((t.max - start) / step - 1e-9));
    const ticks2 = Array.from({ length: n + 1 }, (_, i) => clean(start + i * step, step));
    return { min: start, max: ticks2[n], step, ticks: ticks2 };
  }
  const rest = t.ticks.filter((v) => v - start >= step / 2);
  const ticks = [start, ...rest];
  return { min: start, max: Math.max(t.max, start), step, ticks };
}
function bandScale(n, range) {
  const [r0, r1] = range;
  const width = n > 0 ? (r1 - r0) / n : 0;
  return { width, start: (i) => r0 + i * width, center: (i) => r0 + (i + 0.5) * width };
}
const S = 1e3, M = 60 * S, H = 60 * M, D = 24 * H;
const INTERVALS = [
  { unit: "second", step: 1, ms: S },
  { unit: "second", step: 15, ms: 15 * S },
  { unit: "second", step: 30, ms: 30 * S },
  { unit: "minute", step: 1, ms: M },
  { unit: "minute", step: 5, ms: 5 * M },
  { unit: "minute", step: 15, ms: 15 * M },
  { unit: "minute", step: 30, ms: 30 * M },
  { unit: "hour", step: 1, ms: H },
  { unit: "hour", step: 3, ms: 3 * H },
  { unit: "hour", step: 6, ms: 6 * H },
  { unit: "hour", step: 12, ms: 12 * H },
  { unit: "day", step: 1, ms: D },
  { unit: "day", step: 2, ms: 2 * D },
  { unit: "week", step: 1, ms: 7 * D },
  { unit: "month", step: 1, ms: 30.44 * D },
  { unit: "month", step: 3, ms: 91.3 * D },
  { unit: "month", step: 6, ms: 182.6 * D },
  { unit: "year", step: 1, ms: 365.25 * D }
];
function floorTime(t, { unit, step }) {
  const d = new Date(t);
  switch (unit) {
    case "second":
      d.setMilliseconds(0);
      d.setSeconds(Math.floor(d.getSeconds() / step) * step);
      break;
    case "minute":
      d.setSeconds(0, 0);
      d.setMinutes(Math.floor(d.getMinutes() / step) * step);
      break;
    case "hour":
      d.setMinutes(0, 0, 0);
      d.setHours(Math.floor(d.getHours() / step) * step);
      break;
    case "day":
      d.setHours(0, 0, 0, 0);
      break;
    case "week":
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - (d.getDay() + 6) % 7);
      break;
    // Monday
    case "month":
      d.setHours(0, 0, 0, 0);
      d.setDate(1);
      d.setMonth(Math.floor(d.getMonth() / step) * step);
      break;
    case "year":
      d.setHours(0, 0, 0, 0);
      d.setMonth(0, 1);
      d.setFullYear(Math.floor(d.getFullYear() / step) * step);
      break;
  }
  return d;
}
function addTime(d, { unit, step }) {
  const n = new Date(d);
  switch (unit) {
    case "second":
      n.setSeconds(n.getSeconds() + step);
      break;
    case "minute":
      n.setMinutes(n.getMinutes() + step);
      break;
    case "hour":
      n.setHours(n.getHours() + step);
      break;
    case "day":
      n.setDate(n.getDate() + step);
      break;
    case "week":
      n.setDate(n.getDate() + 7 * step);
      break;
    case "month":
      n.setMonth(n.getMonth() + step);
      break;
    case "year":
      n.setFullYear(n.getFullYear() + step);
      break;
  }
  return n;
}
function timeTicks(min, max, count = 5) {
  if (!(max > min))
    return { ticks: Number.isFinite(min) ? [min] : [], unit: "day" };
  const target = (max - min) / Math.max(1, count);
  const iv = target > 365.25 * D ? yearsInterval(target) : INTERVALS.reduce((a, b) => Math.abs(Math.log(b.ms / target)) < Math.abs(Math.log(a.ms / target)) ? b : a);
  const ticks = [];
  let d = floorTime(min, iv);
  if (d.getTime() < min)
    d = addTime(d, iv);
  for (let i = 0; d.getTime() <= max && i < 200; i++, d = addTime(d, iv))
    ticks.push(d.getTime());
  return { ticks, unit: iv.unit };
}
function yearsInterval(target) {
  const step = niceStep(target / (365.25 * D), 1);
  return { unit: "year", step: Math.max(1, Math.round(step)), ms: Math.max(1, Math.round(step)) * 365.25 * D };
}
function nearestIndex(sorted, v) {
  if (!sorted.length)
    return -1;
  let lo = 0, hi = sorted.length - 1;
  while (hi - lo > 1) {
    const mid = lo + hi >> 1;
    if (sorted[mid] < v)
      lo = mid;
    else
      hi = mid;
  }
  return Math.abs(sorted[lo] - v) <= Math.abs(sorted[hi] - v) ? lo : hi;
}
export {
  bandScale,
  linearScale,
  nearestIndex,
  niceStep,
  niceTicks,
  ticksFrom,
  timeTicks
};
//# sourceMappingURL=scale.js.map
