import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-split-grid.js";
import "#bk/i18n/parts/de/components/bk-split-grid.js";
export interface SplitGridResizeDetail {
    /** The column widths as fractions of the available space (adding up to 1), the same shape as `<bk-split>`. */
    sizes: number[];
    /** The row heights as fractions of the available space (adding up to 1); `[1]` for one row. */
    rowSizes: number[];
}
/** Detail of the `reorder` event. */
export interface SplitGridReorderDetail {
    /** The pane that moves. */
    pane: HTMLElement;
    /** Its index in `panes` before the move. */
    from: number;
    /** Its index after the move: it takes the place of the pane that it was dropped on. */
    to: number;
    /** All panes in the new order. */
    order: HTMLElement[];
}
/** Detail of the `dropoutside` event. */
export interface SplitGridDropOutsideDetail {
    /** The pane that the user drags. */
    pane: HTMLElement;
    clientX: number;
    clientY: number;
}
/** Detail of the `dragoutside` event. */
export interface SplitGridDragOutsideDetail extends SplitGridDropOutsideDetail {
    /** True once when the pointer comes back over the grid or the drag ends: remove the hover mark then. */
    inside: boolean;
}
declare const parseSizes: (v: string | null) => number[] | undefined;
/**
 * Split grid: panes of the same rank, side by side in columns and rows that fill the element, as a
 * tiling window manager shows windows (several conversations, documents or logs at once). Each pane
 * scrolls inside. The user drags the dividers between the columns. It is the two-dimensional version of
 * `<bk-split>`.
 *
 * A layout: it draws no surface. Put a container in each pane (`<bk-surface layered padding="none">`).
 * For cards on a page that scrolls (a dashboard), use `<bk-grid>` (or `<bk-sortable orientation="grid">`).
 *
 * ```html
 * <bk-split-grid min="lg" areas="a b, a c" default-sizes="3 2" stack-below="md" persist-key="review">
 *   <bk-surface layered padding="none">…</bk-surface>
 *   <bk-surface layered padding="none">…</bk-surface>
 *   <bk-surface layered padding="none">…</bk-surface>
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
 * - **Moving panes.** An element with `data-split-grid-handle` in a pane (a header) moves the pane. Drag the
 *   handle with the mouse, pen or finger: after 4 px the pane is lifted (`--bk-split-grid-drag-opacity`), a ghost
 *   with the name of the pane follows the pointer, and the pane under the pointer shows a drop mark. A press on a
 *   control in the handle (a button, a field, a link) does not start a drag, and a click without movement stays a
 *   click. The handle has `touch-action: none`: on touch the drag starts at once. Escape cancels.
 *   The release over another pane fires the cancelable `reorder` event with `detail`
 *   `{ pane, from, to, order }`: the pane takes the place of the pane that it was dropped on, and `order` contains
 *   all panes in the new order. The element does not move the nodes. The app changes its order and renders again.
 *   The sizes stay: `persist-key` keeps them per layout, not per pane, and a new order does not change the layout.
 *   While the pointer is outside the grid, `dragoutside` fires once per frame with `detail`
 *   `{ pane, clientX, clientY, inside: false }`. One `dragoutside` with `inside: true` follows when the pointer comes
 *   back or the drag ends (drop, Escape). The release outside fires `dropoutside` with `{ pane, clientX, clientY }`,
 *   for example to open the pane in a window of its own.
 *   For the keyboard, make the handle focusable (`tabindex="0"`) and give it a name. Space or Enter picks the pane up,
 *   the arrow keys, Home and End choose the place, Space or Enter drops, Escape or Tab cancels. A live region
 *   announces each step. The name of a pane is its `data-split-grid-label`, else its `aria-label`, else the text
 *   of the handle. A handle that is a native control (a button, a link) keeps its keys. Offer move commands in a
 *   menu as well: they need no drag.
 * - **Zoom.** A pane with `data-zoomed` fills the element. The other panes are hidden until the pane loses `data-zoomed`.
 * - **Motion.** Panes move to their new place when the layout or the panes change. A new pane
 *   grows in. `leave(panes)` fades panes out before the app removes them. With reduced motion there is no motion.
 *   A layout that follows a new width of the element shows at once, also when the app answers `resize` with other `areas`.
 * - Below `stack-below` px of width the panes stack in one column, each at least
 *   `--bk-split-grid-stack-min` high, and scroll.
 *
 * Give the element a height (`flex: 1` in a column, or a block size). In a `<bk-pane>` or a `<bk-panel>` it fills
 * the rest by itself. It scrolls when the panes
 * need more room than it has; while it does, its scroll area is focusable and named (a region,
 * `label`), so the keyboard can scroll it.
 *
 * i18n keys: `sortableInstructions`, `sortablePickedUp`, `sortableMoved`, `sortableDropped` and `sortableCancelled`
 * (moves of panes). `resizeColumn` and `resizeRow` (divider names, `{index}` = number of the column or the
 * row before it); override them per instance with `resize-label` and `resize-row-label`. `content` (name of the scroll area); override it with `label`.
 *
 * @slot - The panes: element children that are not `hidden`.
 * @csspart scroller - The scroll area around the panes.
 * @csspart cell - The box of one pane (moves, animates and shows the drop mark).
 * @csspart ghost - The label with the name of the pane that follows the pointer during a drag.
 * @csspart divider - Each divider between two columns or two rows (the focusable separator).
 * @cssprop --bk-split-grid-gap - Space between panes (default --bk-space-components). The dividers are in it.
 * @cssprop --bk-split-grid-inset - Space inside the edge, so the panes' shadows and rings are not cut off (default --bk-space-1).
 * @cssprop --bk-split-grid-stack-min - Smallest height of a pane while the panes stack (default 480px).
 * @cssprop --bk-split-grid-divider-color - Line of a hovered divider (default --bk-line-hover).
 * @cssprop --bk-split-grid-divider-active - Line of a divider while it is dragged or has keyboard focus (default --bk-accent-solid).
 * @cssprop --bk-split-grid-divider-width - Thickness of the line (default 3px).
 * @cssprop --bk-split-grid-divider-inset - Distance of the line from the ends of its divider (default --bk-space-5).
 * @cssprop --bk-split-grid-drag-opacity - Opacity of the pane while the user moves it (default 0.45).
 * @cssprop --bk-split-grid-drop-color - Outline of the pane that a moved pane drops on (default --bk-accent-solid).
 * @cssprop --bk-split-grid-drop-width - Thickness of that outline (default --bk-focus-width).
 * @cssprop --bk-split-grid-drop-radius - Corner radius of that outline (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-split-grid-ghost-color - Text colour of the ghost (default --bk-text).
 * @cssprop --bk-split-grid-ghost-bg - Background of the ghost (default --bk-layer-overlay-bg).
 * @cssprop --bk-split-grid-ghost-border - Border colour of the ghost (default --bk-layer-overlay-border).
 * @cssprop --bk-split-grid-ghost-shadow - Shadow of the ghost (default --bk-layer-overlay-shadow and the --bk-ring-focus halo).
 * @cssprop --bk-split-grid-ghost-radius - Corner radius of the ghost (default --bk-radius-md).
 * @cssprop --bk-split-grid-ghost-padding - Inline padding of the ghost (default --bk-space-3).
 * @cssprop --bk-split-grid-ghost-max-width - Largest width of the ghost (default --bk-measure-display). It starts at the width of the handle.
 * @cssprop --bk-split-grid-handle-cursor - Cursor over a handle (default grab).
 * @cssprop --bk-split-grid-dragging-cursor - Cursor while the user moves a pane (default grabbing).
 * @fires {CustomEvent<SplitGridReorderDetail>} reorder - Cancelable. When the user drops a pane on another pane; `detail` `{ pane, from, to, order }`. The app renders the new order.
 * @fires {CustomEvent<SplitGridDragOutsideDetail>} dragoutside - Once per frame while the user drags a pane outside the grid (`inside: false`), and once with `inside: true` when the pointer comes back or the drag ends; `detail` `{ pane, clientX, clientY, inside }`.
 * @fires {CustomEvent<SplitGridDropOutsideDetail>} dropoutside - When the user releases a dragged pane outside the grid; `detail` `{ pane, clientX, clientY }`.
 * @fires {CustomEvent<SplitGridResizeDetail>} resize - When the user moves a divider (once per frame) and when the number of columns that fit changes; `detail` `{ sizes, rowSizes }` (fractions of the available space).
 * @fires {CustomEvent<SplitGridResizeDetail>} change - When the user finishes resizing or resets the columns or the rows; `detail` `{ sizes, rowSizes }` (fractions of the available space).
 *
 * @keyboard ←, → - On a divider between columns: move it by 1 % (with Shift: 10 %), in the writing direction.
 * @keyboard ↑, ↓ - On a divider between rows: move it by 1 % (with Shift: 10 %).
 * @keyboard Home, End - On a divider: make the column or the row before it as small or as large as `min` or `min-row` allows.
 * @keyboard Space, Enter - On a focusable handle: pick the pane up, then drop it.
 * @keyboard ←, →, ↑, ↓ - With a pane picked up: choose the previous or next place (← and → in the writing direction), or the pane above or below.
 * @keyboard Home, End - With a pane picked up: choose the first or the last place.
 * @keyboard Escape, Tab - Cancel the move of a pane.
 * @a11y Each divider is a focusable `separator` (`aria-orientation` `vertical` between columns, `horizontal` between rows) with a name (`resizeColumn`, `resizeRow`) and its value in percent. While the panes scroll, the scroll area is a focusable, named `region`. A focused handle gets the instructions as `aria-description` (`sortableInstructions`), unless it has one. The shared live region announces the pick-up, each place, the drop and the cancel of a pane. The ghost is `aria-hidden`.
 *
 * @tag bk-split-grid
 */
