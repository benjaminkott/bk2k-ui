import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/arrow-right.js";
import "../icons/set/description.js";
import "../icons/set/grid.js";
import "../icons/set/info.js";
import "../icons/set/warning.js";
export type WaterfallTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/** One step of a run: a span of time, inside its parent span. */
export interface WaterfallSpan {
    id: string;
    /** Id of the span this one runs in. Without it, the span is at the top. */
    parent?: string;
    name: string;
    /** Start, in ms from the start of the run. */
    start: number;
    /** End, in ms from the start of the run. */
    end: number;
    /** Colour of the bar by meaning (a failed step: `danger`). Default: the chart colour. */
    tone?: WaterfallTone;
    /** A second text after the name (the model, the status). */
    description?: string;
}
export interface WaterfallSelectDetail {
    span: WaterfallSpan;
}
/**
 * The steps of a run on a time line: which step runs in which, when each one starts and how long
 * it takes. A trace of an agent turn, a request through services, a build.
 *
 * ```html
 * <bk-chart-waterfall label="Agent run" .spans=${[
 *   { id: "turn", name: "Turn", start: 0, end: 4200 },
 *   { id: "s1", parent: "turn", name: "search_docs", start: 300, end: 1500 },
 *   { id: "s2", parent: "turn", name: "answer", start: 1600, end: 4200 },
 * ]}></bk-chart-waterfall>
 * ```
 *
 * - `spans`: `{ id, parent?, name, start, end, tone?, description? }`, times in ms from the start
 *   of the run. A span with a `parent` is a row under it; the rows keep the order of `spans` among
 *   their siblings. The time axis runs from 0 to the end of the last span, in round steps.
 * - Each row has the name (indented by its level), a bar from `start` to `end` and the duration
 *   ("1.2 s", "850 ms"; `Intl` in the page locale). `tone` colours a bar by meaning.
 * - It is a tree grid (WAI-ARIA APG treegrid, rows take focus): ↑ and ↓ move, → opens a row or
 *   goes to its first child, ← closes it or goes to its parent, Home and End go to the first and
 *   the last row, Enter or a click selects a row and fires `select` with `{ span }`. A click on the
 *   triangle opens or closes the row. The bar cell reads "from 0.3 s to 1.5 s".
 * - `selected` is the id of the selected row.
 *
 * Content, no surface: put it in a `<bk-card>` or `<bk-surface>`.
 *
 * @csspart grid - The tree grid.
 * @csspart row - A row (also the head row).
 * @csspart name - The name cell.
 * @csspart bar - The bar of a row.
 * @csspart duration - The duration cell.
 * @cssprop --bk-chart-waterfall-bar - Colour of the bars without a tone (default --bk-chart-single).
 * @cssprop --bk-chart-waterfall-bar-height - Height of a bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-waterfall-bar-radius - Corner radius of a bar (default --bk-radius-xs).
 * @cssprop --bk-chart-waterfall-grid - Colour of the time lines (default --bk-chart-grid).
 * @cssprop --bk-chart-waterfall-name-width - Width of the name column, a grid track (default minmax(8rem, 30%)).
 * @cssprop --bk-chart-waterfall-indent - Indentation of each level (default --bk-space-4).
 * @cssprop --bk-chart-waterfall-gap - Space between the columns (default --bk-space-3).
 * @cssprop --bk-chart-waterfall-divider - Line between rows, a border value (default hairline --bk-line).
 * @cssprop --bk-chart-waterfall-label-color - Colour of the tick labels and the durations (default --bk-chart-label).
 * @cssprop --bk-chart-waterfall-selected-bg - Background of the selected row (default --bk-selected).
 * @fires {CustomEvent<WaterfallSelectDetail>} select - A row was selected (Enter or click); `detail.span`. Bubbles.
 *
 * @tag bk-chart-waterfall
 * @keyboard ↑, ↓ - Move to the previous or next row.
 * @keyboard Home, End - Move to the first or last row.
 * @keyboard → - Expand a collapsed row; on an expanded row, move to its first child. The arrow follows the writing direction.
 * @keyboard ← - Collapse an expanded row; else move to the parent row. The arrow follows the writing direction.
 * @keyboard Enter, Space - Select the row.
 */
export declare class BkChartWaterfall extends LitElement {
    static properties: {
        spans: {
            attribute: boolean;
        };
        label: {};
        selected: {
            reflect: boolean;
        };
        closed: {
            state: boolean;
        };
        focusId: {
            state: boolean;
        };
    };
    /** The spans of the run. */
    spans: WaterfallSpan[];
    /** Accessible name of the tree grid. */
    label: string | undefined;
    /** Id of the selected span. */
    selected: string | undefined;
    private closed;
    private focusId;
    private rows;
    private visible;
    private i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    private duration;
    private toggle;
    private select;
    private moveTo;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chart-waterfall": BkChartWaterfall;
    }
}
//# sourceMappingURL=bk-chart-waterfall.d.ts.map