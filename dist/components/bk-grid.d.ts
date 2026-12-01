import { LitElement } from "lit";
/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). Set `cols` for a fixed column count instead.
 *
 * `ratio` gives the items of one row unequal shares: `ratio="3:2"` is a wide column beside a
 * narrower one (a chart beside its breakdown). The narrowest column is at least `min` wide; when the
 * row has no room for that, the items stack and each takes the whole width. No media query needed.
 *
 * `variant="masonry"` packs items of different heights in columns with no gaps beneath short ones (mixed-ratio
 * images, cards of different length). It uses `display: grid-lanes` where the browser has it and CSS columns elsewhere
 * (the items then run down each column in order). No script lays it out. `fit`, `ratio` and `align` do not apply.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components). Spacing is global:
 *   there is no per-element gap; retheme the role token or this one in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute sets it.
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
    static styles: import("lit").CSSResult;
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-grid": BkGrid;
    }
}
//# sourceMappingURL=bk-grid.d.ts.map