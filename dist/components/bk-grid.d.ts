import { LitElement } from "lit";
/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). Set `cols` for a fixed column count instead.
 *
 * `ratio` gives the items of one row unequal shares: `ratio="3:2"` is a wide column beside a
 * narrower one (a chart beside its breakdown). The narrowest column is at least `min` wide; when the
 * row has no room for that, the items stack and each takes the whole width. No media query needed.
 *
 * `reversed` shows the items of a ratio row in reverse order while they stand side by side (`row-reverse` follows the
 * writing direction): the second item stands on the start side. When the items stack, the markup order stays, so a picture that comes first stands
 * above its text on a phone. The reading order and the focus order are always the markup order: use `reversed` only
 * for a change of the look, never to put the content in a different order.
 *
 * `variant="masonry"` packs items of different heights in columns with no gaps beneath short ones (mixed-ratio
 * images, cards of different length). It uses `display: grid-lanes` where the browser has it and CSS columns elsewhere
 * (the items then run down each column in order). No script lays it out. `fit`, `ratio` and `align` do not apply.
 *
 * An item can take more room (a bento grid): `data-span="2"` (up to 4) spans columns, `data-rows="2"`
 * (up to 3) spans rows. The grid counts its columns: a span never asks for more columns than the
 * row has, and with one column every item takes one cell. The items keep their order, so the order of
 * reading and of the focus is the order of the markup. Give the rows a height with `--bk-grid-row`,
 * so that an item with `data-rows="2"` is as high as two rows.
 *
 * `data-sticky` keeps an item in view while the page scrolls beside it: the inputs of a calculator next to a long
 * column of results. It sticks below the header of `<bk-shell-app>`. In one column (the items stack) it scrolls with
 * the others, so it never covers them.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components). Spacing is global:
 *   there is no per-element gap; retheme the role token or this one in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute of an instance wins over it.
 * @cssprop --bk-grid-row - Height of a row (default auto: as high as its items). A bento grid sets a length.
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
    /** Fixed number of equal columns; overrides `min`. */
    cols: number | undefined;
    /** Shares of the items of a row, for example `3:2` (up to four items). The items stack when the narrowest would get less than `min`. */
    ratio: string | undefined;
    /** `masonry`: columns of items of different heights, packed with no gaps beneath short ones. Unset (default): rows. */
    variant: "masonry" | undefined;
    /** Cross-axis alignment of the items of a row: `stretch` (default: equal heights), `start`, `center`, `end`. */
    align: "stretch" | "start" | "center" | "end" | undefined;
    /** The items stand in reverse order while they are side by side. The reading order stays the markup order. */
    reversed: boolean;
    static styles: import("lit").CSSResult;
    private internals;
    private sizes;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /**
     * Marks a grid of one, two or three columns (`:state(cols-1)` …), so the spans fit into its rows.
     * It counts as `auto-fill` does: the width and the gap against the minimum width of a column. The
     * computed track list does not do: it also holds the columns that a too wide item adds.
     */
    private countColumns;
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-grid": BkGrid;
    }
}
//# sourceMappingURL=bk-grid.d.ts.map