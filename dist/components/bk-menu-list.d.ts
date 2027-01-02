import { BkElement } from "../internal/element.js";
import { BkMenuItem } from "./bk-menu-item.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
import "#bk/i18n/parts/en/components/bk-menu-list.js";
import "#bk/i18n/parts/de/components/bk-menu-list.js";
export interface MenuSelectDetail {
    /** The chosen item's `value` (or its label text when it has none). */
    value: string;
    item: BkMenuItem;
}
/**
 * An inline list of commands (role=menu): `<bk-menu-item>`s with `<bk-menu-divider>`s and
 * `<bk-menu-label>`s. Role: content, not a container. It draws no surface, so you can put it in a sidebar, a
 * card or a `<bk-surface>` as an "actions" list. `<bk-menu>` shows one in a popover that a button opens.
 *
 * ```html
 * <bk-surface padding="sm">
 *   <bk-menu-list label="Project actions">
 *     <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
 *     <bk-menu-divider></bk-menu-divider>
 *     <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
 *   </bk-menu-list>
 * </bk-surface>
 * ```
 *
 * - **Keyboard** (WAI-ARIA APG "Menu"): one item is the Tab stop (roving tabindex). ↑/↓ move to the
 *   previous or next item (wrapping). Home/PageUp and End/PageDown move to the first and last item. Typing
 *   moves to the next item that starts with the typed text. Enter/Space choose. The list skips disabled and hidden items.
 * - **Choosing** an item (click, Enter, Space) fires a native `click` on the item and then a
 *   cancelable `select` on the list (`detail` is `{ value, item }`). Checkbox items toggle and radio
 *   items (same `name`) check themselves before `select` fires. A `<bk-menu>` that contains the list closes after a
 *   `select` that the app does not cancel.
 * - **Submenus**: an item with a nested `<bk-menu-list slot="submenu">` opens it beside the item, see `<bk-menu-item>`.
 *   Its items are not items of this list: the arrow keys here skip them.
 * - `variant="tiles"` shows the items as a grid of tiles (each with its `preview` above the label),
 *   with `--bk-menu-tile-columns` tiles in each row. ←/→ move to the previous or next tile, ↑/↓ move by a row.
 *   This deviates from the APG menu, which has one axis. The list stays a `menu`
 *   (the items are commands, and a `grid` needs rows of cells) and removes `aria-orientation`,
 *   so it announces no axis. ←/→ still move through every tile in order. Home/End move to the first and last tile.
 *
 * i18n keys: `menu` (the list's name when there is no `label`).
 *
 * @tag bk-menu-list
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements.
 * @cssprop --bk-menu-row-pad - Block padding of the items (default --bk-row-pad).
 * @cssprop --bk-menu-list-gap - Space between items (default --bk-row-spacing).
 * @cssprop --bk-menu-tile-columns - Tiles per row with `variant="tiles"` (default 4).
 * @cssprop --bk-menu-item-* - Item tokens, see `<bk-menu-item>`.
 * @fires {CustomEvent<MenuSelectDetail>} select - The user chooses an item; `detail` is `{ value, item }`. Bubbles, composed, cancelable (a menu that contains the list then stays open).
 * @keyboard ↓, ↑ - Move to the next or previous item (wrapping). In `variant="tiles"` the four arrows move in the grid.
 * @keyboard Home, PageUp - Move to the first item.
 * @keyboard End, PageDown - Move to the last item.
 * @keyboard Enter, Space - Activate the focused item.
 * @keyboard Any letter - Jump to the next item that starts with the typed text.
 * @a11y WAI-ARIA APG menu: the host is a vertical `menu`, each `<bk-menu-item>` a `menuitem`, `menuitemcheckbox` or `menuitemradio`. Name the menu with `label`. The focus is on the items (roving `tabindex`).
 */
export declare class BkMenuList extends BkElement {
    static properties: {
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Accessible name of the list (default: i18n `menu`). */
    label: string;
    /** `list` (default): rows; `tiles`: a grid of pictures with captions. */
    variant: "list" | "tiles";
    private readonly internals;
    private readonly i18n;
    private typeahead;
    /** The item that is the Tab stop. */
    private current;
    private itemsObserver;
    connectedCallback(): void;
    disconnectedCallback(): void;
    constructor();
    private onRemove;
    private children$;
    static styles: import("lit").CSSResult[];
    /** The items of this list (not of nested menus), in order; works for slotted (re-slotted) children too. */
    get items(): BkMenuItem[];
    /** Items the keyboard can reach. */
    get enabledItems(): BkMenuItem[];
    /** Focuses the first or last enabled item, or the one at `index` of `enabledItems`. */
    focusItem(which: "first" | "last" | number, options?: FocusOptions): boolean;
    protected willUpdate(): void;
    protected updated(): void;
    /** Sets the tile look on the items. */
    private syncTiles;
    protected firstUpdated(): void;
    private itemFromEvent;
    private setTabStop;
    /** Sets exactly one enabled item as the Tab stop (the last focused one while it is usable). */
    private syncTabStop;
    /**
     * Applies the menu keyboard model to `e`. The list calls it for keys inside the list. A popover that
     * contains the list also forwards keys that the user presses while its panel has focus. It calls
     * `preventDefault()` on handled keys.
     */
    handleKeydown(e: KeyboardEvent): void;
    /** Typeahead: repeating one letter cycles through matches, longer strings match prefixes. */
    private jumpTo;
    private clicked;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-list": BkMenuList;
    }
}
//# sourceMappingURL=bk-menu-list.d.ts.map