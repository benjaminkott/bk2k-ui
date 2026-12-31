import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { DRAG_THRESHOLD, EDITABLE, LONG_PRESS, TOUCH_SLOP, autoScroll, preventEvent, scrollParents, suppressClick } from "../internal/drag.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { describeKeys, matchesKeys } from "../shortcuts.js";
import { StateController } from "../internal/state.js";
import { base } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import { LoadMoreController } from "../internal/virtual.js";
import { BkTreeItem } from "./bk-tree-item.js";
import "./bk-skeleton.js";
import { mutationObserver, lightDom } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-tree.js";
import "#bk/i18n/parts/de/components/bk-tree.js";
const OPEN_DELAY = 700;
const PICK_UP = "Mod+X";
class BkTree extends BkElement {
  static properties = {
    selection: { reflect: true, useDefault: true },
    loading: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" },
    reorderable: { type: Boolean, reflect: true },
    renamable: { type: Boolean, reflect: true },
    uncontrolled: { type: Boolean, reflect: true },
    ghost: { state: true }
  };
  i18n = new LocalizeController(this);
  drag = null;
  pending = null;
  active = null;
  typeahead = new Typeahead();
  observer = mutationObserver(() => {
    this.restore();
    this.syncItems();
    this.syncFocus();
    this.observer.takeRecords();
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
    this.reorderable = false;
    this.renamable = false;
    this.uncontrolled = false;
    this.ghost = "";
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.items.length
    });
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusIn);
    this.addEventListener("toggle", this.onToggle, { capture: true });
    this.addEventListener("pointerdown", this.onPointerDown);
    this.addEventListener("focusout", this.onFocusOut);
    this.addEventListener("dragstart", this.onNativeDrag);
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["expanded", "selected", "current", "disabled", "has-children", "fixed"] });
    queueMicrotask(() => {
      this.restore();
      this.syncItems();
      this.syncFocus();
      this.observer.takeRecords();
    });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    this.clearPending();
    this.end(false);
  }
  static styles = [base, css`
    :host { display: block; }
    /* The label of the dragged item follows the pointer. */
    .ghost {
      position: fixed; inset-block-start: 0; inset-inline-start: 0; z-index: 10; pointer-events: none;
      max-inline-size: var(--bk-measure-min); overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
      padding: var(--bk-row-pad) var(--bk-row-pad-inline); border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      background: var(--bk-tree-ghost-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-tree-ghost-shadow, var(--bk-layer-overlay-shadow));
      font-family: var(--bk-tree-item-font-family, var(--bk-font)); font-size: var(--bk-tree-item-font-size, var(--bk-text-sm));
      line-height: var(--bk-line-height-tight); color: var(--bk-text);
    }
    @media (forced-colors: active) { .ghost { border: var(--bk-border-width) solid CanvasText; } }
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
    if (changed.has("selection") || changed.has("reorderable") || changed.has("renamable"))
      this.syncItems();
    if (changed.has("reorderable") && !this.reorderable)
      this.end(false);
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
    const keys = describeKeys(PICK_UP, { locale: this.i18n.locale });
    for (const i of items) {
      const move = this.reorderable && this.canDrag(i);
      const rename = this.renamable && !i.disabled;
      const text = move && rename ? this.i18n.t("treeInstructionsMoveRename", { keys }) : move ? this.i18n.t("treeInstructionsMove", { keys }) : rename ? this.i18n.t("treeInstructionsRename") : "";
      if (i.instructions !== text)
        i.instructions = text;
    }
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
  focusItem(to) {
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
    if (item.renaming)
      return;
    if (this.drag?.mode === "keys") {
      this.keyboardStep(e, this.drag);
      return;
    }
    if (this.reorderable && !this.drag && matchesKeys(e, PICK_UP)) {
      if (this.canDrag(item)) {
        e.preventDefault();
        this.begin("keys", item);
      }
      return;
    }
    const visible = this.visibleItems.filter((i) => !i.disabled || i === item);
    const at = visible.indexOf(item);
    const rtl = this.matches(":dir(rtl)");
    const typing = e.key === " " && this.typeahead.active;
    const key = typing ? "" : e.key === "ArrowRight" ? rtl ? "Left" : "Right" : e.key === "ArrowLeft" ? rtl ? "Right" : "Left" : e.key;
    switch (key) {
      case "ArrowDown":
        this.focusItem(visible[at + 1]);
        break;
      case "ArrowUp":
        this.focusItem(visible[at - 1]);
        break;
      case "Home":
        this.focusItem(visible[0]);
        break;
      case "End":
        this.focusItem(visible[visible.length - 1]);
        break;
      case "Right":
        if (!item.isBranch)
          break;
        if (!item.expanded)
          item.toggle(true);
        else
          this.focusItem(item.childItems.find((c) => !c.disabled));
        break;
      case "Left":
        if (item.isBranch && item.expanded)
          item.toggle(false);
        else
          this.focusItem(item.parentItem ?? void 0);
        break;
      case "Enter":
        if (!item.disabled)
          item.activate();
        break;
      case " ":
        if (!item.disabled)
          this.choose(item);
        break;
      case "F2":
        if (!this.renamable)
          return;
        item.rename();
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
          this.focusItem(visible[i]);
        break;
      }
    }
    e.preventDefault();
  };
  /* ---------------------------------------------------------------- move */
  /** Whether the user can drag `item`. */
  canDrag(item) {
    return this.reorderable && !item.disabled && !item.fixed;
  }
  /** The items at the top level. */
  get topItems() {
    return [...this.children].filter((el) => el instanceof BkTreeItem);
  }
  siblingsOf(parent) {
    return parent ? parent.childItems : this.topItems;
  }
  /** Whether the dragged item can drop at `place`: not into itself or below itself, not into a leaf or a disabled item. */
  allowed(item, place) {
    const t = place.target;
    if (t === item || item.contains(t))
      return false;
    return place.position !== "into" || !t.leaf && !t.disabled;
  }
  /** The new parent and index of the dragged item for `place`, counted without the item. */
  resolve(d, place) {
    const { target, position } = place;
    if (position === "into")
      return { parent: target, index: target.childItems.filter((i) => i !== d.item).length };
    const parent = target.parentItem;
    const at = this.siblingsOf(parent).filter((i) => i !== d.item).indexOf(target);
    return { parent, index: position === "before" ? at : at + 1 };
  }
  /** Whether a drop at `place` leaves the item where it is. */
  unchanged(d, place) {
    const r = this.resolve(d, place);
    return r.parent === d.parent && r.index === d.index;
  }
  /** The visible items that can be a target: all but the dragged item and the items below it. */
  targets(d) {
    return this.visibleItems.filter((i) => i !== d.item && !d.item.contains(i));
  }
  /**
   * The places of the keyboard, from top to bottom: before each visible item and into it, and at the end after the
   * last item at the top level.
   */
  places(d) {
    const out = [];
    for (const target of this.targets(d)) {
      out.push({ target, position: "before" });
      if (this.allowed(d.item, { target, position: "into" }))
        out.push({ target, position: "into" });
    }
    const last = this.topItems.filter((i) => i !== d.item).at(-1);
    if (last)
      out.push({ target: last, position: "after" });
    return out;
  }
  /** The place under the point: the upper quarter of a row is before it, the lower quarter after it, the middle into it. */
  placeAt(d, x, y) {
    const box = this.getBoundingClientRect();
    if (x < box.left || x > box.right || y < box.top || y > box.bottom)
      return null;
    const rows = this.targets(d);
    if (!rows.length)
      return null;
    const own = d.item.getBoundingClientRect();
    if (y >= own.top && y < own.bottom)
      return null;
    let target = rows[0];
    let r = target.rowBox();
    let dist = Infinity;
    for (const row of rows) {
      const b = row.rowBox();
      const dd = Math.max(b.top - y, 0, y - b.bottom);
      if (dd < dist) {
        target = row;
        r = b;
        dist = dd;
      }
      if (dd === 0)
        break;
    }
    const f = (y - r.top) / r.height;
    const into = this.allowed(d.item, { target, position: "into" });
    let position = into ? f < 0.25 ? "before" : f > 0.75 ? "after" : "into" : f < 0.5 ? "before" : "after";
    if (position === "after" && target.expanded) {
      const first = target.childItems.find((c) => c !== d.item);
      if (first) {
        target = first;
        position = "before";
      }
    }
    return { target, position };
  }
  /** Shows `place` on its item (the line or the tint). */
  showPlace(d, place) {
    const old = d.place;
    if (old?.target === place?.target && old?.position === place?.position)
      return;
    if (old)
      old.target.dropPosition = "";
    d.place = place;
    if (place)
      place.target.dropPosition = place.position;
  }
  begin(mode, item, x = 0, y = 0) {
    const parent = item.parentItem;
    const row = item.rowBox();
    const d = {
      mode,
      item,
      parent,
      index: this.siblingsOf(parent).indexOf(item),
      place: null,
      x,
      y,
      offX: x - row.left,
      offY: y - row.top,
      raf: 0,
      scrollers: [],
      hover: null,
      hoverTimer: 0
    };
    this.drag = d;
    item.dragging = true;
    if (mode === "pointer") {
      this.ghost = item.label;
      d.scrollers = scrollParents(this);
      getSelection()?.removeAllRanges();
      document.addEventListener("selectstart", preventEvent, true);
      window.addEventListener("touchmove", preventEvent, { passive: false });
      window.addEventListener("keydown", this.onDragKey, true);
      const loop = () => {
        if (this.drag !== d)
          return;
        this.frame(d);
        d.raf = requestAnimationFrame(loop);
      };
      d.raf = requestAnimationFrame(loop);
    } else {
      this.showPlace(d, this.places(d).find((p) => this.unchanged(d, p)) ?? null);
      announce(this.i18n.t("treeMovePickedUp", { item: item.label }), { source: this });
    }
  }
  /** One frame of a pointer drag: scroll, move the label with the pointer, find the place, open a closed branch. */
  frame(d) {
    autoScroll(d.scrollers, d.x, d.y);
    const ghost = this.renderRoot.querySelector(".ghost");
    if (ghost)
      ghost.style.translate = `${Math.round(d.x - d.offX)}px ${Math.round(d.y - d.offY)}px`;
    const place = this.placeAt(d, d.x, d.y);
    this.showPlace(d, place);
    const closed = place?.position === "into" && place.target.isBranch && !place.target.expanded ? place.target : null;
    if (closed === d.hover)
      return;
    window.clearTimeout(d.hoverTimer);
    d.hover = closed;
    if (closed) {
      d.hoverTimer = window.setTimeout(() => {
        if (this.drag === d && d.hover === closed)
          closed.toggle(true);
      }, OPEN_DELAY);
    }
  }
  /** Ends the move. With `commit`, a drop at a new place fires `move` and, with `uncontrolled`, moves the node. */
  end(commit) {
    const d = this.drag;
    if (!d)
      return;
    this.drag = null;
    cancelAnimationFrame(d.raf);
    window.clearTimeout(d.hoverTimer);
    document.removeEventListener("selectstart", preventEvent, true);
    window.removeEventListener("touchmove", preventEvent);
    window.removeEventListener("keydown", this.onDragKey, true);
    this.ghost = "";
    d.item.dragging = false;
    const place = d.place;
    this.showPlace(d, null);
    const keyboard = d.mode === "keys";
    const name = d.item.label;
    const cancelled = () => {
      if (keyboard)
        announce(this.i18n.t("treeMoveCancelled", { item: name }), { source: this });
    };
    if (!commit || !place || this.unchanged(d, place)) {
      cancelled();
      return;
    }
    const { target, position } = place;
    const { parent, index } = this.resolve(d, place);
    const hadFocus = d.item.matches(":focus-within");
    if (!emitDetail(this, "move", { item: d.item, target, position, parent, index }, true)) {
      cancelled();
      return;
    }
    const key = position === "before" ? "treeMovedBefore" : position === "after" ? "treeMovedAfter" : "treeMovedInto";
    announce(this.i18n.t(key, { item: name, target: target.label }), { source: this });
    if (this.uncontrolled) {
      const rest = this.siblingsOf(parent).filter((i) => i !== d.item);
      const ref = rest[index] ?? null;
      if (ref)
        ref.before(d.item);
      else if (rest.length)
        rest[rest.length - 1].after(d.item);
      else
        (parent ?? this).append(d.item);
    }
    if (position === "into" && !target.expanded) {
      target.expanded = true;
      emitToggle(target, true);
    }
    if (keyboard || hadFocus) {
      const value = d.item.value;
      requestAnimationFrame(() => {
        const items = this.items;
        const moved = items.includes(d.item) && d.item.label === name ? d.item : items.find((i) => i.label === name && i.value === value);
        if (!moved || moved.matches(":focus-within"))
          return;
        this.active = moved;
        this.syncFocus();
        moved.focus(keyboard ? {} : { preventScroll: true, focusVisible: false });
      });
    }
  }
  keyboardStep(e, d) {
    if (e.key === "Tab") {
      this.end(false);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") {
      this.end(false);
      return;
    }
    if (e.key === "Enter" || e.key === " " || matchesKeys(e, "Mod+V")) {
      this.end(true);
      return;
    }
    const rtl = this.matches(":dir(rtl)");
    const key = e.key === "ArrowRight" ? rtl ? "Left" : "Right" : e.key === "ArrowLeft" ? rtl ? "Right" : "Left" : e.key;
    const target = d.place?.target;
    if (key === "Right" || key === "Left") {
      if (target?.isBranch && !target.contains(d.item))
        target.toggle(key === "Right");
      return;
    }
    const places = this.places(d);
    if (!places.length)
      return;
    const at = places.findIndex((p) => p.target === target && p.position === d.place?.position);
    const next = key === "ArrowDown" ? places[Math.min(places.length - 1, at + 1)] : key === "ArrowUp" ? places[Math.max(0, at - 1)] : key === "Home" ? places[0] : key === "End" ? places[places.length - 1] : null;
    if (!next || next === places[at])
      return;
    this.showPlace(d, next);
    (next.target.shadowRoot?.querySelector("[part~='row']") ?? next.target).scrollIntoView({ block: "nearest" });
    const msg = next.position === "before" ? "treeMoveBefore" : next.position === "after" ? "treeMoveAfter" : "treeMoveInto";
    announce(this.i18n.t(msg, { item: d.item.label, target: next.target.label }), { source: this });
  }
  onPointerDown = (e) => {
    if (!this.reorderable || this.drag || this.pending || e.button !== 0 || !e.isPrimary)
      return;
    const item = e.target?.closest?.("bk-tree-item");
    if (!(item instanceof BkTreeItem) || item.closest("bk-tree") !== this || !this.canDrag(item) || item.renaming)
      return;
    const path = e.composedPath();
    let onRow = false;
    for (const n of path) {
      if (n === item)
        break;
      if (!(n instanceof Element))
        continue;
      if (n.matches(EDITABLE))
        return;
      if (n.matches(".row"))
        onRow = true;
    }
    if (!onRow && e.target !== item)
      return;
    const longPress = e.pointerType === "touch";
    this.pending = { item, x: e.clientX, y: e.clientY, id: e.pointerId, longPress, timer: 0 };
    if (longPress)
      this.pending.timer = window.setTimeout(() => this.startPending(), LONG_PRESS);
    window.addEventListener("pointermove", this.onPointerMove, true);
    window.addEventListener("pointerup", this.onPointerUp, true);
    window.addEventListener("pointercancel", this.onPointerCancel, true);
    window.addEventListener("contextmenu", this.onContextMenu, true);
  };
  startPending() {
    const p = this.pending;
    if (!p || this.drag)
      return;
    window.clearTimeout(p.timer);
    p.timer = 0;
    this.begin("pointer", p.item, p.x, p.y);
  }
  onPointerMove = (e) => {
    const p = this.pending;
    if (!p || e.pointerId !== p.id)
      return;
    if (this.drag?.mode === "pointer") {
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      e.preventDefault();
      return;
    }
    const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.longPress) {
      if (dist > TOUCH_SLOP)
        this.clearPending();
      return;
    }
    if (dist < DRAG_THRESHOLD || this.drag)
      return;
    this.begin("pointer", p.item, p.x, p.y);
    this.drag.x = e.clientX;
    this.drag.y = e.clientY;
  };
  onPointerUp = (e) => {
    if (!this.pending || e.pointerId !== this.pending.id)
      return;
    const d = this.drag?.mode === "pointer" ? this.drag : null;
    if (d) {
      d.x = e.clientX;
      d.y = e.clientY;
      this.frame(d);
      suppressClick();
    }
    this.clearPending();
    if (d)
      this.end(true);
  };
  onPointerCancel = (e) => {
    if (!this.pending || e.pointerId !== this.pending.id)
      return;
    this.clearPending();
    if (this.drag?.mode === "pointer")
      this.end(false);
  };
  onContextMenu = (e) => {
    if (this.pending?.longPress || this.drag?.mode === "pointer")
      e.preventDefault();
  };
  clearPending() {
    if (this.pending?.timer)
      window.clearTimeout(this.pending.timer);
    this.pending = null;
    window.removeEventListener("pointermove", this.onPointerMove, true);
    window.removeEventListener("pointerup", this.onPointerUp, true);
    window.removeEventListener("pointercancel", this.onPointerCancel, true);
    window.removeEventListener("contextmenu", this.onContextMenu, true);
  }
  /** Escape during a pointer drag. */
  onDragKey = (e) => {
    if (e.key !== "Escape" || this.drag?.mode !== "pointer")
      return;
    e.preventDefault();
    e.stopPropagation();
    this.clearPending();
    this.end(false);
  };
  /** The native drag of a link conflicts with the pointer drag. */
  onNativeDrag = (e) => {
    if (this.pending || this.drag)
      e.preventDefault();
  };
  /** The focus leaves the tree during a keyboard move: cancel. */
  onFocusOut = (e) => {
    if (this.drag?.mode !== "keys")
      return;
    const to = e.relatedTarget;
    if (to && this.contains(to))
      return;
    this.end(false);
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
      <div class="sentinel" aria-hidden="true"></div>
      ${this.ghost ? html`<div class="ghost" part="ghost" aria-hidden="true">${this.ghost}</div>` : nothing}`;
  }
}
define("bk-tree", BkTree);
export {
  BkTree
};
//# sourceMappingURL=bk-tree.js.map
