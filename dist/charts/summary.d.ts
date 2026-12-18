import "#bk/i18n/parts/en/charts/summary.js";
import "#bk/i18n/parts/de/charts/summary.js";
import "#bk/i18n/parts/load/charts/summary.js";
export interface SummaryPoint {
    /** The x position as text ("Oct 1, 2026", "Mon"). */
    at: string;
    value: number | null;
}
/** First, last and highest point of a series: "Visits rose from 120 to 340 between Jan and Jun. Highest: 340 (Jun)." */
export declare function trendSummary(locale: string, label: string, points: SummaryPoint[], fmt: (v: number | null) => string, better?: "up" | "down"): string;
/** Highest and lowest of named values. */
export declare function categorySummary(locale: string, label: string, items: {
    name: string;
    value: number | null;
}[], fmt: (v: number | null) => string): string;
/** The change between two values where a lower value is better (a rank): "3 better", "2 worse", "No change". */
export declare function rankChangeText(locale: string, now: number, before: number, fmt: (v: number | null) => string): string;
/** "Change" between two values as a signed percentage, or a signed difference when the base is 0. */
export declare function changeText(locale: string, now: number, before: number, fmt: (v: number | null) => string): string;
//# sourceMappingURL=summary.d.ts.map