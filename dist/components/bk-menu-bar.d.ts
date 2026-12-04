import { LitElement, type PropertyValues } from "lit";
import "./bk-menu.js";
/**
 * A row of menus, the menubar of a desktop-style app (File, Edit, View), following the WAI-ARIA APG
 * "Menubar" pattern. Layout and behaviour only: each child is a normal `<bk-menu>`, which keeps its
 * own panel, items, submenus and `select` event.
 *
 * ```html
 * <bk-menu-bar label="Application">
 *   <bk-menu>
 *     <bk-button slot="trigger" variant="ghost">File</bk-button>
 *     <bk-menu-item value="save" shortcut="Ctrl+S">Save</bk-menu-item>
 *   </bk-menu>
 *   <bk-menu>
 *     <bk-button slot="trigger" variant="ghost">Edit</bk-button>
 *     <bk-menu-item value="undo" shortcut="Ctrl+Z">Undo</bk-menu-item>
 *   </bk-menu>
 * </bk-menu-bar>
 * ```
 *
 * Keyboard: the bar is one Tab stop (roving tabindex; Tab enters at the title used last). ←/→ move
 * between the titles (wrapping), Home and End go to the first and the last title. ↓, ↑, Enter and Space
 * open a menu (see `<bk-menu>`). While a menu is open, ← and → inside it close it and open the
 * neighbour menu (an item with a submenu keeps → for the submenu). Esc closes the menu and returns focus
 * to its title. Hover: once one menu is open, moving the pointer to another title opens that one; with
 * no menu open, hover does nothing.
 *
 * The titles are the `trigger` elements of the child menus. Use `<bk-button variant="ghost">` for them:
 * they take the button's hover, pressed and focus states, and an open title shows `--bk-hover`.
 *
 * i18n keys: `menuBar` (name when there is no `label`).
 *
 * @slot - `<bk-menu>` elements.
 * @csspart base - The row of titles.
 * @cssprop --bk-menu-bar-gap - Space between the titles (default --bk-space-1).
 * @keyboard ←, → - Move between the titles (and between open menus).
 * @keyboard Home, End - First and last title.
 * @keyboard ↓, ↑, Enter, Space - Open the menu of the title.
 * @keyboard Escape - Close the menu and return focus to its title.
 * @a11y WAI-ARIA APG menubar: the bar is `role="menubar"`, each title is a `menuitem` with `aria-haspopup="menu"` and `aria-expanded`.
 * @tag bk-menu-bar
 */
export declare class BkMenuBar extends LitElement {
    static properties: {
        label: {};
    };
    /** Accessible name of the menubar (default: i18n `menuBar`; alternative: `aria-label`). */
    label: string;
    private i18n;
    private internals;
    /** The title the user focused last; it keeps the Tab stop. */
    private active;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    /** The menus of the bar. */
    private get menus();
    private titleOf;
    /** The titles in order, without disabled ones. */
    private get titles();
    private menuOf;
    private get openMenu();
    /** Roving tabindex and the menuitem role on the titles. */
    private syncItems;
    /** Focuses the title used last, or the first one. */
    focus(options?: FocusOptions): void;
    private titleFromEvent;
    private onFocusin;
    /** A menu is open: hovering another title switches to it. */
    private armed;
    private onOpen;
    private onClose;
    /** Closes the open menu and opens `target`; `focusMenu` puts focus on its first item, else on its title. */
    private switchTo;
    private onKeydown;
    private onPointerOver;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-bar": BkMenuBar;
    }
}
//# sourceMappingURL=bk-menu-bar.d.ts.map