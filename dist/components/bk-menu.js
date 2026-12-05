import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { containsDeep, deepActiveElement, triggerInactive } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { PopoverBase } from "../internal/popover-base.js";
import { BkMenuItem } from "./bk-menu-item.js";
import { BkMenuLabel } from "./bk-menu-label.js";
import "./bk-menu-list.js";
import "./bk-input-text.js";
import "./bk-icon.js";
import { matchesText } from "../internal/options.js";
import { revealInside } from "../internal/scroll.js";
import { lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/search.js";
/** Elements that own the menu items inside them (a menu and a context menu, which extends it). */
const MENU_HOSTS = "bk-menu, bk-menu-context";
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
export class BkMenu extends PopoverBase {
    static properties = {
        ...PopoverBase.properties,
        variant: { reflect: true, useDefault: true },
        filter: { type: Boolean, reflect: true },
        filterLabel: { attribute: "filter-label" },
        query: { state: true },
    };
    slots = new SlotController(this);
    /** Items the filter hid, so it shows exactly those again. */
    filtered = new Set();
    constructor() {
        super();
        this.variant = "list";
        this.filter = false;
        this.query = "";
        this.popupRole = "menu";
        this.fallbackNameKey = "menu";
        this.addEventListener("close", this.clearFilter);
        this.addEventListener("select", (e) => {
            if (!this.list || !e.composedPath().includes(this.list))
                return;
            // `select` bubbles on to the page; close once every listener had its say.
            queueMicrotask(() => {
                if (!e.defaultPrevented)
                    this.close(true);
            });
        });
    }
    static styles = [...PopoverBase.styles, css `
    .panel {
      --_bk-popup-bg: var(--bk-menu-bg);
      --_bk-popup-fg: var(--bk-menu-fg);
      --_bk-popup-border: var(--bk-menu-border);
      --_bk-popup-radius: var(--bk-menu-radius);
      --_bk-popup-shadow: var(--bk-menu-shadow);
      --_bk-popup-padding: var(--bk-menu-padding);
      --_bk-popup-offset: var(--bk-menu-offset);
      --_bk-popup-max-width: var(--bk-menu-max-width, var(--bk-popup-width-md));
      /* As tall as the room in the window: within its anchor area (position-area) 100% is the room on the side it
         opens to, less the gap to the trigger and a margin to the edge; it opens on the side with more room. */
      --_bk-popup-max-height: var(--bk-menu-max-height, calc(100% - var(--_bk-popup-offset, var(--bk-space-1)) - var(--bk-space-2)));
      position-try-order: most-height;
      min-width: var(--bk-menu-min-width, var(--bk-popup-min-width));
      /* Dividers run from panel edge to panel edge. */
      --_bk-menu-bleed: var(--bk-menu-padding, var(--bk-space-1));
    }
    /* Items with a second line can grow wider before they wrap (the panel stays as wide as its content). */
    :host([data-described]) .panel {
      --_bk-popup-max-width: var(--bk-menu-max-width, var(--bk-popup-width-xl));
    }
    /* Tiles take the width their row needs; the viewport still bounds it. */
    :host([variant="tiles"]) .panel { --_bk-popup-max-width: var(--bk-menu-max-width, 100vw); }
    /* The panel is a column: filter, the items (they scroll), footer. */
    .panel:popover-open { display: flex; flex-direction: column; overflow: hidden; }
    /* The list scrolls from panel edge to panel edge, so a bleeding divider stays inside it and
       never makes it scroll sideways. */
    bk-menu-list {
      flex: 1 1 auto; min-height: 0; overflow: auto; overscroll-behavior: contain;
      margin-inline: calc(-1 * var(--_bk-menu-bleed)); padding-inline: var(--_bk-menu-bleed);
    }
    /* A section heading stays in view while its items scroll under it, on the panel's background. */
    ::slotted(bk-menu-label) {
      position: sticky; inset-block-start: 0; z-index: 1;
      background: var(--bk-menu-bg, var(--bk-layer-overlay-bg));
    }
    .filter { flex: none; padding-block-end: var(--bk-space-1); }
    .filter bk-input-text { inline-size: 100%; }
    .empty { padding: var(--bk-space-2) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
    .footer {
      flex: none; margin: var(--bk-space-1) calc(-1 * var(--_bk-menu-bleed)) calc(-1 * var(--_bk-menu-bleed));
      /* The footer's content starts where the labels and the items of the list start. */
      padding: var(--bk-space-2) calc(var(--bk-row-pad-inline) + var(--_bk-menu-bleed)); border-top: var(--bk-border-width) solid var(--bk-menu-footer-border, var(--bk-line));
      /* The label of a field in the footer reads like the section labels of the list. */
      --bk-field-label-size: var(--bk-menu-label-size, var(--bk-group-label-size, var(--bk-text-xs)));
      --bk-field-label-weight: var(--bk-menu-label-weight, var(--bk-group-label-weight, var(--bk-label-weight, var(--bk-weight-medium))));
      --bk-field-label-color: var(--bk-menu-label-color, var(--bk-group-label-color, var(--bk-text-muted)));
    }
    .footer[hidden] { display: none; }
  `];
    get panelPart() {
        return "menu";
    }
    /** The `<bk-menu-list>` in the panel. */
    get list() {
        return this.renderRoot?.querySelector("bk-menu-list") ?? null;
    }
    /** All items of this menu (not of nested menus), in order. */
    get items() {
        return [...(lightDom(this)?.querySelectorAll("bk-menu-item") ?? [])].filter((i) => i.closest(MENU_HOSTS) === this && !i.parentElement?.closest("bk-menu-item"));
    }
    itemFromEvent(e) {
        const item = e.composedPath().find((n) => n instanceof BkMenuItem);
        return item && item.closest(MENU_HOSTS) === this ? item : undefined;
    }
    focusOnOpen(intent) {
        const field = this.filterField;
        if (field && intent !== "last") {
            field.focus({ preventScroll: true });
            return;
        }
        const items = this.items.filter((i) => !i.disabled && !i.hidden);
        // Opened from markup (`open`) before the items rendered: try again once they have.
        if (items.some((i) => !i.hasUpdated)) {
            Promise.all(items.map((i) => i.updateComplete)).then(() => this.open && this.focusOnOpen(intent));
            return;
        }
        // A menu of choices starts on the current one, as a select does.
        const checked = items.find((i) => i.type === "radio" && i.checked);
        const target = intent === "first" || intent === "content" ? checked ?? items[0] : intent === "last" ? items.at(-1) : undefined;
        if (target) {
            target.focus({ preventScroll: true });
            if (target === checked)
                revealInside(checked, this);
        }
        else
            this.panel?.focus({ preventScroll: true });
    }
    onTriggerKeydown(e) {
        if (e.key !== "ArrowDown" && e.key !== "ArrowUp")
            return;
        if (!this.trigger || !e.composedPath().includes(this.trigger))
            return;
        if (!this.open && triggerInactive(this.trigger))
            return;
        e.preventDefault();
        const intent = e.key === "ArrowDown" ? "first" : "last";
        if (this.open) {
            this.focusOnOpen(intent);
            return;
        }
        this.openFocus = intent;
        this.show();
    }
    get filterField() {
        return this.filter ? (this.renderRoot?.querySelector(".filter bk-input-text") ?? null) : null;
    }
    visibleItems() {
        return this.items.filter((i) => !i.disabled && !i.hidden);
    }
    /** Hides the items that don't match the query, and labels and dividers of sections left empty. */
    applyFilter(query) {
        this.query = query;
        for (const el of this.filtered)
            el.hidden = false;
        this.filtered.clear();
        if (!query.trim())
            return;
        const locale = this.i18n.locale;
        const matches = (text) => matchesText(text, query, locale);
        const hide = (el) => {
            if (el.hidden)
                return;
            el.hidden = true;
            this.filtered.add(el);
        };
        // An item matches by its label, its description or the label of its section (a project, a group).
        const children = [...this.children].filter((c) => !c.slot);
        let section = "";
        for (const el of children) {
            if (el instanceof BkMenuLabel)
                section = el.text;
            else if (el.localName === "bk-menu-divider")
                section = "";
            else if (el instanceof BkMenuItem && !matches(`${el.text} ${el.descriptionText} ${section}`))
                hide(el);
        }
        for (const item of this.items)
            if (!children.includes(item) && !matches(`${item.text} ${item.descriptionText}`))
                hide(item);
        // Section heads: a label or divider stays only if a visible item follows before the next one.
        children.forEach((el, i) => {
            if (el.localName !== "bk-menu-label" && el.localName !== "bk-menu-divider")
                return;
            const rest = children.slice(i + 1);
            const end = rest.findIndex((c) => c.localName === "bk-menu-label" || c.localName === "bk-menu-divider");
            const section = end < 0 ? rest : rest.slice(0, end);
            const visible = section.some((c) => !c.hidden);
            if (!visible || el.localName === "bk-menu-divider")
                hide(el);
        });
    }
    onFilterInput = (e) => this.applyFilter(e.target.value ?? "");
    onFilterKeydown = (e) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            e.stopPropagation();
            this.visibleItems()[0]?.focus();
        }
        else if (e.key === "Enter") {
            e.preventDefault();
            e.stopPropagation();
            this.visibleItems()[0]?.click();
        }
    };
    /** Closing clears the filter. */
    clearFilter = () => {
        if (!this.filter)
            return;
        this.applyFilter("");
        const field = this.filterField;
        if (field)
            field.value = "";
    };
    willUpdate(changed) {
        super.willUpdate(changed);
        // A search field is no menu item: with it the panel is a dialog that holds the field and the menu.
        if (changed.has("filter"))
            this.popupRole = this.filter ? "dialog" : "menu";
        // Items with a second line make the panel wider (checked on each update, so also when it opens).
        this.toggleAttribute("data-described", this.items.some((i) => !!i.description || !!i.querySelector(':scope > [slot="description"]')));
    }
    /** Esc and Tab are the menu's; everything else is the list's (forwarded while the panel itself has focus). */
    onPanelKeydown(e) {
        const fromField = !!this.filterField && e.composedPath().includes(this.filterField);
        if (fromField && e.key !== "Escape" && e.key !== "Tab")
            return; // typing belongs to the field
        if (this.filter && e.key === "ArrowUp" && this.itemFromEvent(e) === this.visibleItems()[0]) {
            e.preventDefault();
            this.filterField?.focus();
            return;
        }
        switch (e.key) {
            case "Escape":
                // A surrounding dialog or popover sees `defaultPrevented` and stays open.
                if (e.defaultPrevented || e.isComposing)
                    break;
                e.preventDefault();
                this.close(true);
                break;
            case "Tab":
                this.skipFocusRestore = true;
                this.hide();
                break;
            default:
                this.list?.handleKeydown(e);
        }
    }
    close(focusTrigger) {
        this.skipFocusRestore = true;
        this.hide();
        if (focusTrigger)
            this.focusReturn?.focus();
    }
    onPointerMove(e) {
        // On its way to an open submenu the pointer crosses other items: the highlight stays.
        if (BkMenuItem.pointerInTransit(e))
            return;
        const item = this.itemFromEvent(e);
        if (item && !item.disabled && !containsDeep(item, deepActiveElement()))
            item.focus({ preventScroll: true });
    }
    onPointerLeave() {
        // Like native menus: the highlight follows the pointer and disappears when it leaves.
        if (this.focusInPanel())
            this.panel?.focus({ preventScroll: true });
    }
    firstUpdated() {
        const panel = this.panel;
        panel.addEventListener("pointermove", (e) => this.onPointerMove(e), { passive: true });
        panel.addEventListener("pointerleave", () => this.onPointerLeave(), { passive: true });
    }
    /** The panel (role=menu) hosts a list whose own menu role steps back. */
    renderPanel() {
        const label = this.filterLabel || this.i18n.t("menuFilter");
        const empty = this.filter && this.query.trim() && !this.visibleItems().length;
        return html `${this.filter ? html `<div class="filter" part="filter">
        <bk-input-text type="search" size="sm" aria-label=${label} placeholder=${label} autocomplete="off"
          @input=${this.onFilterInput} @keydown=${this.onFilterKeydown}><bk-icon slot="start" name="search"></bk-icon></bk-input-text></div>` : nothing}
      <bk-menu-list part="list" role=${ifDefined(this.filter ? undefined : "none")} label=${ifDefined(this.filter ? this.label || undefined : undefined)} variant=${ifDefined(this.variant === "tiles" ? "tiles" : undefined)}><slot></slot></bk-menu-list>
      ${empty ? html `<div class="empty" role="status">${this.i18n.t("menuNoMatches")}</div>` : nothing}
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>`;
    }
}
define("bk-menu", BkMenu);
//# sourceMappingURL=bk-menu.js.map