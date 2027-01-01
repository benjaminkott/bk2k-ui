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
import "#bk/i18n/parts/en/components/bk-menu-list.js";
import "#bk/i18n/parts/de/components/bk-menu-list.js";
function collectItems(el, out) {
  if (el instanceof BkMenuItem) {
    out.push(el);
    return;
  }
  const scope = el.parentElement?.closest("bk-menu, bk-menu-list") ?? null;
  for (const item of el.querySelectorAll("bk-menu-item"))
    if ((item.parentElement?.closest("bk-menu, bk-menu-list") ?? null) === scope)
      out.push(item);
}
class BkMenuList extends BkElement {
  static properties = {
    label: {},
    variant: { reflect: true, useDefault: true }
  };
  internals;
  i18n = new LocalizeController(this);
  typeahead = new Typeahead();
  /** The item that is the Tab stop. */
  current = null;
  itemsObserver = mutationObserver(() => this.requestUpdate());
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
    this.internals = this.attachInternals();
    this.internals.role = "menu";
    this.internals.ariaOrientation = "vertical";
    this.addEventListener("keydown", (e) => this.handleKeydown(e));
    this.addEventListener("click", (e) => {
      this.clicked = this.itemFromEvent(e);
    }, { capture: true });
    this.addEventListener("click", (e) => this.onClick(e));
    this.addEventListener("focusin", (e) => {
      const item = this.itemFromEvent(e);
      if (item)
        this.setTabStop(item);
    });
    this.addEventListener("remove", (e) => this.onRemove(e), true);
  }
  onRemove(e) {
    const item = this.itemFromEvent(e);
    if (!item || !item.matches(":focus-within"))
      return;
    const items = this.enabledItems;
    const i = items.indexOf(item);
    const next = items[i + 1] ?? items[i - 1];
    next?.focus();
  }
  children$ = new ChildrenController(this);
  static styles = [base, css`
    :host {
      display: grid; gap: var(--bk-menu-list-gap, var(--bk-row-spacing)); min-width: 0;
      --_bk-menu-row-pad: var(--bk-menu-row-pad, var(--bk-row-pad));
    }
    :host([variant="tiles"]) { grid-template-columns: repeat(var(--bk-menu-tile-columns, 4), max-content); justify-content: start; }
  `];
  /** The items of this list (not of nested menus), in order; works for slotted (re-slotted) children too. */
  get items() {
    const slot = this.renderRoot?.querySelector("slot");
    const roots = slot ? slot.assignedElements({ flatten: true }) : [...this.children];
    const out = [];
    for (const el of roots)
      collectItems(el, out);
    return out;
  }
  /** Items the keyboard can reach. */
  get enabledItems() {
    return this.items.filter((i) => !i.disabled && !i.hidden);
  }
  /** Focuses the first or last enabled item, or the one at `index` of `enabledItems`. */
  focusItem(which, options) {
    const items = this.enabledItems;
    const item = which === "first" ? items[0] : which === "last" ? items.at(-1) : items[which];
    item?.focus(options);
    return !!item;
  }
  willUpdate() {
    this.internals.ariaLabel = this.label || this.i18n.t("menu");
    this.internals.ariaOrientation = this.variant === "tiles" ? null : "vertical";
  }
  updated() {
    this.syncTiles();
    this.syncTabStop();
    this.itemsObserver.disconnect();
    this.itemsObserver.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "hidden"] });
    for (const item of this.items)
      this.itemsObserver.observe(item, { attributes: true, attributeFilter: ["disabled", "hidden"] });
  }
  /** Sets the tile look on the items. */
  syncTiles() {
    const tile = this.variant === "tiles";
    for (const i of this.items)
      i.tile = tile;
  }
  firstUpdated() {
    this.syncTabStop();
  }
  itemFromEvent(e) {
    const item = e.composedPath().find((n) => n instanceof BkMenuItem);
    return item && this.items.includes(item) ? item : void 0;
  }
  setTabStop(item) {
    this.current = item;
    for (const i of this.items)
      i.tabStop = i === item;
  }
  /** Sets exactly one enabled item as the Tab stop (the last focused one while it is usable). */
  syncTabStop() {
    const items = this.enabledItems;
    this.setTabStop(this.current && items.includes(this.current) ? this.current : items[0] ?? null);
  }
  /**
   * Applies the menu keyboard model to `e`. The list calls it for keys inside the list. A popover that
   * contains the list also forwards keys that the user presses while its panel has focus. It calls
   * `preventDefault()` on handled keys.
   */
  handleKeydown(e) {
    if (e.defaultPrevented)
      return;
    const items = this.enabledItems;
    const n = items.length;
    if (!n)
      return;
    const current = this.itemFromEvent(e);
    const i = current ? items.indexOf(current) : -1;
    const focus = (idx) => items[idx]?.focus();
    if (this.variant === "tiles" && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      const cols = Math.max(1, getComputedStyle(this).gridTemplateColumns.split(" ").length);
      const rtl = getComputedStyle(this).direction === "rtl";
      const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1, ArrowDown: cols, ArrowUp: -cols }[e.key];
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
          e.preventDefault();
          this.jumpTo(" ", items, i);
          break;
        }
        if (!current || i < 0)
          return;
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
  jumpTo(char, items, from) {
    const idx = this.typeahead.find(char, items.map((it) => it.text), from);
    if (idx >= 0)
      items[idx].focus();
  }
  clicked;
  onClick(e) {
    const item = this.clicked;
    this.clicked = void 0;
    if (!item || item.disabled)
      return;
    if (item.hasSubmenu) {
      item.openSubmenu(e.detail === 0 ? "first" : "none");
      return;
    }
    if (item.type === "checkbox")
      item.checked = !item.checked;
    else if (item.type === "radio") {
      for (const o of this.items)
        if (o.type === "radio" && o.name === item.name)
          o.checked = o === item;
    }
    emitDetail(this, "select", { value: item.effectiveValue, item }, true);
  }
  render() {
    return html`<slot @slotchange=${() => {
      if (this.children$.changed)
        this.requestUpdate();
    }}></slot>`;
  }
}
define("bk-menu-list", BkMenuList);
export {
  BkMenuList
};
//# sourceMappingURL=bk-menu-list.js.map
