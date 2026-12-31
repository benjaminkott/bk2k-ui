import { BkElement } from "../internal/element.js";
/**
 * One fact in a `<bk-facts>` list: a label and its value.
 *
 * ```html
 * <bk-facts-item label="Created">2026-11-02 18:00</bk-facts-item>
 * ```
 *
 * @slot - The value.
 * @slot actions - Actions for this fact, for example a `<bk-button variant="link" size="sm" label="Change name">`. Name each action with its row.
 * @slot label - Rich label instead of the `label` attribute.
 * @csspart label - The label.
 * @csspart value - The value.
 * @csspart actions - The actions.
 * @cssprop --bk-facts-item-gap - Space between label and value (default --bk-space-1).
 * @cssprop --bk-facts-item-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-facts-item-label-fg - Label colour (default --bk-text-muted).
 * @cssprop --bk-facts-item-value-size - Value size (default --bk-type-body).
 * @cssprop --bk-facts-item-value-fg - Value colour (default --bk-text).
 *
 * @tag bk-facts-item
 */
export declare class BkFactsItem extends BkElement {
    static properties: {
        label: {};
        wide: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The label. */
    label: string;
    /** The fact uses the full width of the list. */
    wide: boolean;
    constructor();
    static styles: import("lit").CSSResult[];
    private slots;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-facts-item": BkFactsItem;
    }
}
//# sourceMappingURL=bk-facts-item.d.ts.map