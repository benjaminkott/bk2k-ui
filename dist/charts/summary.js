import { chartT } from "./i18n.js";
import "#bk/i18n/parts/en/charts/summary.js";
import "#bk/i18n/parts/de/charts/summary.js";
import "#bk/i18n/parts/load/charts/summary.js";
function trendSummary(locale, label, points, fmt, better = "up") {
  const real = points.filter((p) => p.value !== null);
  if (!real.length)
    return "";
  const first = real[0], last = real[real.length - 1];
  if (better === "down") {
    const best = real.reduce((a, p) => p.value < a.value ? p : a, first);
    const key2 = last.value < first.value ? "chartSummaryBetter" : last.value > first.value ? "chartSummaryWorse" : "chartSummaryFlat";
    return chartT(locale, key2, { label, first: fmt(first.value), last: fmt(last.value), from: first.at, to: last.at, best: fmt(best.value), bestAt: best.at });
  }
  const max = real.reduce((a, p) => p.value > a.value ? p : a, first);
  const key = last.value > first.value ? "chartSummaryUp" : last.value < first.value ? "chartSummaryDown" : "chartSummaryFlat";
  return chartT(locale, key, { label, first: fmt(first.value), last: fmt(last.value), from: first.at, to: last.at, max: fmt(max.value), maxAt: max.at });
}
function categorySummary(locale, label, items, fmt) {
  const real = items.filter((i) => i.value !== null);
  if (!real.length)
    return "";
  const top = real.reduce((a, p) => p.value > a.value ? p : a, real[0]);
  const bottom = real.reduce((a, p) => p.value < a.value ? p : a, real[0]);
  return chartT(locale, "chartSummaryCategories", { label, count: real.length, top: top.name, max: fmt(top.value), bottom: bottom.name, min: fmt(bottom.value) });
}
function rankChangeText(locale, now, before, fmt) {
  const diff = before - now;
  if (!diff)
    return chartT(locale, "statFlat");
  return chartT(locale, diff > 0 ? "chartBetter" : "chartWorse", { change: fmt(Math.abs(diff)) });
}
function changeText(locale, now, before, fmt) {
  const diff = now - before;
  const sign = diff > 0 ? "+" : "";
  if (!before)
    return `${sign}${fmt(diff)}`;
  const f = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
  return f.format(diff / Math.abs(before));
}
export {
  categorySummary,
  changeText,
  rankChangeText,
  trendSummary
};
//# sourceMappingURL=summary.js.map
