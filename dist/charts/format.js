const cache = /* @__PURE__ */ new Map();
function numberFormat(locale, opts) {
  const key = `n|${locale}|${JSON.stringify(opts)}`;
  let f = cache.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, opts);
    } catch {
      f = new Intl.NumberFormat("en", opts);
    }
    cache.set(key, f);
  }
  return f;
}
function dtf(locale, opts) {
  const key = `d|${locale}|${JSON.stringify(opts)}`;
  let f = cache.get(key);
  if (!f) {
    try {
      f = new Intl.DateTimeFormat(locale, opts);
    } catch {
      f = new Intl.DateTimeFormat("en", opts);
    }
    cache.set(key, f);
  }
  return f;
}
function formatValue(locale, v, opts = {}) {
  if (v === null || v === void 0 || !Number.isFinite(v))
    return "\u2013";
  return numberFormat(locale, { maximumFractionDigits: Math.max(2, opts.minimumFractionDigits ?? 0), ...opts }).format(v);
}
function formatShare(locale, share) {
  return share > 0 && share < 0.01 ? `<${formatPercent(locale, 0.01)}` : formatPercent(locale, share);
}
function formatPercent(locale, share, digits = 0) {
  return numberFormat(locale, { style: "percent", maximumFractionDigits: digits }).format(Number.isFinite(share) ? share : 0);
}
function axisFormatter(locale, ticks, opts = {}) {
  const reach = Math.max(...ticks.map(Math.abs), 0);
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1;
  if (opts.style === "percent") {
    const digits2 = Math.max(0, -Math.floor(Math.log10(step * 100 || 1)));
    const f2 = numberFormat(locale, { ...opts, minimumFractionDigits: 0, maximumFractionDigits: digits2 });
    return (v) => f2.format(v);
  }
  if (reach >= 1e4) {
    const f2 = numberFormat(locale, { ...opts, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
    return (v) => f2.format(v);
  }
  const digits = step >= 1 ? 0 : Math.min(6, Math.ceil(-Math.log10(step) - 1e-9));
  const f = numberFormat(locale, { ...opts, minimumFractionDigits: 0, maximumFractionDigits: Math.max(digits, opts.maximumFractionDigits ?? 0) });
  return (v) => f.format(v);
}
function timeTickFormatter(locale, unit) {
  if (unit === "month") {
    const short = dtf(locale, { month: "short" }), long = dtf(locale, { month: "short", year: "numeric" });
    return (t, index = 1) => (index === 0 || new Date(t).getMonth() === 0 ? long : short).format(t);
  }
  const opts = unit === "second" ? { hour: "2-digit", minute: "2-digit", second: "2-digit" } : unit === "minute" || unit === "hour" ? { hour: "2-digit", minute: "2-digit" } : unit === "day" || unit === "week" ? { day: "numeric", month: "short" } : { year: "numeric" };
  const f = dtf(locale, opts);
  return (t, _index = 1) => f.format(t);
}
function formatTime(locale, t, opts, withTime = false) {
  if (!Number.isFinite(t))
    return "\u2013";
  return dtf(locale, opts ?? (withTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" })).format(t);
}
export {
  axisFormatter,
  formatPercent,
  formatShare,
  formatTime,
  formatValue,
  numberFormat,
  timeTickFormatter
};
//# sourceMappingURL=format.js.map
