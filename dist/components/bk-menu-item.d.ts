import { LitElement } from "lit";
import "./bk-icon.js";
import "./bk-kbd.js";
/**
 * One entry of a `<bk-menu-list>` (and so of a `<bk-menu>`, which shows one in a popover).
 *
 * A plain item is a `menuitem`; `type="checkbox"` and `type="radio"` make it a
 * `menuitemcheckbox` / `menuitemradio` that shows a check while `checked` (radio items with the
 * same `name` in one menu exclude each other). With `href` it is a real link, so middle-click and
 * "open in new tab" work. Disabled items are skipped by the keyboard and can't be chosen.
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
 * @slot - Label.
 * @slot description - Second line under the label instead of `description`.
 * @slot preview - Picture of the choice, shown in a `variant="tiles"` list.
 * @slot start - Leading content instead of `icon`, centred in the icon column: a status dot lines up with the icons of
 *   other items and with the picture of a `<bk-menu-label>`.
 * @slot end - Trailing content instead of `shortcut`, e.g. a `<bk-chip>`.
 * @csspart item - The focusable row (a `<div>`, or an `<a>` with href).
 * @csspart check - The check mark of checkbox/radio items.
 * @csspart shortcut - The shortcut hint (a `<bk-kbd>` for key combinations).
 * @csspart description - The second line.
 * @csspart preview - The box around the preview of a tile.
 * @cssprop --bk-menu-item-height - Minimum height (default --bk-row-height).
 * @cssprop --bk-menu-item-start-size - Smallest width of the `start` column (default --bk-icon-sm, the icon size).
 * @cssprop --bk-menu-item-padding - Padding (default the menu's row padding from `density`, --bk-row-pad-inline inline).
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
 * @cssprop --bk-menu-item-danger-hover-bg - Hovered or focused background of `tone="danger"` (default --bk-danger-soft).
 * @fires click - Native click; not fired while disabled.
 *
 * @tag bk-menu-item
 */
export declare class BkMenuItem extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        value: {};
        icon: {};
        tone: {
            reflect: boolean;
        };
        type: {
            reflect: boolean;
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
    disabled: boolean;
    /** Radio group: radio items with the same name exclude each other. */
    name: string;
    /** Turns the item into a link. */
    href: string | undefined;
    target: string | undefined;
    rel: string | undefined;
    download: string | undefined;
    /**
     * Keyboard shortcut hint shown on the right. A key combination such as `Mod+E` renders as
     * platform-aware keycaps (⌘E on a Mac, Ctrl E elsewhere) and sets `aria-keyshortcuts`; any other
     * text (`⌘E`) shows as is. Display only: bind the keys with `onShortcut`.
     */
    shortcut: string | undefined;
    /** Second line under the label. */
    description: string | undefined;
    /** Tile look. Set by a `variant="tiles"` list; don't set it yourself. */
    tile: boolean;
    /** Set by the hosting list: this item is the list's Tab stop (roving tabindex). */
    tabStop: boolean;
    private readonly internals;
    constructor();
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
    private get hasDescription();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-item": BkMenuItem;
    }
}
//# sourceMappingURL=bk-menu-item.d.ts.map