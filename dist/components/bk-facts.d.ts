import { BkElement } from "../internal/element.js";
/**
 * A list of facts: each `<bk-facts-item>` is a label with its value. The facts use as many columns as
 * fit in the space.
 *
 * ```html
 * <bk-facts>
 *   <bk-facts-item label="Material">PLA Basic</bk-facts-item>
 *   <bk-facts-item label="Weight">1000 g</bk-facts-item>
 *   <bk-facts-item label="Barcode" wide>6975337037385</bk-facts-item>
 * </bk-facts>
 * ```
 *
 * With `layout="rows"` each fact is one line: label, value and the `actions` of the item at the inline end,
 * with a hairline between the rows (a summary list, "check your answers"). All rows share one label column, as wide as the widest label up to `--bk-facts-label-width`.
 * In a list narrower than 24rem (a container query on the list, fixed because a query cannot read a token) the value moves
 * below its label at full width, and the actions stay at the end of the label line.
 * `data-type="number"` on an item aligns its value to the end with tabular figures. Name each action with its row ("Change name"). A bare "Change" has no context.
 *
 * ```html
 * <bk-facts layout="rows">
 *   <bk-facts-item label="Name">Alex Rivera
 *     <bk-button slot="actions" variant="link" size="sm" label="Change name">Change</bk-button>
 *   </bk-facts-item>
 * </bk-facts>
 * ```
 *
 * @slot - The `<bk-facts-item>` elements.
 * @cssprop --bk-facts-min - Minimum column width (default 160px). The `min` attribute has priority.
 * @cssprop --bk-facts-gap-block - Space between rows (default --bk-space-4).
 * @cssprop --bk-facts-gap-inline - Space between columns (default --bk-space-5).
 * @cssprop --bk-facts-label-width - Widest the label column gets with `layout="rows"` (default 60%). The column is as wide as the widest label, up to this width. A longer label wraps.
 * @cssprop --bk-facts-rows-min - Width that the label column leaves for the value with `layout="rows"` (default --bk-measure-min). In a list wider than 24rem the label column shrinks to keep it.
 * @cssprop --bk-facts-row-gap - Space above and below the content of a row with `layout="rows"` (default --bk-space-3).
 * @cssprop --bk-facts-row-divider - Hairline between rows with `layout="rows"` (default --bk-line).
 *
 * @tag bk-facts
 */
export declare class BkFacts extends BkElement {
    static properties: {
        min: {
            reflect: boolean;
        };
        layout: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Minimum column width, a step of the width scale: `2xs`, `xs`, `sm`, `md`, `lg`, `xl` (`--bk-width-*`). Unset: 160px. */
    min: "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | undefined;
    /** `columns` (default): a grid of columns. `rows`: one line for each fact (label, value, actions) with hairlines between. */
    layout: "columns" | "rows";
    constructor();
    static styles: import("lit").CSSResult[];
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-facts": BkFacts;
    }
}
//# sourceMappingURL=bk-facts.d.ts.map