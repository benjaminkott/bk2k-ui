import { numberFormat } from "../charts/format.js";
function deltaDirection(d) {
  return d > 0 ? "up" : d < 0 ? "down" : "flat";
}
function deltaTone(dir, inverted) {
  return dir === "flat" ? "flat" : dir === "up" !== inverted ? "good" : "bad";
}
function formatDelta(locale, d, opts = {}, sign = "exceptZero") {
  try {
    return numberFormat(locale, { maximumFractionDigits: 1, ...opts, signDisplay: sign }).format(d);
  } catch {
    return String(d);
  }
}
function shortens(n, compact) {
  return compact && Math.abs(n) >= 1e4;
}
function formatFigure(locale, n, compact, opts) {
  const options = opts ?? (shortens(n, compact) ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: 2 });
  try {
    return numberFormat(locale, options).format(n);
  } catch {
    return String(n);
  }
}
export {
  deltaDirection,
  deltaTone,
  formatDelta,
  formatFigure,
  shortens
};
//# sourceMappingURL=delta.js.map
