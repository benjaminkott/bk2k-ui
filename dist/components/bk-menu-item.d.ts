import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/external.js";
import "../icons/set/label.js";
import "../icons/set/menu.js";
import "#bk/i18n/parts/en/components/bk-menu-item.js";
import "#bk/i18n/parts/de/components/bk-menu-item.js";
export type { NavigateDetail } from "../internal/link.js";
export interface MenuItemRemoveDetail {
    /** The `value` of the item (or its label text when it has none). */
    value: string;
    item: BkMenuItem;
}
/**
 * One entry of a `<bk-menu-list>` (and so of a `<bk-menu>`, which shows the list in a popover).
 *
 * A plain item is a `menuitem`. `type="checkbox"` and `type="radio"` make it a
 * `menuitemcheckbox` or `menuitemradio` that shows a check while `checked` (radio items with the
 * same `name` in one menu exclude each other). With `href`, it is a real link, so middle-click and
 * "open in new tab" work. The keyboard skips disabled items, and the user cannot choose them.
 *
 * `disabled-reason` turns the item off and says why ("Not available on this device yet"), as on `<bk-button>`. The reason
 * takes the place of the second line. The keyboard reaches the item, so a screen reader reads the reason with it.
 * Use `disabled` only where the reason is clear without a text.
 *
 * `current` marks the entry for what is open or entered now (the page you are on, the
 * folder typed in a field above the list). The item gets the selected background and `aria-current`.
 * Unlike `checked`, it is not a choice that the item toggles.
 *
 * A click on the item (or Enter/Space while it has the focus) fires a native `click` on the item and a `select`
 * event on the list. The event continues to bubble through a menu that contains the list.
 *
 * `description` (or the `description` slot, for richer content such as a status dot and text) is a
 * second, quieter line under the label. It wraps when the menu is narrower. A filtering `<bk-menu>` also searches it. In a list with
 * `variant="tiles"`, the item is a tile: its `preview` (a small picture of the choice) is above the label,
 * and the label is the caption.
 *
 * A link with `target="_blank"` shows the `external` icon after the label, and a screen reader hears "(opens in a new
 * tab)" (i18n `opensInNewTab`). To hide the icon, set `bk-menu-item::part(new-tab) { display: none }`; the text stays.
 *
 * **Submenu**: a `<bk-menu-list>` in the `submenu` slot makes the item a submenu parent. It shows a chevron at
 * its end and `aria-haspopup="menu"` + `aria-expanded`. →, Enter and Space open the submenu and focus its first item
 * (← in RTL). ← or Esc inside the submenu close it and return to the parent item. When the user hovers the item, the submenu opens after a short
 * delay. A pointer that moves diagonally towards the submenu does not close it (hover intent). Choosing an item of
 * the submenu fires `select` like any item. Choosing the parent only opens the submenu. It works in `<bk-menu>` and in an inline
 * `<bk-menu-list>`. The submenu is an overlay panel beside the item.
 *
 * **Removable**: `removable` adds a remove button at the end of the row, for example for each entry of a history.
 * A click on it, or the Delete key on the focused item, fires `remove` (bubbles, composed). The click does not choose
 * the item. The app removes the item; the list first moves the focus to the next item. The button is a pointer target
 * only (a menu item cannot contain a control): the keyboard uses Delete. The item announces this with
 * `aria-keyshortcuts="Delete"` and the description "Press Delete to remove".
 *
 * @slot - Label.
 * @slot submenu - A `<bk-menu-list>` that opens beside the item.
 * @slot description - Second line under the label instead of `description`.
 * @slot preview - Picture of the choice. It shows in a `variant="tiles"` list.
 * @slot start - Leading content instead of `icon`, centred in the icon column. A status dot aligns with the icons of
 *   other items and with the picture of a `<bk-menu-label>`.
 * @slot end - Trailing content instead of `shortcut`, for example a `<bk-chip>`.
 * @csspart submenu - The overlay panel of the submenu.
 * @csspart chevron - The chevron of an item with a submenu.
 * @csspart item - The focusable row (a `<div>`, or an `<a>` with `href`).
 * @csspart check - The check mark of checkbox and radio items.
 * @csspart shortcut - The shortcut hint (a `<bk-kbd>` for keys).
 * @csspart description - The second line (the `disabled-reason` while the item has one).
 * @csspart preview - The box around the preview of a tile.
 * @csspart remove - The remove button of a `removable` item.
 * @csspart new-tab - The icon after the label of a link with `target="_blank"`.
 * @cssprop --bk-menu-item-height - Minimum height (default --bk-row-height).
 * @cssprop --bk-menu-item-start-size - Minimum width of the `start` column (default --bk-icon-sm, the icon size).
 * @cssprop --bk-menu-item-padding - Padding (default the row padding of the menu, --bk-row-pad-inline inline).
 * @cssprop --bk-menu-item-padding-end - Inline end padding (default --bk-row-pad-inline; for a checkbox or radio item
 *   that value plus the check column, so the end mirrors the start).
 * @cssprop --bk-menu-item-gap - Gap between icon, label and shortcut (default --bk-row-gap).
 * @cssprop --bk-menu-item-radius - Corner radius (default --bk-row-radius).
 * @cssprop --bk-menu-item-font-size - Text size (default --bk-text-md).
 * @cssprop --bk-menu-item-fg - Text colour (default --bk-text).
 * @cssprop --bk-menu-item-icon-color - Icon colour (default --bk-text-muted).
 * @cssprop --bk-menu-item-hover-bg - Background of the hovered or focused (highlighted) item (default --bk-hover).
 * @cssprop --bk-menu-item-pressed-bg - Background while pressed (default --bk-pressed).
 * @cssprop --bk-menu-item-current-bg - Background of the `current` item (default --bk-selected).
 * @cssprop --bk-menu-item-check-color - Check mark colour (default --bk-accent-text).
 * @cssprop --bk-menu-item-shortcut-color - Shortcut text colour (default --bk-text-muted).
 * @cssprop --bk-menu-item-danger-fg - Text colour of `tone="danger"` (default --bk-menu-item-fg).
 * @cssprop --bk-menu-item-danger-icon-color - Icon colour of `tone="danger"` (default --bk-danger-text).
 * @cssprop --bk-menu-item-description-color - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-menu-item-description-font-size - Size of the second line (default --bk-text-sm).
 * @cssprop --bk-menu-item-tile-padding - Padding of a tile (default --bk-space-1-5).
 * @cssprop --bk-menu-submenu-bg - Background of the submenu panel (default --bk-menu-bg, else --bk-layer-overlay-bg).
 * @cssprop --bk-menu-submenu-border - Border colour of the submenu panel (default --bk-menu-border).
 * @cssprop --bk-menu-submenu-radius - Corner radius of the submenu panel (default --bk-menu-radius).
 * @cssprop --bk-menu-submenu-shadow - Shadow of the submenu panel (default --bk-menu-shadow).
 * @cssprop --bk-menu-submenu-padding - Padding of the submenu panel (default --bk-menu-padding, else --bk-space-1).
 * @cssprop --bk-menu-submenu-offset - Gap between the item and its submenu, read when the submenu opens (default --bk-space-1).
 * @cssprop --bk-menu-submenu-min-width - Minimum width of the submenu panel (default --bk-popup-min-width).
 * @cssprop --bk-menu-submenu-max-height - Maximum height before the submenu scrolls (default --bk-popup-height-md).
 * @cssprop --bk-menu-item-chevron-color - Colour of the submenu chevron (default --bk-text-muted).
 * @cssprop --bk-menu-item-danger-hover-bg - Hovered or focused background of `tone="danger"` (default --bk-menu-item-hover-bg).
 * @cssprop --bk-menu-item-new-tab-size - Size of the icon of a link with `target="_blank"` (default --bk-icon-xs).
 * @cssprop --bk-menu-item-remove-size - Size of the remove button (default --bk-space-6).
 * @cssprop --bk-menu-item-remove-fg - Colour of the remove button (default --bk-text-muted).
 * @cssprop --bk-menu-item-remove-hover-bg - Background of the hovered remove button (default --bk-hover).
 * @fires {MouseEvent} click - Native click. Does not fire while the item is disabled or has a `disabled-reason`.
 * @fires {CustomEvent<MenuItemRemoveDetail>} remove - The user removes a `removable` item (remove button or Delete). Bubbles, composed; `detail` is `{ value, item }`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-menu-item
 * @keyboard → - Open the submenu and move to its first item. The arrow follows the writing direction.
 * @keyboard ←, Escape - In the submenu: close the submenu and return to its item.
 * @keyboard Delete - On a `removable` item: fire `remove`.
 */
