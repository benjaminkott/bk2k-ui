import { LitElement, type PropertyValues } from "lit";
export interface TilesResizeDetail {
    /** The column widths as fractions of the available space (adding up to 1), the same shape as `<bk-split>`. */
    sizes: number[];
    /** `change` after a tile changed its span: the column span of every tile, in tile order. */
    spans?: number[];
}
export interface TilesReorderDetail {
    /** The tile that moves. */
    item: HTMLElement;
    /** Its index before the move. */
    from: number;
    /** Its index after the move: it takes the place of the tile it was dropped on. */
    to: number;
}
declare const parseSizes: (v: string | null) => number[] | undefined;
/**
 * Tiles: its children side by side in columns and rows, each a tile of the same rank, as a tiling
 * window manager shows windows (documents side by side, dashboards of equal panels).
 *
 * A layout: it draws no surface. Put a container in each tile (`<bk-surface layered padding="0">`).
 *
 * ```html
 * <bk-tiles min="360" stack-below="600" @reorder=${(e) => move(ids, e.detail.from, e.detail.to)}>
 *   <bk-surface layered padding="0" data-tiles-label="Build">…<header data-tiles-handle>Build</header>…</bk-surface>
 *   <bk-surface layered padding="0" data-tiles-label="Review">…</bk-surface>
 * </bk-tiles>
 * ```
 *
 * - **Columns.** By default a row holds as many tiles as fit at `min` px, the others move down into
 *   the next row, and all rows share the height. `cols` fixes the number of columns, `rows` the
 *   number of rows that share the height (more rows scroll). A short last row leaves its rest empty.
 * - **Areas.** `areas` arranges the tiles by a template, one row of letters per row, rows
 *   separated by commas (`"a b, a c"`: the first tile spans two rows on the left). The tiles take
 *   the letters in the order they first appear. A template with more columns than fit, or with
 *   another number of letters than tiles, falls back to the rows above.
 * - **Sizes.** The gap between two columns is a divider: drag it, or focus it and use the arrow
 *   keys (Shift: 10 %), Home and End. A double click resets the columns to `default-sizes`
 *   (equal widths without). `sizes` holds the current column widths as fractions; set it to
 *   restore them (a list of another length is ignored). Every column keeps `min` px: when the
 *   widths do not allow that, the tiles scroll sideways. `persist-key` keeps the widths in the app
 *   state, one entry per layout (`tiles:<persist-key>:<areas or column count>`).
 * - **Spans (a dashboard the user arranges).** A tile with `data-tiles-span="2"` spans two columns (at most all of
 *   them; the tiles stack as before below `stack-below`). Focus the handle of a tile and press Shift+→ to widen it by
 *   one column and Shift+← to narrow it; the menu has the same steps (Span one more column, Span one column less).
 *   The tiles write the new `data-tiles-span` onto the tile, announce it, and fire `change` with `detail.spans`.
 *   With `persist-key` and an `id` (or `data-tiles-id`) on each tile, the spans are kept in the app state (entry
 *   `tiles:<persist-key>:spans`) and applied again on load. `reset()` goes back to the spans and the column widths of
 *   the markup and removes the stored entries. The order is the app's: it handles `reorder`, so it keeps the order itself.
 * - **Zoom.** A tile with `data-zoomed` fills the tiles; the others hide until it loses it.
 * - **Moving tiles.** An element with `data-tiles-handle` in a tile moves it (a header; also in
 *   the shadow DOM of the tile's content). Drag the handle onto another tile, or focus the handle
 *   and press Space or Enter, the arrow keys to choose the place, Space or Enter to drop, Escape to
 *   cancel. The tile takes the place of the tile it lands on. A field in the handle keeps its
 *   text selection. The element does not move the node: the cancelable `reorder` event tells the
 *   app, which changes its order and renders again. A live region announces each step; a tile's
 *   name there is its `data-tiles-label`, else its `aria-label`. A drag that does not come from a
 *   handle (a file, an item from another list) passes through to the page.
 * - **Menu (no dragging needed).** A click or tap on a handle (no movement), or the ContextMenu key or
 *   Shift+F10 on it, opens a menu: Move up, Move down, Move earlier, Move later, and Wider and Narrower
 *   (the column of the tile grows or shrinks by 10 %, at the cost of its neighbour). Steps that do not
 *   apply are disabled. The moves fire the same `reorder` event and announcement as the keyboard.
 * - **Motion.** Tiles glide to their new place when the tiles change, a new tile grows in.
 *   `leave(tiles)` fades tiles out before the app removes them. No motion with reduced motion.
 * - Below `stack-below` px of width the tiles stack in one column, each at least
 *   `--bk-tiles-stack-min` high, and scroll.
 *
 * Give the element a height (`flex: 1` in a column, or a block size). It scrolls when the tiles
 * need more room than it has; while it does, its scroll area is focusable and named (a region,
 * `label`), so the keyboard can scroll it.
 *
 * i18n keys: `resizeColumn` (divider name, `{index}` = number of the column before it), and the
 * `sortable*` keys for moving tiles; override the divider name per instance with `resize-label`.
 *
 * @slot - The tiles: element children that are not `hidden`.
 * @csspart scroller - The scroll area around the tiles.
 * @csspart cell - The box of one tile (moves, animates and shows the drop target).
 * @csspart divider - Each divider between two columns (the focusable separator).
 * @cssprop --bk-tiles-gap - Space between tiles (default --bk-space-components). The dividers lie in it.
 * @cssprop --bk-tiles-inset - Space inside the edge, so the tiles' shadows and rings are not cut off (default --bk-space-1).
 * @cssprop --bk-tiles-stack-min - Smallest height of a tile while the tiles stack (default 480px).
 * @cssprop --bk-tiles-divider-color - Line of a hovered divider (default --bk-line-hover).
 * @cssprop --bk-tiles-divider-active - Line of a divider while it is dragged or has keyboard focus (default --bk-accent-solid).
 * @cssprop --bk-tiles-divider-width - Thickness of the line (default 3px).
 * @cssprop --bk-tiles-divider-inset - Distance of the line from the top and the bottom (default --bk-space-5).
 * @cssprop --bk-tiles-drop-color - Outline of the tile a dragged tile would land on (default --bk-accent-solid).
 * @cssprop --bk-tiles-drop-width - Thickness of that outline (default 2px).
 * @cssprop --bk-tiles-dragging-opacity - Opacity of the tile while it is moved (default 0.45).
 * @fires resize - When the user moves a divider (once per frame) and when the number of columns that fit changes; `detail` `{ sizes }` (fractions of the available space).
 * @fires change - When the user finished resizing or reset the columns; `detail` `{ sizes }` (fractions of the available space).
 * @fires reorder - Cancelable, bubbles. When a tile is dropped on the place of another; `detail` `{ item, from, to }`.
 *
 * @tag bk-tiles
 */
