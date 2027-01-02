import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
/**
 * One section of a `<bk-accordion>`: a heading with a disclosure button, and the content that the button shows
 * and hides. It follows the WAI-ARIA APG accordion pattern: the button is in a heading, has `aria-expanded`
 * and controls a labelled region. It also works alone as a single disclosure.
 *
 * ```html
 * <bk-accordion-item heading="Shipping" open>Orders ship within two days.</bk-accordion-item>
 * ```
 *
 * `description` (or the `description` slot) is a second, quieter line under the heading in the
 * button: a command, a status, a date. The `actions` slot contains buttons beside the button (stop,
 * remove). They are not part of the button, so they work without opening the item.
 *
 * `variant="card"` makes the item a whole card that opens. Put it alone in a `<bk-surface>`, which
 * provides the surface. The card has no hairline. The heading has the weight of a card heading,
 * the content uses the text colour, and the button and the content have the padding of a card. Lists of
 * items inside its content keep the row look, because the variant is an attribute and does not inherit.
 *
 * Closed content uses `hidden="until-found"`. Ctrl+F and `#fragment` links find text in it and open the item (a `toggle` event fires).
 * Click, Enter or Space toggles the item. With `persist-key` the item saves the open state that the user chose in the
 * app state (entry `accordion-item:<persist-key>`, see `<bk-app-state>`).
 *
 * @slot - The content shown when open.
 * @slot heading - Rich heading instead of the `heading` attribute.
 * @slot start - Leading content in the button, for example a `<bk-icon>`.
 * @slot end - Trailing content in the button, before the chevron, for example a `<bk-chip>` count. Not interactive.
 * @slot description - Rich second line instead of the `description` attribute.
 * @slot actions - Buttons beside the disclosure button, at the end of the row.
 * @csspart heading - The heading wrapper.
 * @csspart trigger - The disclosure button.
 * @csspart chevron - The chevron icon.
 * @csspart description - The second line under the heading.
 * @csspart panel - The region that contains the content.
 * @csspart content - The padded content wrapper.
 * @cssprop --bk-accordion-border - Hairline under each item (default --bk-line).
 * @cssprop --bk-accordion-inset - Space between the hairlines and the hover tint of the button (default --bk-space-1; none without hairlines). In a container without padding, also the space to its sides.
 * @cssprop --bk-accordion-trigger-pad-block - Block padding of the button (default --bk-space-3).
 * @cssprop --bk-accordion-pad-inline - Inline padding of button and content (default --bk-space-3; `card`: --bk-space-4).
 * @cssprop --bk-accordion-content-pad-inline - Inline padding of the content only (default --bk-accordion-pad-inline). Use less than the button for content with rows that have their own padding (a list with hover). Then the text of the rows aligns with the heading.
 * @cssprop --bk-accordion-gap - Space between icon, heading text, end content and chevron (default --bk-space-2).
 * @cssprop --bk-accordion-font-size - Font size of the heading (default --bk-type-body).
 * @cssprop --bk-accordion-font-weight - Font weight of the heading (default --bk-weight-medium; `card`: --bk-weight-heading, else semibold).
 * @cssprop --bk-accordion-fg - Heading colour (default --bk-text).
 * @cssprop --bk-accordion-hover-bg - Hover background of the button (default --bk-hover).
 * @cssprop --bk-accordion-pressed-bg - Background of the button while pressed (default --bk-pressed).
 * @cssprop --bk-accordion-radius - Corner radius of the button's hover and focus (default --bk-radius-md; `card`: --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-accordion-content-fg - Content text colour (default --bk-text-muted; `card`: --bk-text).
 * @cssprop --bk-accordion-content-pad-block-start - Space between the button and the content (default --bk-space-1).
 * @cssprop --bk-accordion-content-pad-block-end - Space under the content (default --bk-space-4).
 * @cssprop --bk-accordion-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-accordion-description-fg - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-accordion-description-font-size - Font size of the second line (default --bk-type-small).
 * @cssprop --bk-accordion-actions-gap - Space between the actions and around them (default --bk-space-1).
 * @fires {ToggleEvent} toggle - The element fires a `ToggleEvent` (`oldState` / `newState`: "open" | "closed") when the user opens or closes it. It also fires when a single-open accordion closes the item. It does not bubble, like the native `toggle` of `<details>`.
 *
 * @tag bk-accordion-item
 */
export declare class BkAccordionItem extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        heading: {};
        description: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        level: {
            type: NumberConstructor;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
    };
    /** Text of the heading and the button. */
    heading: string;
    /** Second, quieter line under the heading, in the button. */
    description: string;
    /** `row` (default): a row of a list. `card`: a whole card that opens, alone in a `<bk-surface>`. */
    variant: "row" | "card";
    /** Heading level for the document outline (default 3). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Shows the content. */
    open: boolean;
    /** The button cannot be used. The item keeps its open state. */
    disabled: boolean;
    /** Remembers `open` in the app state (entry `accordion-item:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    private slots;
    /** `open` as the markup sets it. The item returns to this value when the app removes the stored entry. */
    private authored?;
    private stored;
    /** The plain text of the heading: the text of the `heading` slot (also with markup), otherwise the `heading` attribute. Read-only. */
    get headingText(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Opens or closes the item (default: changes the state) as the user does. It saves the state and fires `toggle`. */
    toggle(open?: boolean): void;
    /** Find-in-page or a #fragment found text in the closed content: open the item. */
    private onFound;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-accordion-item": BkAccordionItem;
    }
}
//# sourceMappingURL=bk-accordion-item.d.ts.map