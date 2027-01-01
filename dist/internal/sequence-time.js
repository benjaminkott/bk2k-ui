import { numberFormat } from "./intl.js";
function roundToStep(time, step) {
  if (!(step > 0) || !Number.isFinite(time))
    return time;
  return Number((Math.round(time / step) * step).toPrecision(12)) || 0;
}
const decimals = (step) => {
  for (let n = 0; n < 3; n++)
    if (Math.abs(step * 10 ** n - Math.round(step * 10 ** n)) < 1e-6)
      return n;
  return 3;
};
const SUB_SECONDS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5];
const SECONDS = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 900, 1800, 3600, 7200, 14400, 28800, 86400];
const countedRate = (rate) => rate > 1 ? Math.round(rate) : rate;
const rulerSteps = /* @__PURE__ */ new Map();
function steps(rate) {
  const known = rulerSteps.get(rate);
  if (known)
    return known;
  const second = countedRate(rate);
  const parts = [];
  if (rate > 1)
    for (let n = 1; n < second; n++) {
      if (second % n === 0)
        parts.push(n);
    }
  else
    parts.push(...SUB_SECONDS.map((s) => s * rate));
  const all = [...parts, ...SECONDS.map((s) => s * second)];
  rulerSteps.set(rate, all);
  return all;
}
function rulerTicks(rate, step, majorMin, minorMin) {
  const all = steps(rate).filter((n) => n >= step - 1e-9);
  const major = all.find((n) => n >= majorMin) ?? all[all.length - 1] ?? 1;
  const minor = all.find((n) => n >= minorMin && Math.abs(major / n - Math.round(major / n)) < 1e-6) ?? major;
  return { major, minor };
}
function spokenTime(locale, seconds, digits) {
  const unit = (n, name, fraction = 0) => numberFormat(locale, { style: "unit", unit: name, unitDisplay: "long", maximumFractionDigits: fraction }).format(n);
  const all = Number(seconds.toFixed(digits));
  const h = Math.floor(all / 3600), m = Math.floor(all / 60) % 60, s = all - Math.floor(all / 60) * 60;
  const parts = [h ? unit(h, "hour") : "", m ? unit(m, "minute") : "", s || !(h || m) ? unit(s, "second", digits) : ""];
  return parts.filter(Boolean).join(", ");
}
export {
  countedRate,
  decimals,
  roundToStep,
  rulerTicks,
  spokenTime
};
//# sourceMappingURL=sequence-time.js.map
