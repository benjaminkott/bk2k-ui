import { type PropertyValues } from "lit";
import { PopoverBase, type OpenFocus } from "../internal/popover-base.js";
import { BkMenuItem } from "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-input-text.js";
import "./bk-icon.js";
import "../icons/set/search.js";
export type { MenuSelectDetail } from "./bk-menu-list.js";
/**
 * An action menu behind a button, following the WAI-ARIA APG "Menu Button" pattern.
 *
 * ```html
 * <bk-menu>
 *   <bk-button variant="ghost" slot="trigger" icon="more-vert" label="More"></bk-button>
 *   <bk-menu-item value="edit" icon="edit">Edit</bk-menu-item>
 *   <bk-menu-divider></bk-menu-divider>
 *   <bk-menu-item value="delete" icon="delete" tone="danger">Delete</bk-menu-item>
 * </bk-menu>
 * ```
 *
 * The menu is behaviour: a popover (the overlay surface) around a `<bk-menu-list>`, which holds the
 * items (the menu slots the children into it) and brings the list keyboard, typeahead, checkbox and
 * radio items and the `select` event. The same list works inline, for example as an actions list in a
 * sidebar.
 *
 * Keyboard: on the trigger Enter, Space and ↓ open the menu and focus the first item (the checked
 * radio item, if there is one: the current choice), ↑ focuses the last. In the menu ↑/↓ move (wrapping), Home/End jump, typing jumps to the next item
 * starting with the typed text, Enter/Space choose, Esc closes and returns focus to the trigger,
 * Tab closes and moves on. The menu skips disabled items. The highlight follows the pointer.
 *
 * Choosing an item fires a native `click` on the item and a cancelable `select` (it bubbles out
 * of the menu), then closes the menu; call `preventDefault()` on `select` to keep it open (for example
 * for checkbox items). Checkbox items toggle and radio items check themselves before `select`.
 *
 * Opens in the top layer (never clipped by cards or dialogs), on the side of the trigger with more room, and is as
 * tall as that room: its items scroll only when the window is too short for them.
 * Anchoring (`open`, `placement`, `for`, `show()`/`hide()`/`toggle()`, `open`/`close`/`toggle`
 * events, which don't bubble) works as on `<bk-popover>`. A menu has no `hover` and no `selection-for`.
 *
 * An item can hold a **submenu**: a nested `<bk-menu-list slot="submenu">` that opens beside it (→ / ← keys,
 * hover with hover intent), see `<bk-menu-item>`. Closing the menu closes its submenus.
 *
 * On a narrow screen (below `--bk-sheet-below`, default 40rem) the menu opens as a bottom sheet with a handle and a scrim, with the same items, keyboard and ARIA; `sheet="never"` keeps it anchored (see `<bk-popover>`). Invoker commands work as on the popover: `<button commandfor="m1" command="--toggle">`.
 *
 * `variant="tiles"` shows the items as a grid of tiles (see `<bk-menu-list>`).
 *
 * `filter` puts a search field above the items for long menus: it has focus when the menu opens,
 * typing hides the items whose label, description and section label don't contain every word typed (and
 * the labels and dividers of sections left empty), ↓ moves into the items, ↑ on the first item back to the field,
 * Enter in the field chooses the first match. Closing clears it.
 *
 * The `footer` slot stays in view below the items while a long list scrolls: further options, a note.
 * Its content starts where the items start, and the label of a field in it (a `<bk-segmented label>`)
 * reads like a `<bk-menu-label>`.
 *
 * i18n keys: `menu` (menu name when there is no `label` and no trigger), `menuFilter` (name and
 * placeholder of the filter field; `filter-label` overrides it), `menuNoMatches`. `label` wins.
 *
 * @slot trigger - The button that opens the menu.
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements (shown in the inner `<bk-menu-list>`).
 * @slot footer - Content below the items that stays in view while they scroll.
 * @csspart anchor - Wrapper around the trigger slot.
 * @csspart menu - The floating menu panel (the overlay surface).
 * @csspart list - The `<bk-menu-list>` inside the panel.
 * @csspart filter - The box around the filter field.
 * @csspart footer - The box around the footer slot.
 * @cssprop --bk-menu-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-menu-fg - Text colour (default --bk-text).
 * @cssprop --bk-menu-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-menu-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-menu-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-menu-row-pad - Block padding of the items (default --bk-row-pad).
 * @cssprop --bk-menu-padding - Inner padding (default --bk-space-1).
 * @cssprop --bk-menu-offset - Gap between trigger and menu, read on open (default --bk-space-1).
 * @cssprop --bk-menu-min-width - Minimum width (default --bk-popup-min-width).
 * @cssprop --bk-menu-max-width - Maximum width (default --bk-popup-width-md; --bk-popup-width-xl when an item has a `description`).
 * @cssprop --bk-menu-max-height - Max height before the items scroll (default the room in the window on the side it
 *   opens to; it opens on the side with more room).
 * @cssprop --bk-menu-footer-border - Line above the footer (default --bk-line).
 * @cssprop --bk-menu-item-* - Item tokens, see `<bk-menu-item>`.
 * @fires {CustomEvent<MenuSelectDetail>} select - When an item is chosen (from the inner list); `detail` is `{ value, item }`. Bubbles; cancelable: `preventDefault()` keeps the menu open.
 * @fires {Event} open - After the menu opened. Does not bubble.
 * @fires {Event} close - After the menu closed. Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` after it opened or closed. Does not bubble.
 *
 * @keyboard Enter, Space, ↓ - On the trigger: open the menu and focus the first item (or the checked radio item).
 * @keyboard ↑ - On the trigger: open the menu and focus the last item.
 * @keyboard ↑, ↓, Home, End - Move between the items (wrapping).
 * @keyboard Any letter - Jump to the next item that starts with the typed text.
 * @keyboard Enter, Space - Choose the item.
 * @keyboard →, ← - Open a submenu, close it.
 * @keyboard Escape - Close the menu and return focus to the trigger.
 * @keyboard Tab - Close the menu and move on.
 * @a11y WAI-ARIA APG menu button: the trigger gets `aria-haspopup` and `aria-expanded`, the list is a `role="menu"` of `menuitem`, `menuitemcheckbox` and `menuitemradio`. Disabled items are skipped.
 * @tag bk-menu
 */
