import { LitElement, type PropertyValues } from "lit";
import "./bk-button.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "../icons/set/more-horiz.js";
/**
 * A row of items that gives way: the items that do not fit the width move into a "More" menu, in order.
 * A toolbar, a row of filter chips, the actions in a card header. Layout and behaviour only, no surface.
 *
 * ```html
 * <bk-overflow>
 *   <bk-button variant="ghost" icon="format-bold">Bold</bk-button>
 *   <bk-button variant="ghost" icon="format-italic">Italic</bk-button>
 *   <bk-button variant="ghost" href="/help" data-overflow-priority="2">Help</bk-button>
 * </bk-overflow>
 * ```
 *
 * - **Items.** Every direct child is an item. Items that do not fit get `hidden` and appear in the menu with
 *   their name (`aria-label`, `label` or the text) and `icon`. Choosing a menu entry acts on the original
 *   item: it gets a `click` (a link item opens its `href`). Items keep their order. A disabled item shows disabled.
 * - **Priority.** `data-overflow-priority="2"` on an item keeps it in the row longer (higher number, longer; no
 *   value counts as 1). Equal items give way from the end of the row.
 * - **Measuring.** A `ResizeObserver` measures once per change of size, in a frame, never in `render()`. The
 *   items measure at their natural width; widen the row and they return.
 * - **Focus.** If the focused item moves into the menu, focus goes to the "More" button.
 *
 * i18n key: `more` (name of the button; `more-label` overrides it).
 *
 * @slot - The items.
 * @csspart base - The row.
 * @csspart more - The "More" menu of the items that do not fit.
 * @cssprop --bk-overflow-gap - Space between the items (default --bk-space-cluster).
 * @a11y The menu button is a real button with `aria-haspopup="menu"`; the menu follows the APG menu button pattern (see `<bk-menu>`). Hidden items are out of the tab order and the accessibility tree.
 * @tag bk-overflow
 */
export declare class BkOverflow extends LitElement {
    static properties: {
        moreLabel: {
            attribute: string;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        overflowed: {
            state: boolean;
        };
    };
    /** Name of the "More" button (default: i18n `more`). */
    moreLabel: string | undefined;
    /** Size of the "More" button: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    private overflowed;
    private i18n;
    private resizer;
    private frame;
    /** The items this element hid (so an item the app hid itself stays hidden). */
    private hiding;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(_changed: PropertyValues): void;
    /** The items: direct children that the app did not hide itself. */
    private get items();
    private schedule;
    /** Shows every item, measures, and hides the ones that do not fit. Layout reads: only here, once per change. */
    private measure;
    private nameOf;
    private onSelect;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-overflow": BkOverflow;
    }
}
//# sourceMappingURL=bk-overflow.d.ts.map