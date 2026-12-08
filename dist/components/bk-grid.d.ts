import { LitElement } from "lit";
/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). Set `cols` for a maximum number of columns. The grid shows at most `cols` columns, and
 * fewer (down to one) when a column would be narrower than `min`. `cols="1"` is always one column.
 * In a narrow panel (two fields side by side in an inspector), the default `min` of 240px allows only one column.
 * Set a smaller `min` there, for example `<bk-grid cols="2" min="0px">`: the grid then keeps two columns.
 *
 * `ratio` sets unequal shares for the items of one row: `ratio="3:2"` is a wide column beside a
 * narrower one (a chart beside its breakdown). The narrowest column is at least `min` wide. When the
 * row has no room for that, the items stack and each item uses the whole width. No media query is needed.
 *
 * `reversed` shows the items of a ratio row in reverse order while they are side by side (`row-reverse` follows the
 * writing direction): the second item is on the start side. When the items stack, the markup order applies, so a picture that comes first is
 * above its text on a phone. The reading order and the focus order are always the markup order. Use `reversed` only
 * to change the look, never to change the order of the content.
 *
 * `variant="masonry"` packs items of different heights in columns with no gaps beneath short ones (mixed-ratio
 * images, cards of different length). It uses `display: grid-lanes` where the browser supports it, and CSS columns in other browsers
 * (the items then run down each column in order). No script lays it out. `fit`, `ratio` and `align` do not apply.
 *
 * `variant="divided"` puts the cells in one frame, with hairlines between them: a band of features without a card for
 * each one. A line between two cells is always one hairline, also where the rows wrap. The cells have an even padding.
 * An incomplete last row leaves its empty cells blank, inside the frame. The text in the frame starts at the start
 * edge, as in a card, also in a centred band. Put plain content in the cells (a
 * `<bk-feature>`), not a container with a frame of its own.
 *
 * ```html
 * <bk-grid variant="divided" min="18rem">
 *   <bk-feature heading="Previews">…</bk-feature>
 *   <bk-feature heading="Rollbacks">…</bk-feature>
 * </bk-grid>
 * ```
 *
 * An item can use more room (a bento grid): `data-span="2"` (up to 4) spans columns, `data-rows="2"`
 * (up to 3) spans rows. The grid counts its columns: a span never needs more columns than the
 * row has, and with one column every item uses one cell. The items stay in their order, so the reading order and the focus order
 * are the markup order. Set a row height with `--bk-grid-row`,
 * so that an item with `data-rows="2"` is as high as two rows.
 *
 * `data-sticky` keeps an item in view while the page scrolls beside it: the inputs of a calculator next to a long
 * column of results. It sticks below the header of `<bk-shell-app>`. In one column (the items stack) it scrolls with
 * the others, so it never covers them.
 *
 * The gap is the only space between the items. The grid sets the block margins of its items to 0, so an item that has its own
 * offset from its neighbours in a column (a `<bk-feature>`) stays on the line of its row.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-ratio-gap - Space between the items of a `ratio` row that are side by side, for example a picture and its text (default --bk-grid-gap).
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute of an instance has priority over it.
 * @cssprop --bk-grid-row - Height of a row (default auto: as high as its items). A bento grid sets a length.
 * @cssprop --bk-grid-line - Colour of the frame and of the hairlines with `variant="divided"` (default --bk-line).
 * @cssprop --bk-grid-cell-padding - Padding of each cell with `variant="divided"` (default --bk-padding-container, else --bk-space-5).
 * @cssprop --bk-grid-radius - Corners of the frame with `variant="divided"` (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-grid-bg - Background of the frame with `variant="divided"` (default --bk-layer-base-bg).
 * @cssprop --bk-grid-sticky-top - Space above an item with `data-sticky` while it sticks (default --bk-space-4).
 *
 * @tag bk-grid
 */
export declare class BkGrid extends LitElement {
    static properties: {
        min: {
            reflect: boolean;
        };
        cols: {
            type: NumberConstructor;
            reflect: boolean;
        };
        fit: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        ratio: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
        align: {
            reflect: boolean;
        };
        reversed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Minimum column width for auto-fit, any CSS length. Default `240px`. */
    min: string | undefined;
    /** The items fill the row: with few items, each item is wider. Without it, empty columns stay. */
    fit: boolean;
    /** Maximum number of equal columns. Columns drop when each would be narrower than `min`. */
    cols: number | undefined;
    /** Shares of the items of a row, for example `3:2` (up to four items). The items stack when the narrowest item would be narrower than `min`. */
    ratio: string | undefined;
    /**
     * `masonry`: columns of items of different heights, packed with no gaps beneath short ones. `divided`: cells in one
     * frame with hairlines between them. Unset (default): rows with a gap.
     */
    variant: "masonry" | "divided" | undefined;
    /** Cross-axis alignment of the items of a row: `stretch` (default: equal heights), `start`, `center`, `end`. */
    align: "stretch" | "start" | "center" | "end" | undefined;
    /** The items are in reverse order while they are side by side. The reading order stays the markup order. */
    reversed: boolean;
    static styles: import("lit").CSSResult;
    private internals;
    private layout;
    private sizes;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /**
     * Marks a grid of one, two or three columns (`:state(cols-1)` …), so the spans fit into its rows.
     * It counts as `auto-fill` does: the width and the gap against the minimum width of a column. The
     * computed track list does not do: it also holds the columns that a too wide item adds.
     */
    private measureColumns;
    protected updated(): void;
    protected getUpdateComplete(): Promise<boolean>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-grid": BkGrid;
    }
}
//# sourceMappingURL=bk-grid.d.ts.map