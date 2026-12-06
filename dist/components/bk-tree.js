import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { StateController } from "../internal/state.js";
import { base } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import { LoadMoreController } from "../internal/virtual.js";
import { BkTreeItem } from "./bk-tree-item.js";
import "./bk-skeleton.js";
import { mutationObserver, lightDom } from "../internal/server.js";
class BkTree extends LitElement {
  static properties = {
    selection: { reflect: true, useDefault: true },
    loading: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" }
  };
  active = null;
  typeahead = new Typeahead();
  observer = mutationObserver(() => {
    this.restore();
    this.syncItems();
    this.syncFocus();
    this.requestUpdate();
  });
  /** Items the tree has seen: the tree checks a new item under a checked branch too. */
  known = /* @__PURE__ */ new WeakSet();
  /** `expanded` as the markup sets it. The item returns to it when the stored entry is removed. */
  authored = /* @__PURE__ */ new WeakMap();
  /** Items that already have the stored state. New items receive it when they arrive. */
  restored = /* @__PURE__ */ new WeakSet();
  stored = new StateController(this, () => this.persistKey && `tree:${this.persistKey}`, {
    onChange: () => {
      this.restored = /* @__PURE__ */ new WeakSet();
      this.restore();
    }
  });
  /** The role and the ARIA state: the host has only the attributes of the app. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.internals.role = "tree";
    this.selection = "single";
    this.loading = false;
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.items.length
    });
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusIn);
    this.addEventListener("toggle", this.onToggle, { capture: true });
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["expanded", "selected", "current", "disabled", "has-children"] });
    queueMicrotask(() => {
      this.restore();
      this.syncItems();
      this.syncFocus();
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, css`
    :host { display: block; }
    .loading-row {
      display: flex; align-items: center; min-block-size: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--bk-row-pad))));
      padding-inline: var(--bk-tree-item-padding, var(--bk-row-pad-inline));
    }
    .loading-row bk-skeleton { flex: 1; --bk-skeleton-width: var(--bk-tree-loading-width, 60%); }
    /* It covers the last stretch of the tree: the tree loads more when that stretch comes into view. */
    .sentinel {
      block-size: var(--bk-tree-loadmore-distance, var(--bk-space-16)); margin-block-start: calc(-1 * var(--bk-tree-loadmore-distance, var(--bk-space-16)));
      pointer-events: none;
    }
  `];
  /** All items in document order. */
  get items() {
    return [...lightDom(this)?.querySelectorAll("bk-tree-item") ?? []].filter((el) => el instanceof BkTreeItem && el.closest("bk-tree") === this);
  }
  /** The items the user can see: those whose ancestors are all open. */
  get visibleItems() {
    return this.items.filter((item) => {
      for (let p = item.parentItem; p; p = p.parentItem)
        if (!p.expanded)
          return false;
      return true;
    });
  }
  /** The selected item, if any (with `selection="multiple"`: the first one). */
  get selectedItem() {
    return this.items.find((i) => i.selected) ?? null;
  }
  /** All selected items in document order (with `selection="multiple"`: the checked ones, branches included). */
  get selectedItems() {
    return this.items.filter((i) => i.selected);
  }
  /** Focuses the item that Tab would enter at. */
  focus(options) {
    this.syncFocus();
    this.active?.focus(options);
  }
  /**
   * Selects `item` as the user would: fires the cancelable `select` and, unless cancelled, marks
   * it the one `selected` item. Returns false if the event was cancelled.
   */
  choose(item) {
    if (item.disabled)
      return true;
    if (this.selection !== "multiple") {
      if (!emitDetail(this, "select", { item, items: [item] }, true))
        return false;
      for (const i of this.items)
        i.selected = i === item;
      return true;
    }
    const on = !(item.selected && !item.mixed);
    const below = [item, ...item.querySelectorAll("bk-tree-item")].filter((i) => i instanceof BkTreeItem && (i === item || !i.disabled));
    const before = new Map(this.items.map((i) => [i, [i.selected, i.mixed]]));
    for (const i of below)
      i.selected = on;
    this.syncChecks();
    if (!emitDetail(this, "select", { item, items: this.selectedItems }, true)) {
      for (const [i, [sel, mixed]] of before) {
        i.selected = sel;
        i.mixed = mixed;
      }
      return false;
    }
    return true;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("selection"))
      this.syncItems();
  }
  /** Tells the items their place among their siblings and, with `selection="multiple"`, their check state. */
  syncItems() {
    const items = this.items;
    const multiple = this.selection === "multiple";
    const siblings = /* @__PURE__ */ new Map();
    for (const i of items) {
      const parent = i.parentItem ?? this;
      if (!siblings.has(parent))
        siblings.set(parent, []);
      siblings.get(parent).push(i);
      if (i.checkable !== multiple)
        i.checkable = multiple;
      if (!multiple && i.mixed)
        i.mixed = false;
    }
    for (const list of siblings.values())
      list.forEach((i, n) => i.setPlace(n + 1, list.length));
    if (multiple) {
      for (const i of items) {
        if (this.known.has(i))
          continue;
        this.known.add(i);
        const p = i.parentItem;
        if (p?.selected && !p.mixed && !i.disabled)
          i.selected = true;
      }
      this.syncChecks();
    } else
      for (const i of items)
        this.known.add(i);
  }
  /** Derives the state of every branch from the items below it: all checked, some (mixed) or none. */
  syncChecks() {
    const items = this.items;
    for (let k = items.length - 1; k >= 0; k--) {
      const i = items[k];
      const kids = i.childItems.filter((c) => !c.disabled);
      if (!kids.length) {
        if (i.mixed)
          i.mixed = false;
        continue;
      }
      const all = kids.every((c) => c.selected && !c.mixed);
      const some = kids.some((c) => c.selected || c.mixed);
      if (i.selected !== all)
        i.selected = all;
      if (i.mixed !== (!all && some))
        i.mixed = !all && some;
    }
  }
  /** Applies the stored open branches to the items that do not have them yet. */
  restore() {
    if (!this.persistKey)
      return;
    const open = this.stored.value;
    for (const item of this.items) {
      if (this.restored.has(item))
        continue;
      this.restored.add(item);
      if (!this.authored.has(item))
        this.authored.set(item, item.expanded);
      item.expanded = open ? open.includes(item.persistId) : this.authored.get(item);
    }
  }
  /** The user opened or closed a branch: store all open branches. */
  onToggle = (e) => {
    const item = e.target;
    if (!this.persistKey || !(item instanceof BkTreeItem) || item.closest("bk-tree") !== this)
      return;
    this.stored.set(this.items.filter((i) => i.isBranch && i.expanded).map((i) => i.persistId));
  };
  /** Sets exactly one item in the Tab order: the focused one, else the selected one, else the first. */
  syncFocus() {
    const visible = this.visibleItems.filter((i) => !i.disabled);
    if (this.active && !visible.includes(this.active)) {
      let p = this.active.parentItem;
      while (p && !visible.includes(p))
        p = p.parentItem;
      this.active = p;
    }
    const current = visible.find((i) => i.selected) ?? visible.find((i) => i.current);
    const entry = this.active ?? current ?? visible[0] ?? null;
    this.active = entry;
    for (const i of this.items) {
      const t = i === entry ? 0 : -1;
      if (i.tabIndex !== t)
        i.tabIndex = t;
    }
  }
  move(to) {
    if (!to)
      return;
    this.active = to;
    this.syncFocus();
    to.focus();
  }
  onFocusIn = (e) => {
    const item = e.target;
    if (item instanceof BkTreeItem && item.closest("bk-tree") === this && item !== this.active) {
      this.active = item;
      this.syncFocus();
    }
  };
  onKeydown = (e) => {
    const item = e.target;
    if (!(item instanceof BkTreeItem) || item.closest("bk-tree") !== this)
      return;
    const visible = this.visibleItems.filter((i) => !i.disabled || i === item);
    const at = visible.indexOf(item);
    const rtl = this.matches(":dir(rtl)");
    const typing = e.key === " " && this.typeahead.active;
    const key = typing ? "" : e.key === "ArrowRight" ? rtl ? "Left" : "Right" : e.key === "ArrowLeft" ? rtl ? "Right" : "Left" : e.key;
    switch (key) {
      case "ArrowDown":
        this.move(visible[at + 1]);
        break;
      case "ArrowUp":
        this.move(visible[at - 1]);
        break;
      case "Home":
        this.move(visible[0]);
        break;
      case "End":
        this.move(visible[visible.length - 1]);
        break;
      case "Right":
        if (!item.isBranch)
          break;
        if (!item.expanded)
          item.toggle(true);
        else
          this.move(item.childItems.find((c) => !c.disabled));
        break;
      case "Left":
        if (item.isBranch && item.expanded)
          item.toggle(false);
        else
          this.move(item.parentItem ?? void 0);
        break;
      case "Enter":
        if (!item.disabled)
          item.activate();
        break;
      case " ":
        if (!item.disabled)
          this.choose(item);
        break;
      case "*": {
        const siblings = item.parentItem?.childItems ?? this.items.filter((i) => !i.parentItem);
        for (const s of siblings)
          s.toggle(true);
        break;
      }
      default: {
        if (!Typeahead.accepts(e))
          return;
        const labels = visible.map((i2) => i2.label);
        const i = this.typeahead.find(e.key, labels, at, (k) => !visible[k].disabled);
        if (i >= 0)
          this.move(visible[i]);
        break;
      }
    }
    e.preventDefault();
  };
  updated(changed) {
    super.updated(changed);
    if (changed.has("loading"))
      this.internals.ariaBusy = this.loading ? "true" : null;
    if (changed.has("selection"))
      this.internals.ariaMultiSelectable = this.selection === "multiple" ? "true" : null;
  }
  render() {
    return html`<slot></slot>
      ${this.loading ? html`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : ""}
      <div class="sentinel" aria-hidden="true"></div>`;
  }
}
define("bk-tree", BkTree);
export {
  BkTree
};
//# sourceMappingURL=bk-tree.js.map
