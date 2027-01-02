import { BkElement } from "../internal/element.js";
/**
 * One deviation as a small bar that starts at a line in the middle: to the end for a value above 0, to the
 * start for a value below 0. The number follows the bar with its sign. It is made for a column of a table
 * (each row against the market, the plan or the month before), where the eye compares the rows.
 *
 * ```html
 * <td data-type="number"><bk-chart-deviation value="-0.27" max="0.5" better="higher" neutral="0.15"></bk-chart-deviation></td>
 * ```
 *
 * **One scale for all rows.** `max` is the deviation that fills one side. Set the same `max` on each row: the element does not
 * know the other rows. Choose a `max` that shows the usual rows well. A larger deviation fills its side and
 * has a slit near its end: the bar is cut, and the number tells the value.
 *
 * **Tone.** `better="higher"` or `better="lower"` colours the bar and the number: `success` for a good deviation,
 * `danger` for a bad one. Inside `neutral` (0.15 = ±15 %) there is no verdict. If the app has its own
 * verdict, it sets `better` only on the rows that have one.
 *
 * The element fills its cell, and the plot is never narrower than `--bk-chart-deviation-width`. For a value
 * with its own reference and a name, use `<bk-chart-bullet>`. For a change without a bar, use `<bk-delta>`.
 *
 * @tag bk-chart-deviation
 * @csspart plot - The area of the bar, with the line in the middle.
 * @csspart bar - The bar.
 * @csspart line - The line in the middle.
 * @csspart value - The number after the plot.
 * @cssprop --bk-chart-deviation-width - Smallest width of the plot (default --bk-width-2xs).
 * @cssprop --bk-chart-deviation-gap - Space between the plot and the number (default --bk-space-3).
 * @cssprop --bk-chart-deviation-height - Height of the line in the middle (default --bk-icon-sm).
 * @cssprop --bk-chart-deviation-bar-height - Height of the bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-deviation-bar-radius - Corners at the end of the bar (default --bk-chart-bar-radius).
 * @cssprop --bk-chart-deviation-value-width - Smallest width of the number (default 6ch). The plots of a column are in line while each number fits in it.
 * @cssprop --bk-chart-deviation-line - Colour of the line in the middle (default --bk-line-strong).
 * @cssprop --bk-chart-deviation-bar - Colour of the bar without a verdict (default --bk-chart-other).
 * @cssprop --bk-chart-deviation-better - Colour of a good bar (default --bk-success-solid).
 * @cssprop --bk-chart-deviation-worse - Colour of a bad bar (default --bk-danger-solid).
 * @cssprop --bk-chart-deviation-value-color - Colour of the number without a verdict (default --bk-text-muted).
 * @cssprop --bk-chart-deviation-better-text - Colour of a good number (default --bk-success-text).
 * @cssprop --bk-chart-deviation-worse-text - Colour of a bad number (default --bk-danger-text).
 * @a11y A screen reader reads the number with its sign, as text. The plot is hidden from it. The header of the column tells what the number compares. The element has no tab stop, so a table with many rows stays fast to walk through. The tone is never the only sign: the side of the bar and the sign of the number say the same.
 */
export declare class BkChartDeviation extends BkElement {
    static properties: {
        value: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        better: {};
        neutral: {
            type: NumberConstructor;
        };
        valueFormat: {
            attribute: string;
            type: ObjectConstructor;
        };
    };
    /** The deviation (−0.27 for 27 % below). Without it, the element shows "–" and no bar. */
    value: number | undefined;
    /** The deviation that fills one side (default 1, that is 100 %). Set the same `max` on all rows of a column. */
    max: number;
    /** Which direction is good: `higher` or `lower`. Without it, there is no verdict. */
    better: "higher" | "lower" | undefined;
    /** The range on both sides of 0 without a verdict, in the unit of `value` (0.15 = ±15 %). */
    neutral: number;
    /** Intl.NumberFormat options for the number (default: whole percent). The sign always shows. */
    valueFormat: Intl.NumberFormatOptions | undefined;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The verdict by `better` and `neutral`. */
    get verdict(): "better" | "worse" | "neutral";
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-deviation": BkChartDeviation;
    }
}
//# sourceMappingURL=bk-chart-deviation.d.ts.map