import { type PropertyValues } from "lit";
import { PopoverBase, type OpenFocus } from "../internal/popover-base.js";
import { BkMenuItem } from "./bk-menu-item.js";
import "./bk-menu-list.js";
import "./bk-icon.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-menu.js";
import "#bk/i18n/parts/de/components/bk-menu.js";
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
 * The menu is behaviour: a popover (the overlay surface) around a `<bk-menu-list>`. The list contains the
 * items (the menu slots the children into it) and provides the list keyboard model, typeahead, checkbox and
 * radio items and the `select` event. The same list works inline, for example as an actions list in a
 * sidebar.
 *
 * Keyboard: on the trigger, Enter, Space and ↓ open the menu and focus the first item (the checked
 * radio item, if there is one: the current choice). ↑ focuses the last item. In the menu, ↑/↓ move (wrapping) and Home/End jump. Typing jumps to the next item
 * that starts with the typed text. Enter/Space choose. Esc closes the menu and returns the focus to the trigger.
 * Tab closes the menu and moves on. The menu skips disabled items. The highlight follows the pointer.
 *
 * Choosing an item fires a native `click` on the item and a cancelable `select` (it bubbles out
 * of the menu), then closes the menu. Call `preventDefault()` on `select` to keep the menu open (for example
 * for checkbox items). Checkbox items toggle and radio items check themselves before `select`.
 *
 * The menu opens in the top layer (cards and dialogs never clip it), on the side of the trigger with more space. It is as
 * tall as that space. Its items scroll only when the window is too short for them.
 * Anchoring (`open`, `placement`, `for`, `show()`/`hide()`/`toggle()`, and the `open`/`close`/`toggle`
 * events, which do not bubble) works as on `<bk-popover>`. A menu has no `hover` and no `selection-for`.
 *
 * An item can have a **submenu**: a nested `<bk-menu-list slot="submenu">` that opens beside the item (→ / ← keys,
 * hover with hover intent). See `<bk-menu-item>`. When the menu closes, its submenus close.
 *
 * On a narrow screen (below `--bk-sheet-below`, default 40rem), the menu opens as a bottom sheet with a handle and a scrim. It has the same items, keyboard model and ARIA. `sheet="never"` keeps the menu anchored (see `<bk-popover>`). Invoker commands work as on the popover: `<button commandfor="m1" command="--toggle">`.
 *
 * `variant="tiles"` shows the items as a grid of tiles (see `<bk-menu-list>`).
 *
 * `filter` adds a search field above the items for long menus. The field has the focus when the menu opens.
 * Typing hides the items whose label, description and section label do not contain every typed word (and
 * the labels and dividers of sections that are empty). ↓ moves into the items. ↑ on the first item moves back to the field.
 * Enter in the field chooses the first match. Closing the menu clears the field.
 *
 * The `footer` slot stays in view below the items while a long list scrolls, for example for further options or a note.
 * The `header` slot stays in view above them, for example for the name and the email address of the signed-in user.
 * Its content is plain text, not an item: the keyboard skips it. It starts where the labels of the items start.
 * Its content starts where the items start. The label of a field in it (a `<bk-segmented label>`)
 * looks like a `<bk-menu-label>`.
 *
 * i18n keys: `menu` (menu name when there is no `label` and no trigger), `menuFilter` (name and
 * placeholder of the filter field; `filter-label` overrides it), `menuNoMatches`. `label` has priority.
 *
 * @slot trigger - The button that opens the menu.
 * @slot - `<bk-menu-item>`, `<bk-menu-divider>` and `<bk-menu-label>` elements (they show in the inner `<bk-menu-list>`).
 * @slot header - Content above the items that stays in view while they scroll (not an item).
 * @slot footer - Content below the items that stays in view while they scroll.
 * @csspart anchor - Wrapper element of the trigger slot.
 * @csspart menu - The floating menu panel (the overlay surface).
 * @csspart list - The `<bk-menu-list>` inside the panel.
 * @csspart filter - The wrapper element of the filter field.
 * @csspart header - The wrapper element of the header slot.
 * @csspart footer - The wrapper element of the footer slot.
 * @cssprop --bk-menu-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-menu-fg - Text colour (default --bk-text).
 * @cssprop --bk-menu-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-menu-radius - Corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-menu-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-menu-row-pad - Block padding of the items (default --bk-row-pad).
 * @cssprop --bk-menu-padding - Inner padding (default --bk-space-1).
 * @cssprop --bk-menu-offset - Gap between trigger and menu, read when the menu opens (default --bk-space-1).
 * @cssprop --bk-menu-min-width - Minimum width (default --bk-popup-min-width).
 * @cssprop --bk-menu-max-width - Maximum width (default --bk-popup-width-md; --bk-popup-width-xl when an item has a `description`).
 * @cssprop --bk-menu-max-height - Maximum height before the items scroll (default the space in the window on the side that
 *   the menu opens to; it opens at its `placement`, and a menu that does not fit there
 *   on the side with more space).
 * @cssprop --bk-menu-header-border - Line below the header (default --bk-line).
 * @cssprop --bk-menu-footer-border - Line above the footer (default --bk-line).
 * @cssprop --bk-menu-item-* - Item tokens. See `<bk-menu-item>`.
 * @fires {CustomEvent<MenuSelectDetail>} select - The user chose an item in the inner list. `detail` is `{ value, item }`. The event bubbles and is cancelable. `preventDefault()` keeps the menu open.
 * @fires {Event} open - Fires after the menu opens. Does not bubble.
 * @fires {Event} close - Fires after the menu closes. Does not bubble.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires after the menu opens or closes. Does not bubble.
 *
 * @keyboard Enter, Space, ↓ - On the trigger: open the menu and focus the first item (or the checked radio item).
 * @keyboard ↑ - On the trigger: open the menu and focus the last item.
 * @keyboard ↑, ↓, Home, End - Move between the items (wrapping).
 * @keyboard Any letter - Jump to the next item that starts with the typed text.
 * @keyboard Enter, Space - Choose the item.
 * @keyboard →, ← - Open a submenu, close it.
 * @keyboard Escape - Close the menu and return the focus to the trigger.
 * @keyboard Tab - Close the menu and move on.
 * @a11y WAI-ARIA APG menu button: the trigger gets `aria-haspopup` and `aria-expanded`. The list is a `role="menu"` of `menuitem`, `menuitemcheckbox` and `menuitemradio`. The keyboard skips disabled items.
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
    /** The state `described`: an item has a second line. */
    protected readonly internals: ElementInternals;
    /** Items that the filter hid, so it shows exactly those again. */
    private filtered;
    constructor();
    private cancelFit?;
    static styles: import("lit").CSSResult[];
    protected get panelPart(): string;
    /** The `<bk-menu-list>` in the panel. */
    private get list();
    /** All items of this menu (not of nested menus), in order. */
    get items(): BkMenuItem[];
    private itemFromEvent;
    protected focusOnOpen(intent: OpenFocus): void;
    /** A menu that fits opens at its `placement`. One that would scroll there takes the side with more room, before the first paint. */
    protected onOpened(): void;
    protected onClosed(): void;
    protected onTriggerKeydown(e: KeyboardEvent): void;
    /** The search field loads before the menu renders with it: the menu then opens with the focus in it. */
    protected renderParts(): Promise<void> | undefined;
    private get filterField();
    private visibleItems;
    /** Hides the items that do not match the query, and the labels and dividers of sections that are empty. */
    private applyFilter;
    private onFilterInput;
    private onFilterKeydown;
    /** Closing clears the filter. */
    private clearFilter;
    protected willUpdate(changed: PropertyValues): void;
    /** The menu handles Esc and Tab. The list handles every other key (the menu forwards them while the panel itself has the focus). */
    protected onPanelKeydown(e: KeyboardEvent): void;
    private close;
    private onPointerMove;
    private onPointerLeave;
    protected firstUpdated(changed: PropertyValues): void;
    /** The panel (role=menu) contains a list. The list gives up its own menu role. */
    protected renderPanel(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu": BkMenu;
    }
}
//# sourceMappingURL=bk-menu.d.ts.map