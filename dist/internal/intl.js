const cache = /* @__PURE__ */ new Map();
function cached(key, make) {
  let f = cache.get(key);
  if (!f)
    cache.set(key, f = make());
  return f;
}
function numberFormat(locale, opts) {
  return cached(`n|${locale}|${JSON.stringify(opts)}`, () => {
    try {
      return new Intl.NumberFormat(locale, opts);
    } catch {
      return new Intl.NumberFormat("en", opts);
    }
  });
}
function dateFormat(locale, opts) {
  return cached(`d|${locale}|${JSON.stringify(opts)}`, () => {
    try {
      return new Intl.DateTimeFormat(locale, opts);
    } catch {
      return new Intl.DateTimeFormat("en", opts);
    }
  });
}
function formatPercent(locale, share, digits = 0) {
  return numberFormat(locale, { style: "percent", maximumFractionDigits: digits }).format(Number.isFinite(share) ? share : 0);
}
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;
export {
  DATE_ONLY,
  cached,
  dateFormat,
  formatPercent,
  numberFormat
};
//# sourceMappingURL=intl.js.map
