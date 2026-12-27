import { LitElement, type PropertyValues } from "lit";
import "#bk/i18n/parts/en/components/bk-chart-bullet.js";
import "#bk/i18n/parts/de/components/bk-chart-bullet.js";
import "#bk/i18n/parts/load/components/bk-chart-bullet.js";
/** The verdict of a bullet row: the value is better or worse than the reference, or there is no verdict. */
export type ChartBulletVerdict = "better" | "worse" | "neutral";
/**
 * The verdict for a value against a reference. `better` sets which direction is good. Inside the
 * relative `neutral` range (0.1 = ±10 %) there is no verdict. With a reference of 0, only the sign counts.
 */
export declare function bulletVerdict(value: number, reference: number, better: "higher" | "lower" | undefined, neutral?: number): ChartBulletVerdict;
/**
 * One value against a reference in one row (a bullet chart). The value is a bar, and the reference is
 * a marker (a market median, a target). An optional band (p25 to p75) is a shaded range behind them.
 * After the bar, the row prints the value and the relative deviation from the reference ("+38 %").
 *
 * ```html
 * <bk-chart-bullet label="Print rate" value="0.12" reference="0.087" reference-label="market"
 *   band-from="0.07" band-to="0.11" better="higher" neutral="0.1" value-format='{"style":"percent"}'></bk-chart-bullet>
 * ```
 *
 * `better="higher"` or `better="lower"` sets a tone for the row. The bar and the deviation are
 * `success` when the value is better than the reference and `danger` when it is worse. Inside the
 * relative `neutral` range (`neutral="0.1"` is ±10 %) there is no verdict, and the bar keeps the
 * colour of a single series. Without `better` there is no verdict.
 *
 * Each row has its own scale (from `min`, default 0, to a round value a little above the largest number).
 * Rows in a list line up when the app sets the same `max` on them. The columns have fixed widths
 * (`--bk-chart-bullet-label-width`, `--bk-chart-bullet-value-width`, `--bk-chart-bullet-deviation-width`).
 *
 * This is content without a surface. Put it in a `<bk-card>` or a `<bk-surface>`, and several rows in a `<bk-stack>`.
 *
 * @tag bk-chart-bullet
 * @csspart label - The name of the row.
 * @csspart plot - The track with the band, the bar and the marker (role="img").
 * @csspart band - The band.
 * @csspart bar - The bar of the value.
 * @csspart marker - The marker of the reference.
 * @csspart value - The value after the plot.
 * @csspart deviation - The deviation from the reference.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-bullet-label-width - Width of the label column (default --bk-measure-min).
 * @cssprop --bk-chart-bullet-value-width - Minimum width of the value column (default 7ch).
 * @cssprop --bk-chart-bullet-deviation-width - Minimum width of the deviation column (default 7ch).
 * @cssprop --bk-chart-bullet-gap - Space between the columns (default --bk-space-3).
 * @cssprop --bk-chart-bullet-height - Height of the track and the marker (default --bk-chart-bar-max).
 * @cssprop --bk-chart-bullet-bar-height - Height of the bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-bullet-track - Colour of the track (default --bk-track).
 * @cssprop --bk-chart-bullet-track-radius - Corners of the track (default --bk-radius-xs).
 * @cssprop --bk-chart-bullet-band - Colour of the band (default --bk-line-mid).
 * @cssprop --bk-chart-bullet-bar - Colour of the bar without a verdict (default --bk-chart-single).
 * @cssprop --bk-chart-bullet-bar-radius - Corners at the end of the bar (default --bk-chart-bar-radius).
 * @cssprop --bk-chart-bullet-better - Colour of the bar when the value is better (default --bk-success-solid).
 * @cssprop --bk-chart-bullet-worse - Colour of the bar when the value is worse (default --bk-danger-solid).
 * @cssprop --bk-chart-bullet-marker - Colour of the marker (default --bk-chart-value).
 * @cssprop --bk-chart-bullet-marker-width - Width of the marker (default --bk-chart-line-width).
 * @cssprop --bk-chart-bullet-label-color - Colour of the label (default --bk-text).
 * @cssprop --bk-chart-bullet-value-color - Colour of the value (default --bk-chart-value).
 * @cssprop --bk-chart-bullet-deviation-color - Colour of the deviation without a verdict (default --bk-text-muted).
 * @cssprop --bk-chart-bullet-better-text - Colour of the deviation when the value is better (default --bk-success-text).
 * @cssprop --bk-chart-bullet-worse-text - Colour of the deviation when the value is worse (default --bk-danger-text).
 * @a11y The plot is an image with one tab stop. The summary of the row is its name: "Print rate 12 %, market 9 %, 38 % above". `summary` replaces it. Hover and focus show a tooltip with the value, the reference, the band and the deviation. The tone is never the only sign of the meaning: the deviation has a sign.
 */
export declare class BkChartBullet extends LitElement {
    static properties: {
        label: {};
        value: {
            type: NumberConstructor;
        };
        reference: {
            type: NumberConstructor;
        };
        referenceLabel: {
            attribute: string;
        };
        bandFrom: {
            attribute: string;
            type: NumberConstructor;
        };
        bandTo: {
            attribute: string;
            type: NumberConstructor;
        };
        bandLabel: {
            attribute: string;
        };
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        better: {
            reflect: boolean;
        };
        neutral: {
            type: NumberConstructor;
        };
        unit: {};
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
        summary: {};
    };
    /** The name of the row ("Print rate"). */
    label: string | undefined;
    /** The value of the row: the bar. */
    value: number | undefined;
    /** The value to compare with: the marker (a market median, a target). */
    reference: number | undefined;
    /** The name of the reference in the summary and the tooltip (default "Reference"). */
    referenceLabel: string | undefined;
    /** The start of the band behind the bar (for example the 25th percentile). */
    bandFrom: number | undefined;
    /** The end of the band (for example the 75th percentile). */
    bandTo: number | undefined;
    /** The name of the band in the summary and the tooltip (default "Typical range"). */
    bandLabel: string | undefined;
    /** The start of the scale (default 0, or the smallest number when it is below 0). */
    min: number | undefined;
    /** The end of the scale (default: a round value above the largest number). Set the same `max` on rows in a list. */
    max: number | undefined;
    /** Which direction is good: `higher` or `lower`. Without it, the row has no verdict. */
    better: "higher" | "lower" | undefined;
    /** The relative range around the reference without a verdict (0.1 = ±10 %). */
    neutral: number;
    /** A unit after the numbers ("ms", "per 1,000"). For percent and currencies, use `value-format`. */
    unit: string | undefined;
    /** Intl.NumberFormat options for the numbers. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    /** Replaces the generated summary (the accessible name of the plot). */
    summary: string | undefined;
    private i18n;
    private chart;
    private scale;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** The position of `v` on the scale, 0 to 1. */
    private pos;
    /** A number in the format of the row, with the unit. */
    private fmt;
    /** The relative deviation (or the difference when the reference is 0), undefined without a reference. */
    private deviation;
    /** The deviation as signed text: "+38 %", or "+3" against a reference of 0. */
    private deviationText;
    /** The verdict of the row by `better` and `neutral`. */
    get verdict(): ChartBulletVerdict;
    private referenceName;
    private bandName;
    private hasBand;
    /** "Print rate 12 %, market 9 %, 38 % above": the accessible name of the plot. */
    private summaryText;
    private showTip;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-bullet": BkChartBullet;
    }
}
//# sourceMappingURL=bk-chart-bullet.d.ts.map