/**
 * Generated one-line summaries of chart data (start, end, trend, peak). Pure functions on Intl
 * and the plural messages of src/i18n.ts, so a summary follows `lang` and `registerTranslations()`.
 */
import { chartT } from "./i18n.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/charts/summary.js";
import "#bk/i18n/parts/de/charts/summary.js";
import "#bk/i18n/parts/load/charts/summary.js";
// end of texts

export interface SummaryPoint {
  /** The x position as text ("Oct 1, 2026", "Mon"). */
  at: string;
  value: number | null;
}

/** First, last and highest point of a series: "Visits rose from 120 to 340 between Jan and Jun. Highest: 340 (Jun)." */
export function trendSummary(locale: string, label: string, points: SummaryPoint[], fmt: (v: number | null) => string, better: "up" | "down" = "up"): string {
  const real = points.filter((p) => p.value !== null) as { at: string; value: number }[];
  if (!real.length) return "";
  const first = real[0], last = real[real.length - 1];
  if (better === "down") {
    // A lower value is better (a rank): "improved" and the best (lowest) point.
    const best = real.reduce((a, p) => (p.value < a.value ? p : a), first);
    const key = last.value < first.value ? "chartSummaryBetter" : last.value > first.value ? "chartSummaryWorse" : "chartSummaryFlat";
    return chartT(locale, key, { label, first: fmt(first.value), last: fmt(last.value), from: first.at, to: last.at, best: fmt(best.value), bestAt: best.at });
  }
  const max = real.reduce((a, p) => (p.value > a.value ? p : a), first);
  const key = last.value > first.value ? "chartSummaryUp" : last.value < first.value ? "chartSummaryDown" : "chartSummaryFlat";
  return chartT(locale, key, { label, first: fmt(first.value), last: fmt(last.value), from: first.at, to: last.at, max: fmt(max.value), maxAt: max.at });
}

/** Highest and lowest of named values. */
export function categorySummary(locale: string, label: string, items: { name: string; value: number | null }[], fmt: (v: number | null) => string): string {
  const real = items.filter((i) => i.value !== null) as { name: string; value: number }[];
  if (!real.length) return "";
  const top = real.reduce((a, p) => (p.value > a.value ? p : a), real[0]);
  const bottom = real.reduce((a, p) => (p.value < a.value ? p : a), real[0]);
  return chartT(locale, "chartSummaryCategories", { label, count: real.length, top: top.name, max: fmt(top.value), bottom: bottom.name, min: fmt(bottom.value) });
}

/** The change between two values where a lower value is better (a rank): "3 better", "2 worse", "No change". */
export function rankChangeText(locale: string, now: number, before: number, fmt: (v: number | null) => string): string {
  const diff = before - now;
  if (!diff) return chartT(locale, "statFlat");
  return chartT(locale, diff > 0 ? "chartBetter" : "chartWorse", { change: fmt(Math.abs(diff)) });
}

/** "Change" between two values as a signed percentage, or a signed difference when the base is 0. */
export function changeText(locale: string, now: number, before: number, fmt: (v: number | null) => string): string {
  const diff = now - before;
  const sign = diff > 0 ? "+" : "";
  if (!before) return `${sign}${fmt(diff)}`;
  const f = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero" });
  return f.format(diff / Math.abs(before));
}
