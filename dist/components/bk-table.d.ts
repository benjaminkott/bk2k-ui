import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
export type TableSortDir = "asc" | "desc";
/** Detail of the `sort` event: the column key and the direction the user asks for. */
export type TableSortDetail = {
    key: string;
    dir: TableSortDir;
};
/**
 * A data table: wraps a native `<table>` and styles it, so the semantics, the markup and the
 * accessibility of the platform stay (`<caption>`, `<th scope>`, `<thead>`/`<tbody>`/`<tfoot>`).
 *
 * ```html
 * <bk-table density="compact">
 *   <table>
 *     <caption>Endpoints</caption>
 *     <thead><tr><th scope="col">Endpoint</th><th scope="col" data-type="number">p95</th></tr></thead>
 *     <tbody><tr><td>/v1/deployments</td><td data-type="number">48 ms</td></tr></tbody>
 *   </table>
 * </bk-table>
 * ```
 *
 * - `data-type="number"` on a cell aligns it to the end with tabular figures.
 * - `aria-selected="true"` on a body row shows it selected.
 * - `variant`: `line` (default, a hairline under each row), `striped` (alternating rows), `grid`
 *   (hairlines between columns too).
 * - `density` sets the row padding from `--bk-row-pad-compact|default|comfortable`.
 * - A wide table scrolls sideways inside the element. While it overflows, the element is a
 *   focusable, named region (from `label`, else the caption), so the keyboard can scroll it.
 * - `sticky-header` keeps the header row in view while the table scrolls vertically; give the
 *   element a height (`max-block-size`, or fill a `<bk-pane>`).
 * - `hover-rows` shows the row under the pointer (for rows that open or select something).
 *
 * **Sorting.** With `sortable`, every header cell with `data-sort="<key>"` becomes a sort button
 * (the WAI-ARIA APG sortable table): the element puts the cell content into a native `<button>`
 * (or uses a `<button>` the cell already has) and adds an arrow icon. `sort-key` and `sort-dir`
 * (`asc`, `desc`) hold the state; the sorted column gets `aria-sort`. A click (or Enter, Space)
 * fires a cancelable `sort` event with `detail` `{ key, dir }`: the same key flips the direction,
 * a new key starts with `data-sort-dir` of the cell (default `asc`). Unless cancelled, `sort-key`
 * and `sort-dir` take the new values.
 *
 * The element does not reorder the rows: the app owns the data (it often sorts on the server, or
 * pages through it), so it sorts in the `sort` handler and renders the rows again.
 *
 * ```html
 * <bk-table sortable sort-key="name">
 *   <table>
 *     <thead><tr><th scope="col" data-sort="name">Name</th><th scope="col" data-sort="size" data-sort-dir="desc" data-type="number">Size</th></tr></thead>
 *     ...
 *   </table>
 * </bk-table>
 * ```
 *
 * Content without a surface: put it in a `<bk-card>` or `<bk-surface>` for a frame.
 *
 * @slot - The native `<table>`.
 * @csspart scroller - The scroll container around the table.
 * @cssprop --bk-table-font-size - Font size (default --bk-type-small).
 * @cssprop --bk-table-fg - Text colour (default --bk-text).
 * @cssprop --bk-table-cell-pad-block - Block padding of the cells (default from `density`: --bk-row-pad-*).
 * @cssprop --bk-table-cell-pad-inline - Inline padding of the cells (default --bk-space-3).
 * @cssprop --bk-table-border - Row (and in `grid` column) hairlines (default --bk-line).
 * @cssprop --bk-table-border-strong - Line above the footer (default --bk-line-strong).
 * @cssprop --bk-table-head-fg - Header text colour (default --bk-text-muted).
 * @cssprop --bk-table-head-weight - Header font weight (default --bk-weight-medium).
 * @cssprop --bk-table-head-size - Header font size (default: --bk-group-label-size, else the table size).
 * @cssprop --bk-table-head-leading - Header line height (default --bk-leading-heading).
 * @cssprop --bk-table-head-bg - Header background (default transparent; --bk-layer-sticky-bg with `sticky-header`).
 * @cssprop --bk-table-row-head-weight - Weight of `<th>` in body rows (default --bk-weight-medium).
 * @cssprop --bk-table-caption-fg - Caption colour (default --bk-text-muted).
 * @cssprop --bk-table-caption-gap - Space under the caption (default --bk-space-2).
 * @cssprop --bk-table-stripe - Background of every other row in `striped` (default --bk-hover).
 * @cssprop --bk-table-selected - Background of rows with `aria-selected="true"` (default --bk-selected).
 * @cssprop --bk-table-row-hover - Overlay of the row under the pointer with `hover-rows` (default --bk-hover).
 * @cssprop --bk-table-sort-gap - Space between a sort label and its icon (default --bk-space-1).
 * @cssprop --bk-table-sort-pad - Inline padding of a sort button, given back by a negative margin (default --bk-space-1).
 * @cssprop --bk-table-sort-radius - Corner radius of a sort button (default --bk-radius-xs).
 * @cssprop --bk-table-sort-hover - Sort button background on hover (default --bk-hover).
 * @cssprop --bk-table-sort-active-fg - Text colour of the sorted column and of a hovered sort button (default --bk-text).
 * @cssprop --bk-table-sort-icon-fg - Icon colour of unsorted columns (default --bk-text-faint; the sorted column: its text colour).
 * @cssprop --bk-table-sort-icon-size - Size of the sort icon (default --bk-icon-sm).
 * @fires sort - A sortable header was activated; `detail` is `{ key, dir }`. Bubbles, composed, cancelable: `preventDefault()` keeps `sort-key` and `sort-dir`.
 *
 * @tag bk-table
 */
export declare class BkTable extends LitElement {
    static properties: {
        variant: {
            reflect: boolean;
        };
        density: {
            reflect: boolean;
        };
        stickyHeader: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        hoverRows: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        sortable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        sortKey: {
            reflect: boolean;
            attribute: string;
        };
        sortDir: {
            reflect: boolean;
            attribute: string;
        };
        label: {};
        scrolling: {
            state: boolean;
        };
    };
    /** `line` (default), `striped` or `grid`. */
    variant: "line" | "striped" | "grid";
    /** Row padding: `compact`, `default`, `comfortable`. */
    density: "compact" | "default" | "comfortable";
    /** Keeps the header row in view while the table scrolls vertically (needs a height on the element). */
    stickyHeader: boolean;
    /** Shows a hover background on body rows. */
    hoverRows: boolean;
    /** Turns header cells with `data-sort` into sort buttons. */
    sortable: boolean;
    /** The `data-sort` key of the sorted column (none: unsorted). */
    sortKey: string | undefined;
    /** Direction of the sorted column: `asc` (default) or `desc`. */
    sortDir: TableSortDir;
    /** Name of the scroll region while the table overflows (default: the caption, else i18n `table`). */
    label: string | undefined;
    private scrolling;
    private i18n;
    private sizes;
    private observedTable;
    /** Re-applies the sort buttons when the app renders the header again. */
    private heads;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(changed: PropertyValues): void;
    private observe;
    /** Header cells that sort (only in the own table's head, never in a nested table). */
    private get sortHeaders();
    /** Puts a sort button with its icon into each sortable header cell and sets `aria-sort` (light DOM: after updates only). */
    private syncSort;
    private onClick;
    private measure;
    private get regionName();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-table": BkTable;
    }
}
//# sourceMappingURL=bk-table.d.ts.map