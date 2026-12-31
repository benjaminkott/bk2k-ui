import { BkElement } from "../internal/element.js";
/**
 * Responsive grid. By default it fits as many columns as there is room for, each at least `min`
 * wide (no media queries needed). With few items, they fill the row. Set `cols` for a maximum number of columns. The grid shows at most `cols` columns, and
 * fewer (down to one) when a column would be narrower than `min`. `cols="1"` is always one column.
 * A grid containing only text-box fields uses the field minimum automatically (half --bk-width-panel).
 * Fields in each row share their label, control and message tracks, so long labels and hints need no height
 * corrections. A single column keeps the natural field layout. Mixed content keeps the ordinary grid minimum.
 * `min` and --bk-grid-min still override the minimum; `label-position="start"`, `ratio` and `variant` keep
 * their own layout.
 *
 * Other content selects its minimum too. A grid of only cards uses the card minimum (three columns in a page),
 * a grid of only `bk-feature` items the feature minimum, and a grid of only `bk-stat` items the stat minimum. A `ratio` row of a picture beside text is a media row:
 * its narrowest column is at least as wide as a panel, and the text is centred on the picture. Set `min` or `align` only
 * for a deliberate other layout.
 *
 * Comparable cards share header, body and footer tracks within each row, so a long heading does not
 * move the neighbouring body out of alignment. This applies to direct cards with all three regions,
 * without media, eyebrow, spans or padding="none", in the default stretch grid. In a single column,
 * or with ratio, variant or another alignment, each card keeps its natural layout.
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
 * (the items then run down each column in order). No script lays it out. `ratio` and `align` do not apply.
 *
 * `variant="divided"` puts the cells in one frame, with hairlines between them: a band of features without a card for
 * each one. A line between two cells is always one hairline, also where the rows wrap. The cells have an even padding.
 * An incomplete last row leaves its empty cells blank, inside the frame. The text in the frame starts at the start
 * edge, as in a card, also in a centred band. Put plain content in the cells (a
 * `<bk-feature>`), not a container with a frame of its own.
 *
 * ```html
 * <bk-grid variant="divided" min="lg">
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
 * the others, so it never covers them. An item that is higher than the visible area scrolls until its end shows, and
 * sticks there.
 *
 * `data-sticky="always"` keeps the item in view also in one column: the live preview of a form. Put it first in the
 * markup, so it is above the fields on a narrow screen, and set `reversed`, so it is at the end on a wide one. There it
 * sticks directly below the header, on the background of the page, and the fields scroll behind it. A field that gets
 * the focus under it scrolls out from under it. When it would leave the fields less room than `--bk-grid-sticky-room`
 * (a high preview, a phone in landscape, the on-screen keyboard), it scrolls with them. The grid gives the item its
 * background, so use a plain element and put a surface in it.
 *
 * ```html
 * <bk-grid ratio="2:3" min="md" align="start" reversed>
 *   <div data-sticky="always"><bk-surface>…preview…</bk-surface></div>
 *   <bk-stack>…fields…</bk-stack>
 * </bk-grid>
 * ```
 *
 * The gap is the only space between the items. The grid sets the block margins of its items to 0, so an item that has its own
 * offset from its neighbours in a column (a `<bk-feature>`) stays on the line of its row.
 * Minimum tokens can change through CSS without resizing the grid: spans and shared rows follow the
 * resolved probe width. CSS-hidden items do not count when deciding whether visible items form one column.
 *
 * @slot - The grid items.
 * @cssprop --bk-grid-ratio-gap - Space between the items of a `ratio` row that are side by side, for example a picture and its text (default --bk-grid-gap, else 4 × --bk-page-space, else --bk-space-components).
 * @cssprop --bk-grid-gap - Gap between items (default --bk-space-components (2.5 × --bk-page-space when set); --bk-space-flow for text-box fields). Spacing is global: there is no gap for one element. Change the role token or this token in CSS.
 * @cssprop --bk-grid-min - Minimum column width in auto mode (default 240px). The `min` attribute of an instance has priority over it.
 * @cssprop --bk-grid-card-min - Minimum column width in a grid of only cards (default 18rem). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-feature-min - Minimum column width in a grid of only `bk-feature` items (default 14rem). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-stat-min - Minimum column width in a grid of only `bk-stat` items, a row of key figures (default 12.5rem). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-media-min - Minimum width of the narrowest column of a media row: a `ratio` row of a picture beside text (default --bk-width-panel). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-field-min - Minimum column width in a grid of text-box fields (default half --bk-width-panel). The min attribute and --bk-grid-min have priority.
 * @cssprop --bk-grid-row - Height of a row (default auto: as high as its items). A bento grid sets a length.
 * @cssprop --bk-grid-line - Colour of the frame and of the hairlines with `variant="divided"` (default --bk-line).
 * @cssprop --bk-grid-cell-padding - Padding of each cell with `variant="divided"` (default --bk-padding-container, else --bk-space-5).
 * @cssprop --bk-grid-radius - Corners of the frame with `variant="divided"` (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-grid-bg - Background of the frame with `variant="divided"` (default --bk-layer-base-bg).
 * @cssprop --bk-grid-sticky-top - Space above an item with `data-sticky` while it sticks (default --bk-space-4).
 * @cssprop --bk-grid-sticky-bg - Background of an item with `data-sticky="always"` in one column (default --bk-ground, the background of the page or of the container).
 * @cssprop --bk-grid-sticky-padding - Space above and below the content of an item with `data-sticky="always"` in one column (default --bk-space-2).
 * @cssprop --bk-grid-sticky-room - Smallest visible height that an item with `data-sticky="always"` leaves for the other items in one column (default 3 × --bk-control-lg). With less room it does not stick.
 *
 * @tag bk-grid
 */
export declare class BkGrid extends BkElement {
    static properties: {
        min: {
            reflect: boolean;
        };
        cols: {
            type: NumberConstructor;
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
        fieldGaps: {
            state: boolean;
        };
    };
    /** Minimum column width, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). `none`: no minimum, the columns of `cols` always share the row. Unset: the minimum that the content selects, else 240px. */
    min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "none" | undefined;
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
    private fieldGaps;
    constructor();
    static styles: import("lit").CSSResult[];
    private internals;
    private layout;
    private sizes;
    private observed;
    private content;
    private waiting;
    /** The ends of the sticky items 1 to 4: the offset from the top at which the end of the item is at the end of the visible area. */
    private ends;
    private hasSticky;
    private watchesWindow;
    /** In one column an item with data-sticky="always" covers the fields that scroll behind it. */
    private clearFocus;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The height of the window counts only for sticky items. */
    private watchWindow;
    /** Whether a sticky item leaves room for the others in one column, and the offsets that show the ends of the items. Reads the layout. */
    private measureSticky;
    /** Gives the box of the probe the width of the grid before the measurement, so a percentage minimum is right at once. */
    private onResize;
    /**
     * Marks a grid of one, two or three columns (`:state(cols-1)` …), so the spans fit into its rows.
     * It counts as `auto-fill` does: the width and the gap against the minimum width of a column. The
     * computed track list does not do: it also holds the columns that a too wide item adds.
     */
    private measureColumns;
    private mark;
    protected willUpdate(): void;
    /**
     * Private variables in a `:host` rule of the shadow root, not in the `style` attribute (a strict CSP, hydration).
     * Every variable gets a value, so a nested grid does not inherit the values of its parent.
     */
    private writeVars;
    protected updated(): void;
    protected settling(): Promise<void>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-grid": BkGrid;
    }
}
//# sourceMappingURL=bk-grid.d.ts.map