import { LitElement } from "lit";
import "./bk-icon.js";
import "./bk-kbd.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "../icons/set/menu.js";
export type { NavigateDetail } from "../internal/link.js";
/**
 * One entry of a `<bk-menu-list>` (and so of a `<bk-menu>`, which shows one in a popover).
 *
 * A plain item is a `menuitem`; `type="checkbox"` and `type="radio"` make it a
 * `menuitemcheckbox` / `menuitemradio` that shows a check while `checked` (radio items with the
 * same `name` in one menu exclude each other). With `href` it is a real link, so middle-click and
 * "open in new tab" work. The keyboard skips disabled items, and the user can't choose them.
 *
 * `current` marks the entry that stands for what is open or entered now (the page you are on, the
 * folder typed in a field above the list): it gets the selected background and `aria-current`.
 * Unlike `checked`, it is not a choice the item toggles.
 *
 * Clicking it (or Enter/Space while focused) fires a native `click` on the item and a `select`
 * event on the list (which bubbles on through a hosting menu).
 *
 * `description` (or the `description` slot, for richer content such as a status dot and text) is a
 * second, quieter line under the label that wraps when the menu is narrower; a filtering `<bk-menu>` searches it too. In a list with
 * `variant="tiles"` the item is a tile: its `preview` (a small picture of the choice) above the label
 * as its caption.
 *
 * **Submenu**: a `<bk-menu-list>` in the `submenu` slot makes the item a submenu parent. It shows a chevron at
 * its end and `aria-haspopup="menu"` + `aria-expanded`. →, Enter and Space open the submenu and focus its first item
 * (← in RTL); ← or Esc inside it close it and return to the parent item. Hovering the item opens it after a short
 * delay, and a pointer that moves diagonally towards the submenu does not close it (hover intent). Choosing an item of
 * the submenu fires `select` like any item; choosing the parent only opens it. Works in `<bk-menu>` and in an inline
 * `<bk-menu-list>`; the submenu is an overlay panel beside the item.
 *
 * @slot - Label.
 * @slot submenu - A `<bk-menu-list>` that opens beside the item.
 * @slot description - Second line under the label instead of `description`.
 * @slot preview - Picture of the choice, shown in a `variant="tiles"` list.
 * @slot start - Leading content instead of `icon`, centred in the icon column: a status dot lines up with the icons of
 *   other items and with the picture of a `<bk-menu-label>`.
 * @slot end - Trailing content instead of `shortcut`, for example a `<bk-chip>`.
 * @csspart submenu - The overlay panel of the submenu.
 * @csspart chevron - The chevron of an item with a submenu.
 * @csspart item - The focusable row (a `<div>`, or an `<a>` with href).
 * @csspart check - The check mark of checkbox/radio items.
 * @csspart shortcut - The shortcut hint (a `<bk-kbd>` for keys).
 * @csspart description - The second line.
 * @csspart preview - The box around the preview of a tile.
 * @cssprop --bk-menu-item-height - Minimum height (default --bk-row-height).
 * @cssprop --bk-menu-item-start-size - Smallest width of the `start` column (default --bk-icon-sm, the icon size).
 * @cssprop --bk-menu-item-padding - Padding (default the menu's row padding, --bk-row-pad-inline inline).
 * @cssprop --bk-menu-item-padding-end - Inline end padding (default --bk-row-pad-inline; for a checkbox or radio item
 *   that plus the check column, so its end mirrors the start).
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
 * @cssprop --bk-menu-item-danger-fg - Text and icon colour of `tone="danger"` (default --bk-danger-text).
 * @cssprop --bk-menu-item-description-color - Colour of the second line (default --bk-text-muted).
 * @cssprop --bk-menu-item-description-font-size - Size of the second line (default --bk-text-sm).
 * @cssprop --bk-menu-item-tile-padding - Padding of a tile (default --bk-space-1-5).
 * @cssprop --bk-menu-submenu-bg - Background of the submenu panel (default --bk-menu-bg, else --bk-layer-overlay-bg).
 * @cssprop --bk-menu-submenu-border - Border colour of the submenu panel (default --bk-menu-border).
 * @cssprop --bk-menu-submenu-radius - Corner radius of the submenu panel (default --bk-menu-radius).
 * @cssprop --bk-menu-submenu-shadow - Shadow of the submenu panel (default --bk-menu-shadow).
 * @cssprop --bk-menu-submenu-padding - Padding of the submenu panel (default --bk-menu-padding, else --bk-space-1).
 * @cssprop --bk-menu-submenu-offset - Gap between the item and its submenu, read on open (default --bk-space-1).
 * @cssprop --bk-menu-submenu-min-width - Minimum width of the submenu panel (default --bk-popup-min-width).
 * @cssprop --bk-menu-submenu-max-height - Maximum height before the submenu scrolls (default --bk-popup-height-md).
 * @cssprop --bk-menu-item-chevron-color - Colour of the submenu chevron (default --bk-text-muted).
 * @cssprop --bk-menu-item-danger-hover-bg - Hovered or focused background of `tone="danger"` (default --bk-danger-soft).
 * @fires {MouseEvent} click - Native click; not fired while disabled.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. Bubbles, composed; cancelable: `preventDefault()` stops the browser, and the router of the app takes over.
 * @tag bk-menu-item
 * @keyboard → - Open the submenu and move to its first item; the arrow follows the writing direction.
 * @keyboard ←, Escape - In the submenu: close it and return to its item.
 */
