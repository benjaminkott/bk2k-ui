import { LitElement } from "lit";
/**
 * One fact in a `<bk-facts>` list: a label and its value.
 *
 * ```html
 * <bk-fact label="Created">2026-11-02 18:00</bk-fact>
 * ```
 *
 * @slot - The value.
 * @slot label - Rich label instead of the `label` attribute.
 * @csspart label - The label.
 * @csspart value - The value.
 * @cssprop --bk-fact-gap - Space between label and value (default --bk-space-1).
 * @cssprop --bk-fact-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-fact-label-fg - Label colour (default --bk-text-muted).
 * @cssprop --bk-fact-value-size - Value size (default --bk-type-body).
 * @cssprop --bk-fact-value-fg - Value colour (default --bk-text).
 *
 * @tag bk-fact
 */
export declare class BkFact extends LitElement {
    static properties: {
        label: {};
        wide: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The label. */
    label: string;
    /** The fact takes the full width of the list. */
    wide: boolean;
    constructor();
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-fact": BkFact;
    }
}
//# sourceMappingURL=bk-fact.d.ts.map