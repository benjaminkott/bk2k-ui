import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * A row of stats (KPI strip). The stats share the row. When the row is too narrow, the stats wrap.
 *
 * Each stat is at least `min` wide. Wrapped rows are balanced: the group uses the fewest rows that the width
 * allows and puts the same number of stats in each row. Eight stats with room for seven make two rows of
 * four, not a row of seven and a row of one. A shorter last row fills the width.
 *
 * With `divided`, hairlines separate the stats, also across wrapped rows: a line between
 * neighbours and between rows, never on the outer edges. Each stat then has padding around it.
 *
 * ```html
 * <bk-card><bk-stat-group divided>
 *   <bk-stat label="Models" value="242118"></bk-stat>
 *   <bk-stat label="Downloads" value="408775"></bk-stat>
 * </bk-stat-group></bk-card>
 * ```
 *
 * It is a layout and has no surface. For a frame, put it in a `<bk-card>` or `<bk-surface>`. The items can be
 * any element, normally `<bk-stat>`.
 *
 * @tag bk-stat-group
 * @slot - The stats.
 * @csspart row - The wrapping row.
 * @cssprop --bk-stat-group-min - Minimum width of a stat (default 150px). A percentage is a share of the row. The `min` attribute has priority.
 * @cssprop --bk-stat-group-gap - Gap between stats without `divided` (default --bk-space-components).
 * @cssprop --bk-stat-group-padding-block - Space above and below each stat with `divided` (default --bk-space-3).
 * @cssprop --bk-stat-group-padding-inline - Space before and after each stat with `divided` (default --bk-space-4).
 * @cssprop --bk-stat-group-divider - Colour of the hairlines (default --bk-line).
 */
export declare class BkStatGroup extends BkElement {
    static properties: {
        divided: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        min: {
            reflect: boolean;
        };
    };
    /** Hairlines between the stats. */
    divided: boolean;
    /** Minimum width of a stat, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). Unset: 150px. */
    min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;
    constructor();
    static styles: import("lit").CSSResult[];
    private internals;
    private layout;
    private sizes;
    private observed;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /**
     * Counts the stats that fit in a row at their minimum width, then the fewest rows for all stats, and puts the
     * same number of stats in each row: `cols = ceil(count / ceil(count / fit))`.
     */
    private measureColumns;
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(): void;
    private watch;
    protected settling(): Promise<void>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-stat-group": BkStatGroup;
    }
}
//# sourceMappingURL=bk-stat-group.d.ts.map