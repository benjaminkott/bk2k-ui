import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
export type { MenuSelectDetail } from "./bk-menu.js";
import "./bk-button.js";
import "../icons/set/more-horiz.js";
import "#bk/i18n/parts/en/components/bk-overflow.js";
import "#bk/i18n/parts/de/components/bk-overflow.js";
/**
 * A row of items that adapts to the width: the items that do not fit move into a "More" menu, in order.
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
 * - **Items.** Every direct child is an item. Items that do not fit receive `hidden` and appear in the menu with
 *   their name (`aria-label`, `label` or the text) and `icon`. Choosing a menu entry acts on the original
 *   item: the item receives a `click` (a link item opens its `href`). Items stay in their order. A disabled item shows as disabled.
 * - **Priority.** `data-overflow-priority="2"` on an item makes it stay in the row longer (a higher number stays longer; no
 *   value counts as 1). Items with equal priority move into the menu from the end of the row.
 * - **Measuring.** A `ResizeObserver` measures once per change of size, in a frame, never in `render()`. The
 *   items have their natural width when measured. When the row becomes wider, the items return.
 * - **Focus.** If the focused item moves into the menu, focus moves to the "More" button.
 * - **Menu entries.** A `<bk-menu-item slot="menu">` (and a `<bk-menu-divider slot="menu">`) is always in the "More"
 *   menu, after the items that do not fit. Then the "More" button always shows. A choice of such an entry fires `select`
 *   on the overflow, with the `value` and the `item` of the entry, as a `<bk-menu>` does. So the row and the menu of a
 *   header are one control: on a narrow screen the buttons move into the same menu.
 *
 * i18n key: `more` (name of the button; `more-label` overrides it).
 *
 * @slot - The items.
 * @slot menu - `bk-menu-item` and `bk-menu-divider` elements that are always in the "More" menu. The overflow shows a copy of each entry in the menu, not the entry itself.
 * @csspart base - The row.
 * @csspart more - The "More" menu of the items that do not fit.
 * @fires {CustomEvent<MenuSelectDetail>} select - The user chose an entry of the `menu` slot. `detail` is `{ value, item }`.
 *   The event bubbles and is cancelable.
 * @cssprop --bk-overflow-gap - Space between the items (default --bk-space-cluster).
 * @a11y The menu button is a real button with `aria-haspopup="menu"`; the menu follows the APG menu button pattern (see `<bk-menu>`). Hidden items are out of the tab order and the accessibility tree.
 * @tag bk-overflow
 */
export declare class BkOverflow extends BkElement {
    static properties: {
        moreLabel: {
            attribute: string;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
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
    /** Variant of the "More" button: `ghost` (default) or `outline` (beside outline buttons). */
    variant: "ghost" | "outline";
    private overflowed;
    private i18n;
    private resizer;
    /** The entries of the menu slot are not slotted (a menu item outside of a menu is wrong in the accessibility tree).
        A new, removed or changed entry renders the menu again. */
    private entryChanges;
    /** A visible item that changes its width (it upgrades, loads a font, changes its label) needs a new measure. */
    private itemSizes;
    /** The width of each item at the last measure. */
    private widths;
    private frame;
    /** The items this element hid (so an item the app hid itself stays hidden). */
    private hiding;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(_changed: PropertyValues): void;
    /** The items: direct children (not menu entries) that the app did not hide itself. */
    private get items();
    /** The entries that are always in the menu. */
    private get entries();
    private schedule;
    /** Shows every item, measures, and hides the ones that do not fit. Layout reads: only here, once per change. */
    private measure;
    private nameOf;
    private onSelect;
    /** `updateComplete` includes the load of the menu. */
    protected settling(): Promise<void>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-overflow": BkOverflow;
    }
}
//# sourceMappingURL=bk-overflow.d.ts.map