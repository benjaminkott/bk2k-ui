import { BkElement } from "../internal/element.js";
/**
 * Stacked sections that show and hide their content: FAQs, settings groups, long forms in parts.
 * It contains `<bk-accordion-item>`s, separated by hairlines, and has no surface of its own. Put it in a
 * `<bk-card>` or `<bk-surface>` for a frame. With `padding="none"` the rows reach the edges of the frame. Then the
 * border of the frame replaces the hairline above the first and below the last item.
 *
 * ```html
 * <bk-accordion>
 *   <bk-accordion-item heading="Is it accessible?" open>Yes, it follows the WAI-ARIA pattern.</bk-accordion-item>
 *   <bk-accordion-item heading="Can I theme it?">Every value is a token.</bk-accordion-item>
 * </bk-accordion>
 * ```
 *
 * `variant="plain"` has no hairlines. It is a list of rows that open (tasks, logs, files). Each row
 * has the hover of a row, one line in the regular weight, and a title that ends in an ellipsis. The
 * chevron is at the start, like in a tree, so rows with and without actions align. The content that
 * a row opens starts after the chevron.
 *
 * One item is open at a time: when the user opens an item, the others close. With `multiple` the items open
 * independently. The user can close each item again.
 *
 * Keyboard (APG accordion): Tab moves the focus through the buttons. Enter and Space toggle an item. Arrow Down and
 * Arrow Up move the focus to the next or previous button (wrapping). Home and End move it to the first or last button.
 *
 * @slot - The `<bk-accordion-item>`s.
 * @cssprop --bk-accordion-border - Hairline under each item and above the first (default --bk-line). A container without padding hides the two outer ones.
 * @cssprop --bk-accordion-gap-rows - Space between the items of `variant="plain"` (default --bk-row-spacing).
 *
 * @tag bk-accordion
 * @keyboard Tab - Move through the headers.
 * @keyboard Enter, Space - Expand or collapse the focused item.
 * @keyboard ↓, ↑ - Move to the next or previous header (wrapping).
 * @keyboard Home, End - Move to the first or last header.
 * @a11y WAI-ARIA APG accordion: each header is a button with `aria-expanded` that controls its panel.
 */
export declare class BkAccordion extends BkElement {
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
    /** The items open independently, not one at a time. */
    multiple: boolean;
    /** `divided`: hairlines between the items. `plain`: no hairlines, rows with a gap between them. */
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