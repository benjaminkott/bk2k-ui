import { LitElement } from "lit";
export declare class BkGrid extends LitElement {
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
    connectedCallback(): void;
    disconnectedCallback(): void;
    /**
     * Marks a grid of one, two or three columns (`:state(cols-1)` …), so the spans fit into its rows.
     * It counts as `auto-fill` does: the width and the gap against the minimum width of a column. The
     * computed track list does not do: it also holds the columns that a too wide item adds.
     */
    private measureColumns;
    private mark;
    protected willUpdate(): void;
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