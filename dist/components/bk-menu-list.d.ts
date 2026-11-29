import { LitElement } from "lit";
import { BkMenuItem } from "./bk-menu-item.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
export interface MenuSelectDetail {
    /** The chosen item's `value` (or its label text when it has none). */
    value: string;
    item: BkMenuItem;
}
/**
 * An inline list of commands (role=menu): `<bk-menu-item>`s with `<bk-menu-divider>`s and
 * `<bk-menu-label>`s. Content, not a container: it draws no surface, so it sits in a sidebar, a
 * card or a `<bk-surface>` as an "actions" list; `<bk-menu>` shows one in a popover behind a button.
 *
 * ```html
 * <bk-surface padding="1">
 *   <bk-menu-list label="Project actions">
 *     <bk-menu-item value="rename" icon="edit">Rename</bk-menu-item>
 *     <bk-menu-divider></bk-menu-divider>
 *     <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
 *   </bk-menu-list>
 * </bk-surface>
 * ```
 *
 * - **Keyboard** (WAI-ARIA APG "Menu"): one item is the Tab stop (roving tabindex); ↑/↓ move
 *   (wrapping), Home/End and PageUp/PageDown jump, typing jumps to the next item starting with the
 *   typed text, Enter/Space choose. Disabled and hidden items are skipped.
 * - **Choosing** an item (click, Enter, Space) fires a native `click` on the item and then a
 *   cancelable `select` on the list (`detail` `{ value, item }`). Checkbox items toggle and radio
 *   items (same `name`) check themselves before `select` fires. A hosting `<bk-menu>` closes after an
 *   uncancelled `select`.
 * - **Submenus**: an item with a nested `<bk-menu-list slot="submenu">` opens it beside the item, see `<bk-menu-item>`.
 *   Its items are not items of this list: the arrow keys here skip them.
 * - `density` sets the block padding of the items from `--bk-row-pad-compact|default|comfortable`.
 * - `variant="tiles"` shows the items as a grid of tiles (each with its `preview` above the label),
 *   `--bk-menu-tile-columns` per row; ←/→ move to the previous/next tile, ↑/↓ by a row.
 *   This is a documented deviation from the APG menu, which has one axis. The list stays a `menu`
 *   (the items are commands, and a `grid` would need rows of cells) and drops `aria-orientation`,
 *   so no axis is promised. ←/→ still reach every tile in order, Home/End jump to the ends.
 *
 * i18n keys: `menu` (the list's name when there is no `label`).
 *
 * @tag bk-menu-list
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements.
 * @cssprop --bk-menu-row-pad - Block padding of the items (default from `density`: --bk-row-pad-*).
 * @cssprop --bk-menu-list-gap - Space between items (default --bk-row-spacing).
 * @cssprop --bk-menu-tile-columns - Tiles per row with `variant="tiles"` (default 4).
 * @cssprop --bk-menu-item-* - Item tokens, see `<bk-menu-item>`.
 * @fires select - When an item is chosen; `detail` is `{ value, item }`. Bubbles, composed, cancelable (a hosting menu then stays open).
 */
export declare class BkMenuList extends LitElement {
    static properties: {
        label: {};
        density: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
    };
    /** Accessible name of the list (default: i18n `menu`). */
    label: string;
    /** Row padding of the items: `compact`, `default` or `comfortable`. */
    density: "compact" | "default" | "comfortable";
    /** `list` (default): rows; `tiles`: a grid of pictures with captions. */
    variant: "list" | "tiles";
    private readonly internals;
    private readonly i18n;
    private typeahead;
    /** The item that is the Tab stop. */
    private current;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The items of this list (not of nested menus), in order; works for slotted (re-slotted) children too. */
    get items(): BkMenuItem[];
    /** Items the keyboard can reach. */
    get enabledItems(): BkMenuItem[];
    /** Focuses the first or last enabled item, or the one at `index` of `enabledItems`. */
    focusItem(which: "first" | "last" | number, options?: FocusOptions): boolean;
    protected willUpdate(): void;
    protected updated(): void;
    /** Hands the tile look to the items. */
    private syncTiles;
    protected firstUpdated(): void;
    private itemFromEvent;
    private setTabStop;
    /** Keeps exactly one enabled item as the Tab stop (the last focused one while it is usable). */
    private syncTabStop;
    /**
     * Applies the menu keyboard model to `e`. Called for keys inside the list; a hosting popover
     * also forwards keys pressed while its panel itself has focus. Calls `preventDefault()` on
     * handled keys.
     */
    handleKeydown(e: KeyboardEvent): void;
    /** Typeahead: repeating one letter cycles through matches, longer strings match prefixes. */
    private jumpTo;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-list": BkMenuList;
    }
}
//# sourceMappingURL=bk-menu-list.d.ts.map