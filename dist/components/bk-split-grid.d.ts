import { LitElement, type PropertyValues } from "lit";
export interface SplitGridResizeDetail {
    /** The column widths as fractions of the available space (adding up to 1), the same shape as `<bk-split>`. */
    sizes: number[];
    /** The row heights as fractions of the available space (adding up to 1); `[1]` for one row. */
    rowSizes: number[];
}
declare const parseSizes: (v: string | null) => number[] | undefined;
/**
 * Split grid: panes of the same rank, side by side in columns and rows that fill the element, as a
 * tiling window manager shows windows (several conversations, documents or logs at once). Each pane
 * scrolls inside. The user drags the dividers between the columns. It is the two-dimensional version of
 * `<bk-split>`.
 *
 * A layout: it draws no surface. Put a container in each pane (`<bk-surface layered padding="0">`).
 * For cards on a page that scrolls (a dashboard), use `<bk-grid>` (or `<bk-sortable orientation="grid">`).
 *
 * ```html
 * <bk-split-grid min="360" areas="a b, a c" default-sizes="3 2" stack-below="640" persist-key="review">
 *   <bk-surface layered padding="0">…</bk-surface>
 *   <bk-surface layered padding="0">…</bk-surface>
 *   <bk-surface layered padding="0">…</bk-surface>
 * </bk-split-grid>
 * ```
 *
 * - **Columns.** By default a row contains as many panes as fit at `min` px, the other panes move into
 *   the next row, and all rows share the height. `cols` sets the number of columns, `rows` the
 *   number of rows that share the height (more rows scroll). A short last row leaves the rest of the row empty.
 * - **Areas.** `areas` arranges the panes by a template, one row of letters per row, rows
 *   separated by commas (`"a b, a c"`: the first pane spans two rows on the left). The letters match
 *   the panes in the order of their first appearance. A template with more columns than fit, or with a different number
 *   of letters than panes, is not used: the layout of rows above applies instead. To offer layouts, the app
 *   sets `areas` (or `cols`) from a `bk-segmented`.
 * - **Sizes.** The gap between two panes is a divider, between columns and between rows. It runs only
 *   where two panes meet: in `"a a, b c"` the line between the columns stops at `a`. Drag it, or
 *   focus it and use the arrow keys (Shift: 10 %), Home and End. A double click resets the
 *   columns to `default-sizes` and the rows to `default-row-sizes` (equal sizes without them). `sizes`
 *   and `row-sizes` contain the current sizes as fractions. Set them to restore sizes (the grid ignores a list of
 *   another length). Every column is at least `min` px wide and every row at least `min-row` px high. When the
 *   sizes do not allow that, the panes scroll. Rows are resizable while they share the height
 *   (no `rows`, or `rows` equal to the number of rows). `persist-key` saves the sizes in the app
 *   state, one entry per layout (`split-grid:<persist-key>:<areas or column count>`, `…:rows:<rows>`).
 * - **Zoom.** A pane with `data-zoomed` fills the element. The other panes are hidden until the pane loses `data-zoomed`.
 * - **Motion.** Panes move to their new place when the layout or the panes change. A new pane
 *   grows in. `leave(panes)` fades panes out before the app removes them. With reduced motion there is no motion.
 * - Below `stack-below` px of width the panes stack in one column, each at least
 *   `--bk-split-grid-stack-min` high, and scroll.
 *
 * Give the element a height (`flex: 1` in a column, or a block size). In a `<bk-pane>` or a `<bk-panel>` it fills
 * the rest by itself. It scrolls when the panes
 * need more room than it has; while it does, its scroll area is focusable and named (a region,
 * `label`), so the keyboard can scroll it.
 *
 * i18n keys: `resizeColumn` and `resizeRow` (divider names, `{index}` = number of the column or the
 * row before it); override them per instance with `resize-label` and `resize-row-label`. `content` (name of the scroll area); override it with `label`.
 *
 * @slot - The panes: element children that are not `hidden`.
 * @csspart scroller - The scroll area around the panes.
 * @csspart cell - The box of one pane (moves and animates).
 * @csspart divider - Each divider between two columns or two rows (the focusable separator).
 * @cssprop --bk-split-grid-gap - Space between panes (default --bk-space-components). The dividers are in it.
 * @cssprop --bk-split-grid-inset - Space inside the edge, so the panes' shadows and rings are not cut off (default --bk-space-1).
 * @cssprop --bk-split-grid-stack-min - Smallest height of a pane while the panes stack (default 480px).
 * @cssprop --bk-split-grid-divider-color - Line of a hovered divider (default --bk-line-hover).
 * @cssprop --bk-split-grid-divider-active - Line of a divider while it is dragged or has keyboard focus (default --bk-accent-solid).
 * @cssprop --bk-split-grid-divider-width - Thickness of the line (default 3px).
 * @cssprop --bk-split-grid-divider-inset - Distance of the line from the ends of its divider (default --bk-space-5).
 * @fires {CustomEvent<SplitGridResizeDetail>} resize - When the user moves a divider (once per frame) and when the number of columns that fit changes; `detail` `{ sizes, rowSizes }` (fractions of the available space).
 * @fires {CustomEvent<SplitGridResizeDetail>} change - When the user finishes resizing or resets the columns or the rows; `detail` `{ sizes, rowSizes }` (fractions of the available space).
 *
 * @keyboard ←, → - On a divider between columns: move it by 1 % (with Shift: 10 %), in the writing direction.
 * @keyboard ↑, ↓ - On a divider between rows: move it by 1 % (with Shift: 10 %).
 * @keyboard Home, End - On a divider: make the column or the row before it as small or as large as `min` or `min-row` allows.
 * @a11y Each divider is a focusable `separator` (`aria-orientation` `vertical` between columns, `horizontal` between rows) with a name (`resizeColumn`, `resizeRow`) and its value in percent. While the panes scroll, the scroll area is a focusable, named `region`.
 *
 * @tag bk-split-grid
 */