export declare class BkTiles extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        min: {
            type: NumberConstructor;
            reflect: boolean;
        };
        cols: {
            type: NumberConstructor;
            reflect: boolean;
        };
        rows: {
            type: NumberConstructor;
            reflect: boolean;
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
        stackBelow: {
            type: NumberConstructor;
            attribute: string;
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
        resizeLabel: {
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
        message: {
            state: boolean;
        };
        moves: {
            state: boolean;
        };
    };
    /** Narrowest a column gets, in px. Default 320. */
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
    /** Below this width in px the tiles stack in one column. Default 0 (never). */
    stackBelow: number;
    /** Keeps the widths in the app state (entry `tiles:<persist-key>:<layout>`). */
    persistKey: string | undefined;
    /** Name of the dividers, `{index}` = the column before it (default the i18n `resizeColumn`). */
    resizeLabel: string | undefined;
    /** Accessible name of the scroll area while it scrolls (default: i18n `content`). */
    label: string | undefined;
    private scrolling;
    /** How many columns of `min` px fit the width; 0 until measured. */
    fit: number;
    private fr;
    private message;
    /** The entries of the handle menu, set when it opens. */
    private moves;
    private menuName;
    /** The span each tile had in the markup (by its key), to go back to. */
    private authoredSpans;
    private spansRestored;
    private storedSpans;
    private i18n;
    private stored;
    /** Width of the element, measured by the resize observer. */
    private width;
    /** The gap between columns in px, measured with the width. */
    private gapPx;
    /** Where each tile's cell was before the tiles changed; animations start there. */
    private lastBoxes;
    /** A divider drag, while it lasts. */
    private resizing;
    /** The tile being moved, with the pointer (`drag`) or the keyboard (`lifted`). */
    private drag;
    constructor();
    /** The tiles: element children that are not hidden. */
    get tiles(): HTMLElement[];
    private get zoomedTile();
    private get stacked();
    /** The template's rows, when it applies to the tiles and the width. */
    private get template();
    private letters;
    /** The number of columns in use. */
    get columnCount(): number;
    private get layoutKey();
    private get defaults();
    private mutations;
    private sizer;
    /** The grid changes size with its tiles: that may start or end the scrolling. */
    private gridSizer;
    private measure;
    protected firstUpdated(): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Watches `data-zoomed` and `hidden` on the tiles themselves. */
    private tileObserver;
    private observeTiles;
    /** The order and the set of tiles last rendered, to tell when they changed. */
    private shown;
    private shownZoom;
    private shownCols;
    protected willUpdate(changed: PropertyValues<this>): void;
    /** The key of a tile in the stored spans: `data-tiles-id`, else its `id`. */
    private tileKey;
    /** The column span of a tile: `data-tiles-span`, at most the columns in use. */
    private spanOf;
    /** Remembers the markup's spans, then applies the stored ones (once for each `persist-key`). */
    private restoreSpans;
    /** Goes back to the spans and the column widths of the markup, and removes what was stored. */
    reset(): void;
    protected updated(): void;
    /** The rendered cells with their tiles. */
    private cells;
    private boxes;
    /**
     * Fades the given tiles out. Await it before you remove them, so they leave with motion; resolves
     * at once with reduced motion. Should a tile stay after all, it shows again after a moment.
     */
    leave(tiles: Element[]): Promise<void>;
    private emitSizes;
    /** Changes the column span of a tile by `dir` columns: writes it, keeps it, announces it, fires `change`. */
    private spanTile;
    /** Ends a change of the widths by the user: keep them, reflect them into `sizes`, fire `change`. */
    private commit;
    /** The room the columns share, in px. */
    private get room();
    /** Bounds of the column before divider i, as fractions: each of the pair keeps `min` (or half the pair). */
    private bounds;
    private setBorder;
    private onDividerDown;
    private onDividerKey;
    private onDividerReset;
    private dividerLabel;
    /** The tile an event happened in (the slotted child on its path). */
    private tileOf;
    /** The handle on the event's path inside its tile, unless a field lies between (it keeps its text selection). */
    private handleOf;
    private nameOf;
    private announce;
    /** A press on a handle makes it draggable (a press on a field in it does not). */
    private onPointerDown;
    private onDragStart;
    private onDragOver;
    private onDrop;
    private onDragEnd;
    /** Ends a move; with `commit` a changed place fires `reorder`. */
    private finish;
    /** The column index of tile `at` in the layout. */
    private columnOf;
    /** Grows (`dir` 1) or shrinks (-1) the column of a tile by 10 % at the cost of its neighbour. */
    private resizeColumn;
    /** The steps that apply to the tile at index `at`. */
    private movesOf;
    /** Moves a tile to index `to` like a keyboard drop: `reorder`, announcement, and the focus stays with the tile's handle. */
    private moveTile;
    private menuHandle;
    private openMenu;
    /** A click on a handle (a drag ends without one; keyboard clicks have `detail` 0) opens the menu. */
    private onClick;
    /** The handle a key event comes from: the handle itself, or the focused control inside its own shadow root. */
    private keyHandle;
    private onKeydown;
    /** The tile above (-1) or below (1) the one at index `at`: the nearest by the middle of its column. */
    private vertical;
    private onFocusIn;
    private onFocusOut;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tiles": BkTiles;
    }
}
export {};
//# sourceMappingURL=bk-tiles.d.ts.map