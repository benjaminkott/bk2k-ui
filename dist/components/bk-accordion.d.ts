import { LitElement } from "lit";
/**
 * Stacked sections that show and hide their content: FAQs, settings groups, long forms in parts.
 * Holds `<bk-accordion-item>`s, separated by hairlines, without a surface of its own (put it in a
 * `<bk-card>` or `<bk-surface>` for a frame).
 *
 * ```html
 * <bk-accordion>
 *   <bk-accordion-item heading="Is it accessible?" open>Yes, it follows the WAI-ARIA pattern.</bk-accordion-item>
 *   <bk-accordion-item heading="Can I theme it?">Every value is a token.</bk-accordion-item>
 * </bk-accordion>
 * ```
 *
 * `variant="plain"` leaves the hairlines out: a list of rows that open (tasks, logs, files), each
 * with the hover of a row: one line in the regular weight, the title ends in an ellipsis. The
 * chevron leads there, like in a tree, so rows with and without actions line up, and what a row
 * opens to starts after the chevron.
 *
 * One item is open at a time: opening one closes the others. With `multiple` they open
 * independently. Each item can still be closed again.
 *
 * Keyboard (APG accordion): Tab moves through the buttons, Enter/Space toggles, Arrow Down/Up move
 * to the next/previous button (wrapping), Home/End to the first/last.
 *
 * @slot - The `<bk-accordion-item>`s.
 * @cssprop --bk-accordion-border - Hairline under each item and above the first (default --bk-line).
 * @cssprop --bk-accordion-gap-rows - Space between the items of `variant="plain"` (default --bk-row-spacing).
 *
 * @tag bk-accordion
 * @keyboard Tab - Move through the headers.
 * @keyboard Enter, Space - Expand or collapse the focused item.
 * @keyboard ↓, ↑ - Move to the next or previous header (wrapping).
 * @keyboard Home, End - Move to the first or last header.
 * @a11y WAI-ARIA APG accordion: each header is a button with `aria-expanded` that controls its panel.
 */
export declare class BkAccordion extends LitElement {
    static properties: {
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Items open independently instead of one at a time. */
    multiple: boolean;
    /** `divided`: hairlines between the items. `plain`: no hairlines, rows with a gap. */
    variant: "divided" | "plain";
    constructor();
    static styles: import("lit").CSSResult[];
    private get items();
    private onToggle;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-accordion": BkAccordion;
    }
}
//# sourceMappingURL=bk-accordion.d.ts.map