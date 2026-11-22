import { LitElement } from "lit";
/**
 * A list of facts: each `<bk-fact>` is a label with its value. The facts go in as many columns as
 * there is room for.
 *
 * ```html
 * <bk-facts>
 *   <bk-fact label="Material">PLA Basic</bk-fact>
 *   <bk-fact label="Weight">1000 g</bk-fact>
 *   <bk-fact label="Barcode" wide>6975337037385</bk-fact>
 * </bk-facts>
 * ```
 *
 * @slot - The `<bk-fact>` elements.
 * @cssprop --bk-facts-min - Minimum column width (default 160px). The `min` attribute sets it.
 * @cssprop --bk-facts-gap-block - Space between rows (default --bk-space-4).
 * @cssprop --bk-facts-gap-inline - Space between columns (default --bk-space-5).
 *
 * @tag bk-facts
 */
export declare class BkFacts extends LitElement {
    static properties: {
        min: {
            reflect: boolean;
        };
    };
    /** Minimum column width, any CSS length. Default `160px`. */
    min: string | undefined;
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