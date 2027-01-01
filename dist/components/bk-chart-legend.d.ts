import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-chart-legend.js";
import "#bk/i18n/parts/de/components/bk-chart-legend.js";
export interface ChartLegendItem {
    label: string;
    /** Any CSS colour. Default: the categorical slot of its position (or `slot`). */
    color?: string;
    /** Categorical slot 1–8. */
    slot?: number;
    /** A second, quieter line under the name ("12 tasks"). */
    caption?: string;
    /** A formatted figure after the name ("1,104", "92 %"), when the chart prints none itself. */
    value?: string;
    /** `hatched` stripes the swatch, as the chart draws a reserve. `dashed` breaks a line swatch, and `outlined` hollows a rect swatch, as a chart draws a comparison. */
    pattern?: "hatched" | "dashed" | "outlined";
    /** The swatch of this entry, when it differs from the `marker` of the legend (a line in a chart of bars). */
    marker?: "rect" | "line" | "dot";
    /** Makes the entry a toggle button (`aria-pressed`): `true` shows the series, and `false` hides it. Leave it out for a plain entry. */
    pressed?: boolean;
}
/** The detail of the `change` event: the entry that the user switched and its new state. */
export interface ChartLegendChangeDetail {
    index: number;
    pressed: boolean;
}
/**
 * The legend of a chart. It shows a swatch that matches the mark (a rect for bars and areas, a short line for
 * lines, a dot for points) and the series name in the text colour, never in the series colour.
 *
 * Every chart with two or more series shows a legend. The chart components render it themselves. Use this element
 * directly next to hand-built charts, or for one legend that a table of sparklines shares.
 *
 * This is content without a surface. Place it inside the container of the chart.
 *
 * ```html
 * <bk-chart-legend .items=${[{ label: "Revenue" }, { label: "Costs" }]} marker="line"></bk-chart-legend>
 * ```
 *
 * An entry with `pressed` is a toggle button. The user shows and hides its series. The legend switches
 * the entry and fires `change`. The app (or the chart) draws the series that are on. At least one toggle
 * entry stays on. The last one is `aria-disabled` and gives the reason.
 *
 * @fires {CustomEvent<ChartLegendChangeDetail>} change - The user switches a toggle entry. The detail is `{ index, pressed }`.
 * @keyboard Tab - Move to the next toggle entry.
 * @keyboard Enter, Space - Show or hide the series of the toggle entry.
 * @a11y A list named "Legend". A toggle entry is a button with `aria-pressed`; the last entry that is on is `aria-disabled` and describes the reason.
 *
 * @tag bk-chart-legend
 * @csspart list - The list of entries.
 * @csspart item - One entry.
 * @csspart swatch - The swatch of an entry.
 * @csspart value - The figure after the name of an entry.
 * @csspart caption - The second line of an entry.
 * @csspart toggle - The button of a toggle entry.
 * @cssprop --bk-chart-legend-gap - Space between entries (default --bk-space-1 --bk-space-4).
 * @cssprop --bk-chart-legend-color - Text colour (default --bk-text-muted).
 * @cssprop --bk-chart-legend-size - Text size (default --bk-text-xs).
 * @cssprop --bk-chart-legend-swatch - Swatch length (default --bk-space-3).
 * @cssprop --bk-chart-legend-value-color - Colour of the figure of an entry (default --bk-text).
 * @cssprop --bk-chart-legend-caption-color - Colour of the second line of an entry (default --bk-text-faint).
 * @cssprop --bk-chart-legend-off - Swatch colour of a toggle entry that is off (default --bk-line-mid).
 * @cssprop --bk-chart-legend-radius - Corner radius of a toggle entry (default --bk-radius-sm).
 */
export declare class BkChartLegend extends BkElement {
    static properties: {
        items: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        marker: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
    };
    /** The entries in series order. */
    items: ChartLegendItem[];
    /** Swatch shape: `rect` (bars, areas; default), `line` (lines), `dot` (points). */
    marker: "rect" | "line" | "dot";
    /** Accessible name of the list (default "Legend", translated). */
    label: string | undefined;
    private i18n;
    constructor();
    /** Switches toggle entry `i`. The last entry that is on stays on. */
    private toggleItem;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-legend": BkChartLegend;
    }
}
//# sourceMappingURL=bk-chart-legend.d.ts.map