import { css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { anchorPopover, containsDeep, deepActiveElement, triggerInactive } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { SlotController } from "../internal/slots.js";
import { PopoverBase } from "../internal/popover-base.js";
import { BkMenuItem } from "./bk-menu-item.js";
import { BkMenuLabel } from "./bk-menu-label.js";
import "./bk-menu-list.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-menu.js";
import "./bk-icon.js";
import { matchesText } from "../internal/options.js";
import { readSoon } from "../internal/layout.js";
import { revealInside } from "../internal/scroll.js";
import { lightDom } from "../internal/server.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-menu.js";
import "#bk/i18n/parts/de/components/bk-menu.js";
const filterParts = new LateLoad(lateParts, "bk-input-text");
const MENU_HOSTS = "bk-menu, bk-menu-context";
class BkMenu extends PopoverBase {
  static properties = {
    ...PopoverBase.properties,
    variant: { reflect: true, useDefault: true },
    filter: { type: Boolean, reflect: true },
    filterLabel: { attribute: "filter-label" },
    query: { state: true }
  };
  slots = new SlotController(this);
  /** The state `described`: an item has a second line. */
  internals = this.attachInternals();
  /** Items that the filter hid, so it shows exactly those again. */
  filtered = /* @__PURE__ */ new Set();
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
      queueMicrotask(() => {
        if (!e.defaultPrevented)
          this.close(true);
      });
    });
  }
  cancelFit;
  static styles = [...PopoverBase.styles, css`
    .panel {
      --_bk-popup-bg: var(--bk-menu-bg);
      --_bk-popup-fg: var(--bk-menu-fg);
      --_bk-popup-border: var(--bk-menu-border);
      --_bk-popup-radius: var(--bk-menu-radius, var(--_bk-popup-row-radius));
      --_bk-popup-shadow: var(--bk-menu-shadow);
      --_bk-popup-padding: var(--bk-menu-padding);
      --_bk-popup-offset: var(--bk-menu-offset);
      --_bk-popup-max-width: var(--bk-menu-max-width, var(--bk-popup-width-md));
      /* As tall as the room in the window: within its anchor area (position-area) 100% is the room on the side it
         opens to, less the gap to the trigger and a margin to the edge. */
      --_bk-popup-max-height: var(--bk-menu-max-height, calc(100% - var(--_bk-popup-offset, var(--bk-space-1)) - var(--bk-space-2)));
      min-width: var(--bk-menu-min-width, var(--bk-popup-min-width));
      /* Dividers run from panel edge to panel edge. */
      --_bk-menu-bleed: var(--bk-menu-padding, var(--bk-space-1));
    }
    /* Items with a second line can grow wider before they wrap (the panel stays as wide as its content). */
    :host(:state(described)) .panel {
      --_bk-popup-max-width: var(--bk-menu-max-width, var(--bk-popup-width-xl));
    }
    /* Tiles take the width their row needs; the viewport still bounds it. */
    :host([variant="tiles"]) .panel { --_bk-popup-max-width: var(--bk-menu-max-width, 100vw); }
    /* The panel is a column: header, filter, the items (they scroll), footer. */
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
    .header {
      flex: none; min-width: 0; margin: calc(-1 * var(--_bk-menu-bleed)) calc(-1 * var(--_bk-menu-bleed)) var(--bk-space-1);
      /* The header's content starts where the labels and the items of the list start. */
      padding: var(--bk-space-2) calc(var(--bk-row-pad-inline) + var(--_bk-menu-bleed));
      border-bottom: var(--bk-border-width) solid var(--bk-menu-header-border, var(--bk-line));
    }
    .header[hidden] { display: none; }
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
    return [...lightDom(this)?.querySelectorAll("bk-menu-item") ?? []].filter((i) => i.closest(MENU_HOSTS) === this && !i.parentElement?.closest("bk-menu-item"));
  }
  itemFromEvent(e) {
    const item = e.composedPath().find((n) => n instanceof BkMenuItem);
    return item && item.closest(MENU_HOSTS) === this ? item : void 0;
  }
  focusOnOpen(intent) {
    const field = this.filterField;
    if (field && intent !== "last") {
      field.focus({ preventScroll: true });
      return;
    }
    const items = this.items.filter((i) => !i.disabled && !i.hidden);
    if (items.some((i) => !i.hasUpdated)) {
      Promise.all(items.map((i) => i.updateComplete)).then(() => this.open && this.focusOnOpen(intent));
      return;
    }
    const checked = items.find((i) => i.type === "radio" && i.checked);
    const target = intent === "first" || intent === "content" ? checked ?? items[0] : intent === "last" ? items.at(-1) : void 0;
    if (target) {
      target.focus({ preventScroll: true });
      if (target === checked)
        revealInside(checked, this);
    } else
      this.panel?.focus({ preventScroll: true });
  }
  /** A menu that fits opens at its `placement`. One that would scroll there takes the side with more room, before the first paint. */
  onOpened() {
    super.onOpened();
    const panel = this.panel, anchor = this.anchored, [side, align] = this.placement.split("-");
    if (!panel || !anchor || panel.hasAttribute("data-sheet") || side !== "top" && side !== "bottom")
      return;
    this.cancelFit = readSoon(() => {
      const list = this.renderRoot.querySelector("bk-menu-list");
      if (!list || list.scrollHeight <= list.clientHeight + 1)
        return () => {
        };
      const box = anchor.getBoundingClientRect(), above = box.top, below = window.innerHeight - box.bottom;
      const roomier = above > below ? "top" : "bottom";
      if (roomier === side)
        return () => {
        };
      return () => {
        this.stopAnchor?.();
        this.stopAnchor = anchorPopover(panel, anchor, { placement: align ? `${roomier}-${align}` : roomier });
      };
    });
  }
  onClosed() {
    super.onClosed();
    this.cancelFit?.();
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
  /** The search field loads before the menu renders with it: the menu then opens with the focus in it. */
  renderParts() {
    return this.filter ? filterParts.start() : void 0;
  }
  get filterField() {
    return this.filter ? this.renderRoot?.querySelector(".filter bk-input-text") ?? null : null;
  }
  visibleItems() {
    return this.items.filter((i) => !i.disabled && !i.hidden);
  }
  /** Hides the items that do not match the query, and the labels and dividers of sections that are empty. */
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
    children.forEach((el, i) => {
      if (el.localName !== "bk-menu-label" && el.localName !== "bk-menu-divider")
        return;
      const rest = children.slice(i + 1);
      const end = rest.findIndex((c) => c.localName === "bk-menu-label" || c.localName === "bk-menu-divider");
      const section2 = end < 0 ? rest : rest.slice(0, end);
      const visible = section2.some((c) => !c.hidden);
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
    } else if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      this.visibleItems().find((i) => !i.inactive)?.click();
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
    if (changed.has("filter"))
      this.popupRole = this.filter ? "dialog" : "menu";
    const described = this.items.some((i) => !!i.description || !!i.querySelector(':scope > [slot="description"]'));
    described ? this.internals.states.add("described") : this.internals.states.delete("described");
  }
  /** The menu handles Esc and Tab. The list handles every other key (the menu forwards them while the panel itself has the focus). */
  onPanelKeydown(e) {
    const fromField = !!this.filterField && e.composedPath().includes(this.filterField);
    if (fromField && e.key !== "Escape" && e.key !== "Tab")
      return;
    if (this.filter && e.key === "ArrowUp" && this.itemFromEvent(e) === this.visibleItems()[0]) {
      e.preventDefault();
      this.filterField?.focus();
      return;
    }
    switch (e.key) {
      case "Escape":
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
    if (BkMenuItem.pointerInTransit(e))
      return;
    const item = this.itemFromEvent(e);
    if (item && !item.disabled && !containsDeep(item, deepActiveElement()))
      item.focus({ preventScroll: true });
  }
  onPointerLeave() {
    if (this.focusInPanel())
      this.panel?.focus({ preventScroll: true });
  }
  firstUpdated(changed) {
    super.firstUpdated(changed);
    const panel = this.panel;
    panel.addEventListener("pointermove", (e) => this.onPointerMove(e), { passive: true });
    panel.addEventListener("pointerleave", () => this.onPointerLeave(), { passive: true });
  }
  /** The panel (role=menu) contains a list. The list gives up its own menu role. */
  renderPanel() {
    const label = this.filterLabel || this.i18n.t("menuFilter");
    const empty = this.filter && this.query.trim() && !this.visibleItems().length;
    return html`<div class="header" part="header" ?hidden=${!this.slots.has("header")}><slot name="header"></slot></div>
      ${this.filter ? html`<div class="filter" part="filter">
        <bk-input-text type="search" size="sm" aria-label=${label} placeholder=${label} autocomplete="off"
          @input=${this.onFilterInput} @keydown=${this.onFilterKeydown}><bk-icon slot="start" name="search"></bk-icon></bk-input-text></div>` : nothing}
      <bk-menu-list part="list" role=${ifDefined(this.filter ? void 0 : "none")} label=${ifDefined(this.filter ? this.label || void 0 : void 0)} variant=${ifDefined(this.variant === "tiles" ? "tiles" : void 0)}><slot></slot></bk-menu-list>
      ${empty ? html`<div class="empty" role="status">${this.i18n.t("menuNoMatches")}</div>` : nothing}
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>`;
  }
}
define("bk-menu", BkMenu);
export {
  BkMenu
};
//# sourceMappingURL=bk-menu.js.map