export declare class BkMenu extends PopoverBase {
    static properties: {
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        placement: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        htmlFor: {
            attribute: string;
        };
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        filter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        filterLabel: {
            attribute: string;
        };
        query: {
            state: boolean;
        };
    };
    /** `list` (default): rows; `tiles`: a grid of pictures with captions. */
    variant: "list" | "tiles";
    /** A search field above the items that filters them. */
    filter: boolean;
    /** Name and placeholder of the filter field (default: i18n `menuFilter`). */
    filterLabel: string | undefined;
    private query;
    private slots;
    /** Items the filter hid, so it shows exactly those again. */
    private filtered;
    constructor();
    static styles: import("lit").CSSResult[];
    protected get panelPart(): string;
    /** The `<bk-menu-list>` in the panel. */
    private get list();
    /** All items of this menu (not of nested menus), in order. */
    get items(): BkMenuItem[];
    private itemFromEvent;
    protected focusOnOpen(intent: OpenFocus): void;
    protected onTriggerKeydown(e: KeyboardEvent): void;
    private get filterField();
    private visibleItems;
    /** Hides the items that don't match the query, and labels and dividers of sections left empty. */
    private applyFilter;
    private onFilterInput;
    private onFilterKeydown;
    /** Closing clears the filter. */
    private clearFilter;
    protected willUpdate(changed: PropertyValues): void;
    /** Esc and Tab are the menu's; everything else is the list's (forwarded while the panel itself has focus). */
    protected onPanelKeydown(e: KeyboardEvent): void;
    private close;
    private onPointerMove;
    private onPointerLeave;
    protected firstUpdated(): void;
    /** The panel (role=menu) hosts a list whose own menu role steps back. */
    protected renderPanel(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu": BkMenu;
    }
}
//# sourceMappingURL=bk-menu.d.ts.map