export declare class BkSplitGrid extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        min: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        cols: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        rows: {
            type: NumberConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        areas: {
            reflect: boolean;
        };
        sizes: {
            converter: {
                fromAttribute: typeof parseSizes;
                toAttribute: (v: number[] | undefined) => string | undefined;
            };
        };
        defaultSizes: {
            attribute: string;
            converter: {
                fromAttribute: typeof parseSizes;
            };
        };
        rowSizes: {
            attribute: string;
            converter: {
                fromAttribute: typeof parseSizes;
                toAttribute: (v: number[] | undefined) => string | undefined;
            };
        };
        defaultRowSizes: {
            attribute: string;
            converter: {
                fromAttribute: typeof parseSizes;
            };
        };
        minRow: {
            type: NumberConstructor;
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        stackBelow: {
            type: NumberConstructor;
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        persistKey: {
            attribute: string;
        };
        resizeLabel: {
            attribute: string;
        };
        resizeRowLabel: {
            attribute: string;
        };
        label: {};
        scrolling: {
            state: boolean;
        };
        fit: {
            state: boolean;
        };
        fr: {
            state: boolean;
        };
        rfr: {
            state: boolean;
        };
    };
    /** Smallest width of a column, in px. Default 320. */
    min: number;
    /** Number of columns; 0 (default) fits as many as `min` allows. */
    cols: number;
    /** Number of rows that share the height; 0 (default) lets all rows share it. */
    rows: number;
    /** A layout template: one row of letters per row, rows separated by commas ("a b, a c"). */
    areas: string | undefined;
    /** The column widths as fractions; after the user resizes, the current ones. */
    sizes: number[] | undefined;
    /** The widths a double click on a divider goes back to (default equal widths). */
    defaultSizes: number[] | undefined;
    /** The row heights as fractions; after the user resizes, the current ones. */
    rowSizes: number[] | undefined;
    /** The heights a double click on a divider between rows goes back to (default equal heights). */
    defaultRowSizes: number[] | undefined;
    /** Smallest height of a row while the rows share the height, in px. Default 160. */
    minRow: number;
    /** Below this width in px the panes stack in one column. Default 0 (never). */
    stackBelow: number;
    /** Keeps the widths in the app state (entry `split-grid:<persist-key>:<layout>`). */
    persistKey: string | undefined;
    /** Name of the dividers, `{index}` = the column before it (default the i18n `resizeColumn`). */
    resizeLabel: string | undefined;
    /** Name of the dividers between rows, `{index}` = the row before it (default the i18n `resizeRow`). */
    resizeRowLabel: string | undefined;
    /** Accessible name of the scroll area while it scrolls (default: i18n `content`). */
    label: string | undefined;
    private scrolling;
    /** How many columns of `min` px fit the width; 0 until measured. */
    fit: number;
    private fr;
    private rfr;
    private i18n;
    private stored;
    private storedRows;
    /** Width of the element, measured by the resize observer. */
    private width;
    /** The gap between columns in px, measured with the width. */
    private gapPx;
    /** Where each pane's cell was before the panes changed; animations start there. */
    private lastBoxes;
    /** A divider drag, while it lasts. */
    private resizing;
    constructor();
    /** The panes: element children that are not hidden. */
    get panes(): HTMLElement[];
    private get zoomedPane();
    private get stacked();
    /** The template's rows, when it applies to the panes and the width. */
    private get template();
    private letters;
    /** The number of columns in use. */
    get columnCount(): number;
    /** The number of rows in use. */
    get rowCount(): number;
    /** The rows share the height (and so can be resized): no `rows`, or `rows` equal to the rows in use. */
    private get rowsShare();
    /** The pane index in each cell of the layout (-1: empty), or null while one pane fills it. */
    private get matrix();
    /** The dividers: each boundary between two tracks, in runs where two different panes meet. */
    private segments;
    private get layoutKey();
    private defaults;
    private mutations;
    private sizer;
    /** Height of the grid, measured by its resize observer (the room of the rows). */
    private gridHeight;
    /** The grid changes size with its panes: that can start or end the scrolling. */
    private gridSizer;
    private measure;
    protected firstUpdated(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Watches `data-zoomed` and `hidden` on the panes themselves. */
    private paneObserver;
    private observePanes;
    /** The order and the set of panes last rendered, to tell when they changed. */
    private shown;
    private shownZoom;
    private shownCols;
    private shownRows;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(): void;
    /** The rendered cells with their panes. */
    private cells;
    private boxes;
    /**
     * Fades the given panes out. Await it before you remove the panes, so they leave with motion. It resolves
     * at once with reduced motion. If a pane stays, it shows again after a moment.
     */
    leave(panes: Element[]): Promise<void>;
    private emitSizes;
    /** Ends a change of the sizes by the user: keep them, reflect them into `sizes` or `row-sizes`, fire `change`. */
    private commit;
    private tracks;
    /** The room the tracks of `axis` share, in px. */
    private room;
    /** Bounds of the track before divider i, as fractions: each of the pair keeps its minimum (or half the pair). */
    private bounds;
    private setBorder;
    private dividerOf;
    private onDividerDown;
    private onDividerKey;
    private onDividerReset;
    private dividerLabel;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-split-grid": BkSplitGrid;
    }
}
export {};
//# sourceMappingURL=bk-split-grid.d.ts.map