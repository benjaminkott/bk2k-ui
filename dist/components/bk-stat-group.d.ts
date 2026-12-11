import { LitElement, type PropertyValues } from "lit";
/**
 * A row of stats (KPI strip). The stats share the row. When the row is too narrow, the stats wrap.
 *
 * Each stat is at least `min` wide.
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
 * @cssprop --bk-stat-group-min - Minimum width of a stat (default 150px). The `min` attribute has priority.
 * @cssprop --bk-stat-group-gap - Gap between stats without `divided` (default --bk-space-components).
 * @cssprop --bk-stat-group-padding-block - Space above and below each stat with `divided` (default --bk-space-3).
 * @cssprop --bk-stat-group-padding-inline - Space before and after each stat with `divided` (default --bk-space-4).
 * @cssprop --bk-stat-group-divider - Colour of the hairlines (default --bk-line).
 */
export declare class BkStatGroup extends LitElement {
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
    protected willUpdate(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-stat-group": BkStatGroup;
    }
}
//# sourceMappingURL=bk-stat-group.d.ts.map