export declare class BkSplitGrid extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        min: {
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
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        stackBelow: {
            attribute: string;
            reflect: boolean;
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
    /** Smallest width of a column, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg` (default), `xl` (`--bk-width-*`). */
    min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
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
    /** Smallest height of a row while the rows share the height, a step of the width scale: `xs` (default), `sm`, `md`, `lg`, `xl`. */
    minRow: "2xs" | "xs" | "sm" | "md" | "lg" | "xl";
    /** The panes stack in one column below this width, a step of the breakpoint scale: `sm`, `md`, `lg`, `xl` (`--bk-breakpoint-*`). Unset: never. */
    stackBelow: "sm" | "md" | "lg" | "xl" | undefined;
    /** Keeps the widths in the app state (entry `split-grid:<persist-key>:<layout>`). */
    persistKey: string | undefined;
    /** Name of the dividers, `{index}` = the column before it (default the i18n `resizeColumn`). */
    resizeLabel: string | undefined;
    /** Name of the dividers between rows, `{index}` = the row before it (default the i18n `resizeRow`). */
    resizeRowLabel: string | undefined;
    /** Accessible name of the scroll area while it scrolls (default: i18n `content`). */
    label: string | undefined;
    private scrolling;
    /** How many columns of the width of `min` fit the width; 0 until measured. */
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
    /** `min`, `min-row` and `stack-below` in px, resolved from the tokens of the scales. */
    private minPx;
    private minRowPx;
    private stackPx;
    /** Reads the steps of `min`, `min-row` and `stack-below` in px. Call it when the host resizes or a step changes. */
    private readScale;
    /** Where each pane's cell was before the panes changed; animations start there. */
    private lastBoxes;
    /** The frame in which the layout follows a new width. The panes do not glide then: the room around them already has its new size. */
    private widthFrame;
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
    private scrolls;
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
    /** The move of a pane, while it lasts (also before the pointer passed the threshold). */
    private drag;
    private panesChanged;
    private restoreFocus;
    /** The pane that an event happened in: the child of the element on its path. */
    private paneOf;
    /** The handle on the path of the event inside `pane`, unless a control lies between (it keeps its press). */
    private handleOf;
    private nameOf;
    private say;
    private cellOf;
    /** Moves the drop mark to the pane at `to` (`from`: no mark). */
    private setTarget;
    private onPaneDown;
    /** Lifts the pane: the look, the ghost, the boxes of the cells. */
    private startDrag;
    /** The boxes of the cells and of the visible area: once at the start and after a scroll, never per move. */
    private measureDrag;
    private onDragScroll;
    private onDragMove;
    /** One frame of a pointer drag: move the ghost, find the target, tell the app about the outside (unless `last`). */
    private dragFrame;
    private emitOutside;
    private onDragUp;
    private onDragCancel;
    /** Escape during a pointer drag. */
    private onDragKey;
    /** A native drag of a link or an image in a handle conflicts with the pointer drag. */
    private onNativeDrag;
    /** Ends a move. With `commit`, a drop on another pane fires `reorder` and a drop outside fires `dropoutside`. */
    private endDrag;
    /** The handle that a key or focus event comes from: a focused handle that is not a native control (it keeps its keys). */
    private keyHandle;
    private onPaneFocusIn;
    private onPaneFocusOut;
    private onPaneKey;
    /** The pane above (-1) or below (1) the one at index `at`: the nearest by the middle of its column. */
    private vertical;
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