import { LitElement } from "lit";
export interface ChartLegendItem {
    label: string;
    /** Any CSS colour; default the categorical slot of its position (or `slot`). */
    color?: string;
    /** Categorical slot 1–8. */
    slot?: number;
    /** A second, quieter line under the name ("12 tasks"). */
    caption?: string;
    /** A formatted figure after the name ("1,104", "92 %"), when the chart prints none itself. */
    value?: string;
    /** `hatched` stripes the swatch, as the chart draws a reserve; `dashed` breaks a line swatch and `outlined` hollows a rect swatch, as a chart draws a comparison. */
    pattern?: "hatched" | "dashed" | "outlined";
    /** Makes the entry a toggle button (`aria-pressed`): `true` shows the series, `false` hides it. Leave it out for a plain entry. */
    pressed?: boolean;
}
/** The detail of the `change` event: the entry that the user switched and its new state. */
export interface ChartLegendChangeDetail {
    index: number;
    pressed: boolean;
}
/**
 * The legend of a chart: a swatch that mirrors the mark (a rect for bars and areas, a short line for
 * lines, a dot for points) and the series name in text ink, never in the series colour.
 *
 * Every chart with two or more series shows one; the chart components render it themselves, use it
 * directly next to hand-built charts or for one legend shared by a table of sparklines.
 *
 * Content, no surface: place it inside the container that holds the chart.
 *
 * ```html
 * <bk-chart-legend .items=${[{ label: "Revenue" }, { label: "Costs" }]} marker="line"></bk-chart-legend>
 * ```
 *
 * An entry with `pressed` is a toggle button: the user shows and hides its series. The legend switches
 * the entry and fires `change`; the app (or the chart) draws the series that are on. At least one toggle
 * entry stays on: the last one is `aria-disabled` and says why.
 *
 * @fires {CustomEvent<ChartLegendChangeDetail>} change - The user switched a toggle entry. Detail `{ index, pressed }`.
 * @keyboard Tab - Move to the next toggle entry.
 * @keyboard Enter, Space - Show or hide the series of the toggle entry.
 * @a11y A list named "Legend". A toggle entry is a button with `aria-pressed`; the last entry that is on is `aria-disabled` and describes the reason.
 *
 * @tag bk-chart-legend
 * @csspart list - The list of entries.
 * @csspart item - One entry.
 * @csspart swatch - The swatch of an entry.
 * @csspart value - The figure after an entry's name.
 * @csspart caption - The second line of an entry.
 * @csspart toggle - The button of a toggle entry.
 * @cssprop --bk-chart-legend-gap - Space between entries (default --bk-space-1 --bk-space-4).
 * @cssprop --bk-chart-legend-color - Text colour (default --bk-text-muted).
 * @cssprop --bk-chart-legend-size - Text size (default --bk-text-xs).
 * @cssprop --bk-chart-legend-swatch - Swatch length (default --bk-space-3).
 * @cssprop --bk-chart-legend-value-color - Colour of an entry's figure (default --bk-text).
 * @cssprop --bk-chart-legend-caption-color - Colour of the second line of an entry (default --bk-text-faint).
 * @cssprop --bk-chart-legend-off - Swatch colour of a toggle entry that is off (default --bk-line-mid).
 * @cssprop --bk-chart-legend-radius - Corner radius of a toggle entry (default --bk-radius-sm).
 */
export declare class BkChartLegend extends LitElement {
    static properties: {
        items: {
            attribute: boolean;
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
    /** Switches toggle entry `i`; the last entry that is on stays on. */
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