function stepDecimals(step) {
  if (!Number.isFinite(step) || step <= 0)
    return 0;
  const [mantissa, exp] = String(step).split("e");
  const decimals = (mantissa.split(".")[1] ?? "").length - Number(exp ?? 0);
  return Math.max(0, decimals);
}
function snapToStep(value, min, max, step) {
  const lo = Math.min(min, max);
  const hi = Math.max(min, max);
  let v = Math.min(hi, Math.max(lo, value));
  if (step > 0) {
    const origin = Number.isFinite(lo) ? lo : 0;
    v = origin + Math.round((v - origin) / step) * step;
    if (v > hi)
      v -= step;
    if (v < lo)
      v += step;
    v = Number(v.toFixed(Math.max(stepDecimals(step), stepDecimals(Math.abs(origin)))));
  }
  return Math.min(hi, Math.max(lo, v));
}
function stepFormat(step, maxDecimals = 2) {
  if (!(step > 0))
    return { maximumFractionDigits: maxDecimals };
  const decimals = stepDecimals(step);
  return { minimumFractionDigits: decimals, maximumFractionDigits: decimals };
}
function parseNumber(text, locale) {
  const parts = new Intl.NumberFormat(locale).formatToParts(-12345.6);
  const decimal = parts.find((p) => p.type === "decimal")?.value ?? ".";
  const group = parts.find((p) => p.type === "group")?.value ?? ",";
  let s = text.trim().replace(/[−‒–]/g, "-").replace(/[\s  ]/g, "");
  if (!s)
    return Number.NaN;
  if (!s.includes(decimal) && group !== decimal) {
    const at = s.lastIndexOf(group);
    if (at >= 0 && !/^\d{3}(\D|$)/.test(s.slice(at + 1)) && s.indexOf(group) === at)
      s = `${s.slice(0, at)}${decimal}${s.slice(at + 1)}`;
  }
  s = s.split(group).join("").replace(decimal, ".");
  const m = s.match(/-?\d*\.?\d+(?:e[-+]?\d+)?|-?\d+\.?/i);
  return m ? Number(m[0]) : Number.NaN;
}
export {
  parseNumber,
  snapToStep,
  stepDecimals,
  stepFormat
};
//# sourceMappingURL=number.js.map