export declare class BkMenuItem extends LitElement {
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
        tabStop: {
            attribute: boolean;
        };
        expanded: {
            state: boolean;
        };
    };
    /** Passed in the menu's `select` event. Defaults to the label text. */
    value: string;
    /** Leading icon name. */
    icon: string | undefined;
    /** `danger` for destructive actions. */
    tone: "neutral" | "danger";
    /** `item` (default), `checkbox` or `radio`. */
    type: "item" | "checkbox" | "radio";
    /** Check state of checkbox and radio items. */
    checked: boolean;
    /** Stands for what is open or entered now: selected background and `aria-current`. */
    current: boolean;
    /** Disables the item: no focus, no activation. */
    disabled: boolean;
    /** Radio group: radio items with the same name exclude each other. */
    name: string;
    /** Turns the item into a link. */
    href: string | undefined;
    /** Link target, passed to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`, passed to the inner `<a>` when `href` is set. */
    rel: string | undefined;
    /** File name for a download, passed to the inner `<a>` when `href` is set. */
    download: string | undefined;
    /**
     * Keyboard shortcut hint shown on the right. A key combination such as `Mod+E`, or one named key such as
     * `Delete` or `F2`, renders as platform-aware keycaps (⌘E on a Mac, Ctrl E elsewhere) and sets
     * `aria-keyshortcuts`; any other text (`⌘E`) shows as is. Display only: bind the keys with `onShortcut`.
     */
    shortcut: string | undefined;
    /** Second line under the label. */
    description: string | undefined;
    /** Tile look. Set by a `variant="tiles"` list; don't set it yourself. */
    tile: boolean;
    /** Set by the hosting list: this item is the list's Tab stop (roving tabindex). */
    tabStop: boolean;
    /** The submenu is open. */
    private expanded;
    private readonly internals;
    private slots;
    private stopAnchor;
    private openTimer;
    private closeTimer;
    /** Where the pointer last was over the row, and the near edge of the submenu: the hover-intent triangle. */
    private lastPoint;
    private edge;
    private owner;
    private links;
    constructor();
    disconnectedCallback(): void;
    /** Whether the item holds a submenu. */
    get hasSubmenu(): boolean;
    /** Whether the submenu is open. */
    get submenuOpen(): boolean;
    private get submenuPanel();
    private get submenuList();
    /** Opens the submenu beside the item. `focus` moves focus into it (`first` or `last` item); `none` leaves it where it is. */
    openSubmenu(focus?: "first" | "last" | "none"): void;
    /** Closes the submenu. `returnFocus` puts focus back on the item. */
    closeSubmenu(returnFocus?: boolean): void;
    private onOwnerClose;
    /** Whether a pointer outside this item is moving towards its open submenu (inside the hover-intent triangle). */
    private transit;
    /** Asked by a menu before its highlight follows the pointer: true while the pointer is on its way to an open submenu. */
    static pointerInTransit(e: PointerEvent): boolean;
    private onDocumentPointerMove;
    private onRowPointerEnter;
    private onRowPointerLeave;
    private onKeydown;
    private onFocusout;
    /** The label text, used for typeahead (without the content of the named slots). */
    get text(): string;
    /** The second line as text: `description` or the description slot. */
    get descriptionText(): string;
    /** `value`, or the label text when no value is set. */
    get effectiveValue(): string;
    private get control();
    focus(options?: FocusOptions): void;
    /** Clicks the inner row, so a link item navigates like a real link. */
    click(): void;
    static styles: import("lit").CSSResult[];
    private get hasStart();
    private get hasDescription();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-item": BkMenuItem;
    }
}
//# sourceMappingURL=bk-menu-item.d.ts.map