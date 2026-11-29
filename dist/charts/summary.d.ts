export interface SummaryPoint {
    /** The x position as text ("Oct 1, 2026", "Mon"). */
    at: string;
    value: number | null;
}
/** First, last and highest point of a series: "Visits rose from 120 to 340 between Jan and Jun. Highest: 340 (Jun)." */
export declare function trendSummary(locale: string, label: string, points: SummaryPoint[], fmt: (v: number | null) => string): string;
/** Highest and lowest of named values. */
export declare function categorySummary(locale: string, label: string, items: {
    name: string;
    value: number | null;
}[], fmt: (v: number | null) => string): string;
/** "Change" between two values as a signed percentage, or a signed difference when the base is 0. */
export declare function changeText(locale: string, now: number, before: number, fmt: (v: number | null) => string): string;
//# sourceMappingURL=summary.d.ts.map