export declare class BkMenuItem extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        value: {};
        icon: {};
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        type: {
            reflect: boolean;
            useDefault: boolean;
        };
        checked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        current: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabledReason: {
            attribute: string;
            reflect: boolean;
        };
        name: {};
        href: {};
        target: {};
        rel: {};
        download: {};
        shortcut: {};
        description: {};
        tile: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        removable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        removeLabel: {
            attribute: string;
        };
        tabStop: {
            attribute: boolean;
        };
        expanded: {
            state: boolean;
        };
    };
    /** The menu passes it in the `select` event. It defaults to the label text. */
    value: string;
    /** Leading icon name. */
    icon: string | undefined;
    /** `danger` for destructive actions: the icon is red. Give the item an `icon`. */
    tone: "neutral" | "danger";
    /** `item` (default), `checkbox` or `radio`. */
    type: "item" | "checkbox" | "radio";
    /** Check state of checkbox and radio items. */
    checked: boolean;
    /** Marks the entry for what is open or entered now. It sets the selected background and `aria-current`. */
    current: boolean;
    /** Disables the item: no focus, no activation. */
    disabled: boolean;
    /** Turns the item off and says why, in the place of the second line. The keyboard still reaches the item. */
    disabledReason: string | undefined;
    /** Radio group: radio items with the same name exclude each other. */
    name: string;
    /** Turns the item into a link. */
    href: string | undefined;
    /** Link target. The item passes it to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`. The item passes it to the inner `<a>` when `href` is set. */
    rel: string | undefined;
    /** File name for a download. The item passes it to the inner `<a>` when `href` is set. */
    download: string | undefined;
    /**
     * Keyboard shortcut hint at the end of the row. A key combination such as `Mod+E`, or one named key such as
     * `Delete` or `F2`, renders as platform-aware keycaps (⌘E on a Mac, Ctrl E on other systems) and sets
     * `aria-keyshortcuts`. Any other text (`⌘E`) shows as it is. The hint is for display only. Bind the keys with `onShortcut`.
     */
    shortcut: string | undefined;
    /** Second line under the label. */
    description: string | undefined;
    /** Shows a remove button; the item fires `remove` on it and on Delete. */
    removable: boolean;
    /** Name of the remove button (default "Remove {item}"). */
    removeLabel: string | undefined;
    /** Tile look. A `variant="tiles"` list sets it. Do not set it yourself. */
    tile: boolean;
    /** The list that contains the item sets it: this item is the Tab stop of the list (roving tabindex). */
    tabStop: boolean;
    /** The submenu is open. */
    private expanded;
    private readonly internals;
    private slots;
    private stopAnchor;
    private openTimer;
    private closeTimer;
    /** The last pointer position over the row, and the near edge of the submenu. They form the hover-intent triangle. */
    private lastPoint;
    private edge;
    private owner;
    private links;
    private i18n;
    constructor();
    disconnectedCallback(): void;
    /** Whether the user cannot choose the item: `disabled` or `disabled-reason`. */
    get inactive(): boolean;
    /** Whether the item has a submenu. */
    get hasSubmenu(): boolean;
    /** Whether the submenu is open. */
    get submenuOpen(): boolean;
    private get submenuPanel();
    private get submenuList();
    /** Opens the submenu beside the item. `focus` moves the focus into it (`first` or `last` item). `none` leaves the focus where it is. */
    openSubmenu(focus?: "first" | "last" | "none"): void;
    /** Closes the submenu. `returnFocus` moves the focus back to the item. */
    closeSubmenu(returnFocus?: boolean): void;
    private onOwnerClose;
    /** Whether a pointer outside this item moves towards its open submenu (inside the hover-intent triangle). */
    private transit;
    /** A menu asks this before its highlight follows the pointer. It is true while the pointer moves towards an open submenu. */
    static pointerInTransit(e: PointerEvent): boolean;
    private onDocumentPointerMove;
    private onRowPointerEnter;
    private onRowPointerLeave;
    private onKeydown;
    private onFocusout;
    /** The label text for typeahead (without the content of the named slots). */
    get text(): string;
    /** The second line as text: `description` or the description slot. */
    get descriptionText(): string;
    /** `value`, or the label text when no value is set. */
    get effectiveValue(): string;
    private get control();
    focus(options?: FocusOptions): void;
    /** Asks to remove the item: fires `remove`. Does nothing unless the item is `removable` and enabled. */
    requestRemove(): void;
    /** A click on the remove button removes the item and does not choose it. */
    private onRemoveClick;
    /** Clicks the inner row, so a link item navigates like a real link. */
    click(): void;
    static styles: import("lit").CSSResult[];
    private get hasStart();
    private get hasDescription();
    private children$;
    private onSlot;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-item": BkMenuItem;
    }
}
//# sourceMappingURL=bk-menu-item.d.ts.map