import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { ChildrenController } from "../internal/slots.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import { mutationObserver } from "../internal/server.js";
import { BkMenuItem } from "./bk-menu-item.js";
import "./bk-menu-divider.js";
import "./bk-menu-label.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-menu-list.js";
import "#bk/i18n/parts/de/components/bk-menu-list.js";
// end of texts

export interface MenuSelectDetail {
  /** The chosen item's `value` (or its label text when it has none). */
  value: string;
  item: BkMenuItem;
}

/** Items directly in `el` or in wrappers inside it, not those of nested menus. */
function collectItems(el: Element, out: BkMenuItem[]) {
  if (el instanceof BkMenuItem) {
    out.push(el);
    return;
  }
  // The menu or list `el` belongs to (not `el` itself when it is a nested menu).
  const scope = el.parentElement?.closest("bk-menu, bk-menu-list") ?? null;
  for (const item of el.querySelectorAll("bk-menu-item")) if ((item.parentElement?.closest("bk-menu, bk-menu-list") ?? null) === scope) out.push(item);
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
export class BkMenuList extends BkElement {
  static properties = {
    label: {},
    variant: { reflect: true, useDefault: true },
  };

  /** Accessible name of the list (default: i18n `menu`). */
  declare label: string;
  /** `list` (default): rows; `tiles`: a grid of pictures with captions. */
  declare variant: "list" | "tiles";

  private readonly internals: ElementInternals;
  private readonly i18n = new LocalizeController(this);
  private typeahead = new Typeahead();
  /** The item that is the Tab stop. */
  private current: BkMenuItem | null = null;
  private itemsObserver = mutationObserver(() => this.requestUpdate());

  connectedCallback() {
    super.connectedCallback();
    this.itemsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "hidden"] });
    this.requestUpdate();
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.itemsObserver.disconnect();
  }

  constructor() {
    super();
    this.label = "";
    this.variant = "list";
    // The host is the menu; a hosting component can override the role with a `role` attribute.
    this.internals = this.attachInternals();
    this.internals.role = "menu";
    this.internals.ariaOrientation = "vertical";
    this.addEventListener("keydown", (e) => this.handleKeydown(e));
    // Before the listeners of the app: a click can remove its own item ("Select" of a picture that is then selected).
    this.addEventListener("click", (e) => { this.clicked = this.itemFromEvent(e); }, { capture: true });
    this.addEventListener("click", (e) => this.onClick(e));
    this.addEventListener("focusin", (e) => {
      const item = this.itemFromEvent(e);
      if (item) this.setTabStop(item);
    });
    // Capture phase: before the app removes the item, the focus moves to the next item (or the one before).
    this.addEventListener("remove", (e) => this.onRemove(e), true);
  }

  private onRemove(e: Event) {
    const item = this.itemFromEvent(e);
    if (!item || !item.matches(":focus-within")) return;
    const items = this.enabledItems;
    const i = items.indexOf(item);
    const next = items[i + 1] ?? items[i - 1];
    next?.focus();
  }

  private children$ = new ChildrenController(this);
  static styles = [base, css`
    :host {
      display: grid; gap: var(--bk-menu-list-gap, var(--bk-row-spacing)); min-width: 0;
      --_bk-menu-row-pad: var(--bk-menu-row-pad, var(--bk-row-pad));
    }
    :host([variant="tiles"]) { grid-template-columns: repeat(var(--bk-menu-tile-columns, 4), max-content); justify-content: start; }
  `];

  /** The items of this list (not of nested menus), in order; works for slotted (re-slotted) children too. */
  get items(): BkMenuItem[] {
    const slot = this.renderRoot?.querySelector("slot");
    const roots = slot ? slot.assignedElements({ flatten: true }) : [...this.children];
    const out: BkMenuItem[] = [];
    for (const el of roots) collectItems(el, out);
    return out;
  }

  /** Items the keyboard can reach. */
  get enabledItems() {
    return this.items.filter((i) => !i.disabled && !i.hidden);
  }

  /** Focuses the first or last enabled item, or the one at `index` of `enabledItems`. */
  focusItem(which: "first" | "last" | number, options?: FocusOptions) {
    const items = this.enabledItems;
    const item = which === "first" ? items[0] : which === "last" ? items.at(-1) : items[which];
    item?.focus(options);
    return !!item;
  }

  protected willUpdate() {
    // Every update, so the default name follows a change of locale too.
    this.internals.ariaLabel = this.label || this.i18n.t("menu");
    this.internals.ariaOrientation = this.variant === "tiles" ? null : "vertical";
  }

  protected updated() {
    this.syncTiles();
    this.syncTabStop();
    this.itemsObserver.disconnect();
    this.itemsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "hidden"] });
    // Re-slotted items can live outside this list's DOM subtree (for example in bk-menu).
    for (const item of this.items) this.itemsObserver.observe(item, { attributes: true, attributeFilter: ["disabled", "hidden"] });
  }

  /** Sets the tile look on the items. */
  private syncTiles() {
    const tile = this.variant === "tiles";
    for (const i of this.items) i.tile = tile;
  }

  protected firstUpdated() {
    this.syncTabStop();
  }

  private itemFromEvent(e: Event) {
    const item = e.composedPath().find((n): n is BkMenuItem => n instanceof BkMenuItem);
    return item && this.items.includes(item) ? item : undefined;
  }

  private setTabStop(item: BkMenuItem | null) {
    this.current = item;
    for (const i of this.items) i.tabStop = i === item;
  }

  /** Sets exactly one enabled item as the Tab stop (the last focused one while it is usable). */
  private syncTabStop() {
    const items = this.enabledItems;
    this.setTabStop(this.current && items.includes(this.current) ? this.current : items[0] ?? null);
  }

  /**
   * Applies the menu keyboard model to `e`. The list calls it for keys inside the list. A popover that
   * contains the list also forwards keys that the user presses while its panel has focus. It calls
   * `preventDefault()` on handled keys.
   */
  handleKeydown(e: KeyboardEvent) {
    if (e.defaultPrevented) return;
    const items = this.enabledItems;
    const n = items.length;
    if (!n) return;
    const current = this.itemFromEvent(e);
    const i = current ? items.indexOf(current) : -1;
    const focus = (idx: number) => items[idx]?.focus();
    if (this.variant === "tiles" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      // Read once per key press, not in a hot path: how many tiles stand in a row.
      const cols = Math.max(1, getComputedStyle(this).gridTemplateColumns.split(" ").length);
      const rtl = getComputedStyle(this).direction === "rtl";
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: cols, ArrowUp: -cols }[e.key]!;
      focus(i < 0 ? 0 : Math.min(n - 1, Math.max(0, i + step)));
      return;
    }
    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        focus(i < 0 ? 0 : (i + 1) % n);
        break;
      case "ArrowUp":
        e.preventDefault();
        focus(i < 0 ? n - 1 : (i - 1 + n) % n);
        break;
      case "Home":
      case "PageUp":
        e.preventDefault();
        focus(0);
        break;
      case "End":
      case "PageDown":
        e.preventDefault();
        focus(n - 1);
        break;
      case "Enter":
      case " ":
        if (e.key === " " && this.typeahead.active) {
          // A space inside a typeahead string ("Move to") belongs to the search.
          e.preventDefault();
          this.jumpTo(" ", items, i);
          break;
        }
        if (!current || i < 0) return;
        e.preventDefault();
        current.click();
        break;
      default:
        if (Typeahead.accepts(e)) {
          e.preventDefault();
          this.jumpTo(e.key, items, i);
        }
    }
  }

  /** Typeahead: repeating one letter cycles through matches, longer strings match prefixes. */
  private jumpTo(char: string, items: BkMenuItem[], from: number) {
    const idx = this.typeahead.find(char, items.map((it) => it.text), from);
    if (idx >= 0) items[idx].focus();
  }

  private clicked: BkMenuItem | undefined;

  private onClick(e: MouseEvent) {
    const item = this.clicked;
    this.clicked = undefined;
    if (!item || item.disabled) return;
    // The parent of a submenu opens it; it is no command. A pointer click leaves focus where it is, Enter and Space go in.
    if (item.hasSubmenu) {
      item.openSubmenu(e.detail === 0 ? "first" : "none");
      return;
    }
    if (item.type === "checkbox") item.checked = !item.checked;
    else if (item.type === "radio") for (const o of this.items) if (o.type === "radio" && o.name === item.name) o.checked = o === item;
    emitDetail<MenuSelectDetail>(this, "select", { value: item.effectiveValue, item }, true);
  }

  render() {
    return html`<slot @slotchange=${() => { if (this.children$.changed) this.requestUpdate(); }}></slot>`;
  }
}

define("bk-menu-list", BkMenuList);

declare global {
  interface HTMLElementTagNameMap { "bk-menu-list": BkMenuList; }
}
