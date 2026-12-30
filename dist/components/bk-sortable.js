import { LitElement, css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { DRAG_THRESHOLD, EDITABLE, LONG_PRESS, TOUCH_SLOP, autoScroll, preventEvent, scrollParents, suppressClick } from "../internal/drag.js";
import { emitDetail } from "../internal/events.js";
import { handleMenu, handleMenuStyles, openHandleMenu } from "../internal/handle-menu.js";
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { base, srOnly } from "../internal/styles.js";
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-forward.js";
import "../icons/set/arrow-up.js";
import "../icons/set/keyboard.js";
import "../icons/set/vertical-align-bottom.js";
import "../icons/set/vertical-align-top.js";
import "#bk/i18n/parts/en/components/bk-sortable.js";
import "#bk/i18n/parts/de/components/bk-sortable.js";
import "#bk/i18n/parts/load/components/bk-sortable.js";
let active = null;
const lists = /* @__PURE__ */ new Set();
const claimed = /* @__PURE__ */ new WeakSet();
const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";
const itemStyles = css`
  @layer bk.components {
    :is(bk-sortable, bk-item-group):not([disabled]) [data-sortable-grip] { cursor: var(--bk-sortable-cursor, grab); }
    :is(bk-sortable, bk-item-group):not([disabled]) [data-sortable-grip="handle"] { touch-action: none; }
    :is(bk-sortable, bk-item-group) [data-sortable-grip]:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The lifted item leaves the flow at its own size, also when the app positions it (!important): the placeholder fills its place. */
    :is(bk-sortable, bk-item-group) > [data-sortable-dragging] {
      position: absolute !important; z-index: 2; margin: 0;
      inline-size: var(--_bk-sortable-w); block-size: var(--_bk-sortable-h);
      translate: var(--_bk-sortable-x, 0px) var(--_bk-sortable-y, 0px);
      box-shadow: var(--bk-sortable-lifted-shadow, var(--bk-layer-overlay-shadow));
      opacity: var(--bk-sortable-lifted-opacity, 0.92);
      cursor: var(--bk-sortable-dragging-cursor, grabbing);
    }
    :is(bk-sortable, bk-item-group) > [data-sortable-dragging] [data-sortable-grip], :is(bk-sortable, bk-item-group) > [data-sortable-dragging][data-sortable-grip] {
      cursor: var(--bk-sortable-dragging-cursor, grabbing);
    }
    /* swap: the item that changes places with the lifted one. */
    :is(bk-sortable, bk-item-group) > [data-sortable-target] {
      outline: calc(2 * var(--bk-border-width)) dashed var(--bk-sortable-placeholder-border, var(--bk-line-strong)); outline-offset: var(--bk-focus-offset);
    }
    @media (forced-colors: active) {
      :is(bk-sortable, bk-item-group) > [data-sortable-dragging] { outline: var(--bk-border-width) solid Highlight; }
    }
  }
`;
class BkSortable extends LitElement {
  static properties = {
    orientation: { reflect: true, useDefault: true },
    group: { reflect: true, useDefault: true },
    handle: { reflect: true, useDefault: true },
    label: {},
    uncontrolled: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    swap: { type: Boolean, reflect: true },
    message: { state: true },
    moves: { state: true }
  };
  menuName = "";
  i18n = new LocalizeController(this);
  pending = null;
  restoreFocus = 0;
  /** The default of `handle`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
  get defaultHandle() {
    return "";
  }
  constructor() {
    super();
    this.orientation = "vertical";
    this.group = "";
    this.handle = this.defaultHandle;
    this.label = "";
    this.uncontrolled = false;
    this.disabled = false;
    this.swap = false;
    this.message = "";
    this.moves = [];
    this.addEventListener("pointerdown", this.onPointerDown);
    this.addEventListener("keydown", this.onKeyDown);
    this.addEventListener("click", this.onClick);
    this.addEventListener("focusout", this.onFocusOut);
    this.addEventListener("dragstart", this.onNativeDrag);
  }
  static styles = [base, srOnly, handleMenuStyles, css`
    :host {
      position: relative; display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0;
      gap: var(--bk-sortable-gap, var(--bk-space-flow));
      min-block-size: var(--bk-sortable-min-block-size, auto);
    }
    :host([orientation="horizontal"]) {
      display: flex; flex-wrap: wrap; align-items: center;
      gap: var(--bk-sortable-gap, var(--bk-space-cluster));
    }
    :host([orientation="grid"]) {
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-sortable-min, 160px), 100%), 1fr));
      gap: var(--bk-sortable-gap, var(--bk-space-components));
    }
    /* The placeholder is a sibling of the slot: with \`order\` it stands between the slotted items. */
    .placeholder {
      pointer-events: none; min-inline-size: 0; block-size: var(--_bk-sortable-h);
      background: var(--bk-sortable-placeholder-bg, var(--bk-neutral-soft));
      border: var(--bk-border-width) dashed var(--bk-sortable-placeholder-border, var(--bk-line-strong));
      border-radius: var(--bk-sortable-placeholder-radius, var(--_bk-sortable-r));
    }
    .placeholder[hidden] { display: none; }
    :host([orientation="horizontal"]) .placeholder { inline-size: var(--_bk-sortable-w); }
    @media (forced-colors: active) { .placeholder { border-color: Highlight; } }
  `];
  connectedCallback() {
    super.connectedCallback();
    lists.add(this);
    adoptLightStyles(this, itemStyles);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    lists.delete(this);
    this.clearPending();
    if (active && (active.origin === this || active.target === this))
      this.end(false);
  }
  /** The items: element children that are not hidden. */
  get items() {
    return [...this.children].filter((el) => el instanceof HTMLElement && !el.hidden && !["TEMPLATE", "SCRIPT", "STYLE"].includes(el.tagName));
  }
  updated(changed) {
    super.updated(changed);
    this.syncItems();
  }
  /* ---------------------------------------------------------------- items */
  get placeholder() {
    return this.renderRoot.querySelector(".placeholder");
  }
  handleOf(item) {
    const sel = this.handle || "[data-sortable-handle]";
    return item.matches(sel) ? null : item.querySelector(sel);
  }
  gripOf(item) {
    return this.handleOf(item) ?? item;
  }
  canDrag(item) {
    return !this.disabled && !item.hasAttribute("data-sortable-disabled") && !item.hasAttribute("data-sortable-empty");
  }
  itemOf(node) {
    let n = node;
    while (n && n.parentNode !== this)
      n = n.parentNode;
    return n instanceof HTMLElement && this.items.includes(n) ? n : null;
  }
  nameOf(item) {
    const text = item.dataset.sortableLabel || item.getAttribute("aria-label") || item.textContent || "";
    return text.replace(/\s+/g, " ").trim().slice(0, 80);
  }
  /** Marks the grips and makes them focusable, named and described (in `updated` and on slotchange, not in render). */
  syncItems() {
    const description = this.disabled ? null : this.i18n.t("sortableInstructions");
    for (const item of this.items) {
      const handle = this.handleOf(item);
      const grip = handle ?? item;
      if (!this.canDrag(item)) {
        grip.removeAttribute("data-sortable-grip");
        setTriggerAria(grip, { description: null, haspopup: null });
        continue;
      }
      grip.setAttribute("data-sortable-grip", handle ? "handle" : "item");
      const focusable = grip.matches(FOCUSABLE) || !!grip.shadowRoot?.delegatesFocus;
      if (!focusable)
        grip.tabIndex = 0;
      if (handle && !focusable && !handle.hasAttribute("role"))
        handle.setAttribute("role", "button");
      if (handle && !handle.hasAttribute("aria-label") && !handle.hasAttribute("label") && !handle.textContent?.trim()) {
        handle.setAttribute("aria-label", this.i18n.t("sortableHandle", { item: this.nameOf(item) }));
      }
      setTriggerAria(grip, { description, haspopup: handle ? "menu" : null });
    }
  }
  /* ---------------------------------------------------------------- geometry */
  get rtl() {
    return getComputedStyle(this).direction === "rtl";
  }
  /** Items without the dragged one: the indices of `to` count in this list. */
  rest(d) {
    return this.items.filter((i) => i !== d.item);
  }
  /** Whether a drop at `to` keeps every fixed item of this list at its index. */
  allowed(d, to) {
    const before = this.items;
    if (this.swap)
      return !before[to]?.hasAttribute("data-sortable-disabled");
    const after = before.filter((i) => i !== d.item);
    after.splice(to, 0, d.item);
    return before.every((el, i) => !el.hasAttribute("data-sortable-disabled") || after.indexOf(el) === i);
  }
  /** The allowed index closest to `to` (with priority for the direction `dir`), or null. */
  nearestAllowed(d, to, dir = 0) {
    const max = this.rest(d).length;
    if (to < 0 || to > max)
      return null;
    if (this.allowed(d, to))
      return to;
    for (let k = 1; k <= max; k++) {
      const order = dir < 0 ? [to - k] : dir > 0 ? [to + k] : [to - k, to + k];
      for (const t of order)
        if (t >= 0 && t <= max && this.allowed(d, t))
          return t;
    }
    return null;
  }
  /** Insertion index for a point, among the items without the dragged one. */
  indexAt(d, x, y) {
    if (this.swap)
      return this.placeAt(d, x, y);
    const items = this.rest(d);
    const rtl = this.rtl;
    const before = (r) => rtl ? x > r.left + r.width / 2 : x < r.left + r.width / 2;
    for (let i = 0; i < items.length; i++) {
      const r = items[i].getBoundingClientRect();
      if (this.orientation === "vertical" ? y < r.top + r.height / 2 : this.orientation === "horizontal" ? before(r) : y < r.top || y <= r.bottom && before(r))
        return i;
    }
    return items.length;
  }
  /** With `swap`: the box of the place `i`. The placeholder stands at the place of the lifted item. */
  boxOf(d, i) {
    const item = this.items[i];
    return (item === d.item ? this.placeholder : item)?.getBoundingClientRect();
  }
  /** With `swap`: the place whose centre is nearest to the point. */
  placeAt(d, x, y) {
    let best = d.from, dist = Infinity;
    for (let i = 0; i < this.items.length; i++) {
      const r = this.boxOf(d, i);
      const dd = r ? (r.left + r.width / 2 - x) ** 2 + (r.top + r.height / 2 - y) ** 2 : Infinity;
      if (dd < dist)
        [best, dist] = [i, dd];
    }
    return best;
  }
  /**
   * Shows the placeholder at index `to` (null hides it). The items get an \`order\` around it, so the
   * list moves them aside without a change of the DOM. The app (or Lit) keeps its nodes in place.
   */
  showPlaceholder(d, to) {
    const el = this.placeholder;
    const rest = d ? this.rest(d) : this.items;
    this.toggleAttribute("data-sortable-at-start", !!d && to === 0);
    if (this.swap) {
      this.items.forEach((item, i) => item.toggleAttribute("data-sortable-target", !!d && i === to && item !== d.item));
      if (d && to !== null)
        to = d.from;
    }
    if (!d || to === null) {
      if (el)
        el.hidden = true;
      for (const item of rest)
        item.style.removeProperty("order");
      for (const v of ["--_bk-sortable-w", "--_bk-sortable-h", "--_bk-sortable-r"])
        if (this !== d?.origin)
          this.style.removeProperty(v);
      return;
    }
    this.style.setProperty("--_bk-sortable-w", `${d.w}px`);
    this.style.setProperty("--_bk-sortable-h", `${d.h}px`);
    this.style.setProperty("--_bk-sortable-r", d.r);
    rest.forEach((item, i) => item.style.setProperty("order", String(2 * i + 2)));
    if (!el)
      return;
    el.style.order = String(2 * to + 1);
    el.toggleAttribute("data-first", to === 0);
    el.hidden = false;
  }
  /** Whether the point is on the placeholder of this list. */
  onPlaceholder(x, y) {
    const el = this.placeholder;
    if (!el || el.hidden)
      return false;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }
  /** Puts the lifted item over the placeholder (keyboard moves). */
  coverPlaceholder(d) {
    const ph = (d.target ?? d.origin).placeholder;
    if (!ph || ph.hidden)
      return;
    const p = this.swap && this.boxOf(d, d.to) || ph.getBoundingClientRect();
    const r = d.item.getBoundingClientRect();
    d.tx = p.left - (r.left - d.tx);
    d.ty = p.top - (r.top - d.ty);
    d.origin.style.setProperty("--_bk-sortable-x", `${d.tx}px`);
    d.origin.style.setProperty("--_bk-sortable-y", `${d.ty}px`);
  }
  /* ---------------------------------------------------------------- drag lifecycle */
  begin(mode, item, x = 0, y = 0, silent = false) {
    const from = this.items.indexOf(item);
    const r = item.getBoundingClientRect();
    active = {
      mode,
      item,
      origin: this,
      from,
      target: this,
      to: from,
      x,
      y,
      offX: x - r.left,
      offY: y - r.top,
      tx: 0,
      ty: 0,
      raf: 0,
      scrollers: [],
      w: r.width,
      h: r.height,
      r: getComputedStyle(item).borderRadius
    };
    this.showPlaceholder(active, from);
    item.setAttribute("data-sortable-dragging", "");
    if (mode === "pointer") {
      active.scrollers = scrollParents(this);
      getSelection()?.removeAllRanges();
      document.addEventListener("selectstart", preventEvent, true);
      window.addEventListener("touchmove", preventEvent, { passive: false });
      window.addEventListener("keydown", this.onDragKey, true);
      const loop = () => {
        if (!active || active.mode !== "pointer")
          return;
        this.frame(active);
        active.raf = requestAnimationFrame(loop);
      };
      this.frame(active);
      active.raf = requestAnimationFrame(loop);
    } else {
      this.coverPlaceholder(active);
      if (!silent)
        this.announce("sortablePickedUp", item, from, this.items.length);
    }
  }
  /** One frame of a pointer drag: scroll, follow the pointer, find the target. */
  frame(d) {
    autoScroll(d.scrollers, d.x, d.y);
    const r = d.item.getBoundingClientRect();
    d.tx = d.x - d.offX - (r.left - d.tx);
    d.ty = d.y - d.offY - (r.top - d.ty);
    this.style.setProperty("--_bk-sortable-x", `${d.tx}px`);
    this.style.setProperty("--_bk-sortable-y", `${d.ty}px`);
    const list = this.listAt(d.x, d.y);
    if (!this.swap && list === d.target && list.onPlaceholder(d.x, d.y))
      return;
    const to = list.nearestAllowed(d, list.indexAt(d, d.x, d.y));
    if (list === d.target && to === d.to)
      return;
    if (d.target && d.target !== list)
      d.target.showPlaceholder(null, null);
    d.target = to === null ? null : list;
    d.to = to ?? d.from;
    list.showPlaceholder(d, to);
  }
  /** Lists that accept items from this list, in document order. */
  peers() {
    if (!this.group || this.swap)
      return [this];
    return [...lists].filter((l) => l === this || l.group === this.group && !l.disabled && !l.swap && l.isConnected).sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
  }
  /** The list under the point, else the closest list of the group. */
  listAt(x, y) {
    let best = this;
    let dist = Infinity;
    for (const l of this.peers()) {
      const r = l.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const dd = dx * dx + dy * dy;
      if (dd < dist || dd === 0 && dist === 0 && best.contains(l)) {
        best = l;
        dist = dd;
      }
    }
    return best;
  }
  /** Ends the drag. With `commit`, fires `reorder` and moves the node if `uncontrolled` is set. */
  end(commit) {
    const d = active;
    if (!d)
      return;
    active = null;
    cancelAnimationFrame(d.raf);
    document.removeEventListener("selectstart", preventEvent, true);
    window.removeEventListener("touchmove", preventEvent);
    window.removeEventListener("keydown", this.onDragKey, true);
    d.item.removeAttribute("data-sortable-dragging");
    d.origin.style.removeProperty("--_bk-sortable-x");
    d.origin.style.removeProperty("--_bk-sortable-y");
    for (const l of lists)
      l.showPlaceholder(null, null);
    for (const v of ["--_bk-sortable-w", "--_bk-sortable-h", "--_bk-sortable-r"])
      d.origin.style.removeProperty(v);
    const target = d.target;
    const keyboard = d.mode === "keyboard";
    const focused = () => d.origin.getRootNode().activeElement;
    const hadFocus = d.item.contains(focused());
    if (!commit || !target || target === d.origin && d.to === d.from) {
      if (keyboard)
        this.announce(commit ? "sortableDropped" : "sortableCancelled", d.item, d.from, d.origin.items.length);
      return;
    }
    const detail = { item: d.item, from: d.from, to: d.to, fromList: d.origin, toList: target };
    if (!emitDetail(d.origin, "reorder", detail, true)) {
      this.announce("sortableCancelled", d.item, d.from, d.origin.items.length);
      return;
    }
    const total = target === d.origin ? target.items.length : target.items.length + 1;
    const across = target !== d.origin && target.label;
    this.announce(across ? "sortableDroppedList" : "sortableDropped", d.item, d.to, total, target.label);
    if (d.origin.uncontrolled && d.origin.swap) {
      const other = target.items[d.to];
      const after = other.nextSibling;
      if (after === d.item)
        target.insertBefore(d.item, other);
      else {
        target.insertBefore(other, d.item);
        target.insertBefore(d.item, after);
      }
      target.syncItems();
    } else if (d.origin.uncontrolled) {
      const rest = target.items.filter((i) => i !== d.item);
      const ref = rest[d.to] ?? (rest.length ? rest[rest.length - 1].nextSibling : null);
      target.insertBefore(d.item, ref);
      target.syncItems();
    }
    if (keyboard || hadFocus) {
      cancelAnimationFrame(this.restoreFocus);
      this.restoreFocus = requestAnimationFrame(() => {
        const item = target.items[d.to];
        if (!item || item.contains(focused()))
          return;
        target.gripOf(item).focus(keyboard ? { preventScroll: false } : { preventScroll: true, focusVisible: false });
      });
    }
  }
  announce(key, item, index, total, list = "") {
    this.message = this.i18n.t(key, { item: this.nameOf(item), position: index + 1, total, list });
  }
  /* ---------------------------------------------------------------- handle menu */
  /** Moves `item` to index `to` of `target` with the keyboard code: `reorder`, announcement and focus are the same. */
  moveItem(item, target, to, dir) {
    if (active || !this.canDrag(item))
      return;
    this.begin("keyboard", item, 0, 0, true);
    const d = active;
    const at = target.nearestAllowed(d, to, dir);
    if (at === null || target === this && at === d.from) {
      this.end(false);
      return;
    }
    d.target = target;
    d.to = at;
    this.end(true);
  }
  /** The moves that apply to `item` now. */
  movesOf(item) {
    const from = this.items.indexOf(item);
    const probe = { item };
    const last = this.rest(probe).length;
    const can = (to, dir) => {
      const at = this.nearestAllowed(probe, to, dir);
      return at !== null && at !== from;
    };
    const t = (key) => this.i18n.t(key);
    const own = (key, icon, label, to, dir) => ({
      key,
      icon,
      label,
      disabled: !can(to, dir),
      run: () => this.moveItem(item, this, to, dir)
    });
    const actions = [
      own("up", "arrow-up", t("sortableMoveUp"), from - 1, -1),
      own("down", "arrow-down", t("sortableMoveDown"), from + 1, 1),
      own("top", "vertical-align-top", t("sortableMoveTop"), 0, 1),
      own("bottom", "vertical-align-bottom", t("sortableMoveBottom"), last, -1)
    ];
    const others = this.peers().filter((l) => l !== this);
    others.forEach((list, k) => {
      const name = list.label || this.i18n.t("sortableListN", { n: this.peers().indexOf(list) + 1 });
      const end = list.items.length;
      actions.push({
        key: `list-${k}`,
        icon: this.matches(":dir(rtl)") ? "arrow-back" : "arrow-forward",
        label: this.i18n.t("sortableMoveToList", { list: name }),
        divider: k === 0,
        disabled: list.nearestAllowed(probe, end, -1) === null,
        run: () => this.moveItem(item, list, end, -1)
      });
    });
    return actions;
  }
  /** Opens the menu of moves for the item of `handle`. */
  openMenu(item, handle, point) {
    if (active || !this.canDrag(item))
      return;
    this.menuName = this.i18n.t("sortableHandle", { item: this.nameOf(item) });
    this.moves = this.movesOf(item);
    void openHandleMenu(this, handle, point);
  }
  /** A click on a handle opens the menu. The code stops the click at the end of a drag. Keyboard clicks have `detail` 0. */
  onClick = (e) => {
    if (this.disabled || active || e.detail === 0 || claimed.has(e) || e.button !== 0)
      return;
    const item = this.itemOf(e.target);
    const handle = item && this.handleOf(item);
    if (!item || !handle || !handle.contains(e.target))
      return;
    claimed.add(e);
    this.openMenu(item, handle, { x: e.clientX, y: handle.getBoundingClientRect().bottom });
  };
  /* ---------------------------------------------------------------- pointer */
  onPointerDown = (e) => {
    if (active || this.disabled || e.button !== 0 || !e.isPrimary || claimed.has(e))
      return;
    const item = this.itemOf(e.target);
    if (!item || !this.canDrag(item))
      return;
    const handle = this.handleOf(item);
    if (handle && !handle.contains(e.target))
      return;
    if (!handle) {
      for (const n of e.composedPath()) {
        if (n === item)
          break;
        if (n instanceof Element && n.matches(EDITABLE))
          return;
      }
    }
    claimed.add(e);
    const longPress = e.pointerType === "touch" && !handle;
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
    if (!p || active)
      return;
    window.clearTimeout(p.timer);
    p.timer = 0;
    this.begin("pointer", p.item, p.x, p.y);
  }
  onPointerMove = (e) => {
    const p = this.pending;
    if (!p || e.pointerId !== p.id)
      return;
    if (active?.mode === "pointer" && active.origin === this) {
      active.x = e.clientX;
      active.y = e.clientY;
      e.preventDefault();
      return;
    }
    const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.longPress) {
      if (dist > TOUCH_SLOP)
        this.clearPending();
      return;
    }
    if (dist < DRAG_THRESHOLD)
      return;
    this.begin("pointer", p.item, p.x, p.y);
    active.x = e.clientX;
    active.y = e.clientY;
  };
  onPointerUp = (e) => {
    if (!this.pending || e.pointerId !== this.pending.id)
      return;
    const dragged = active?.mode === "pointer" && active.origin === this;
    if (dragged) {
      active.x = e.clientX;
      active.y = e.clientY;
      this.frame(active);
      suppressClick();
    }
    this.clearPending();
    if (dragged)
      this.end(true);
  };
  onPointerCancel = (e) => {
    if (!this.pending || e.pointerId !== this.pending.id)
      return;
    this.clearPending();
    if (active?.mode === "pointer" && active.origin === this)
      this.end(false);
  };
  onContextMenu = (e) => {
    if (this.pending?.longPress || active?.mode === "pointer")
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
    if (e.key !== "Escape" || active?.mode !== "pointer")
      return;
    e.preventDefault();
    e.stopPropagation();
    this.clearPending();
    this.end(false);
  };
  /** The native drag and drop of links and images in an item conflicts with the pointer drag. */
  onNativeDrag = (e) => {
    if (this.pending || active)
      e.preventDefault();
  };
  /* ---------------------------------------------------------------- keyboard */
  onKeyDown = (e) => {
    if (active?.mode === "keyboard") {
      if (active.origin === this)
        this.keyboardStep(e, active);
      return;
    }
    if (!active && !this.disabled && !claimed.has(e) && (e.key === "ContextMenu" || e.key === "F10" && e.shiftKey)) {
      const item2 = this.itemOf(e.target);
      const handle = item2 && this.handleOf(item2);
      if (item2 && handle?.contains(e.target)) {
        e.preventDefault();
        claimed.add(e);
        this.openMenu(item2, handle);
      }
      return;
    }
    if (active || this.disabled || claimed.has(e) || e.key !== " " && e.key !== "Enter" || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)
      return;
    const item = this.itemOf(e.target);
    if (!item || !this.canDrag(item))
      return;
    const grip = this.gripOf(item);
    if (grip === item ? e.target !== item : !grip.contains(e.target))
      return;
    e.preventDefault();
    claimed.add(e);
    this.begin("keyboard", item);
  };
  keyboardStep(e, d) {
    const key = e.key;
    if (key === "Tab") {
      this.end(false);
      return;
    }
    if (key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      this.end(false);
      return;
    }
    if (key === " " || key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      this.end(true);
      return;
    }
    const list = d.target ?? this;
    const o = list.orientation;
    const rtl = list.rtl;
    const back = rtl ? "ArrowRight" : "ArrowLeft";
    const fwd = rtl ? "ArrowLeft" : "ArrowRight";
    const max = list.rest(d).length;
    let step = 0;
    let jump = null;
    let switchList = 0;
    if (key === "Home")
      jump = 0;
    else if (key === "End")
      jump = max;
    else if (o === "vertical") {
      if (key === "ArrowUp")
        step = -1;
      else if (key === "ArrowDown")
        step = 1;
      else if (key === back)
        switchList = -1;
      else if (key === fwd)
        switchList = 1;
    } else if (o === "horizontal") {
      if (key === back)
        step = -1;
      else if (key === fwd)
        step = 1;
      else if (key === "ArrowUp")
        switchList = -1;
      else if (key === "ArrowDown")
        switchList = 1;
    } else {
      if (key === back)
        step = -1;
      else if (key === fwd)
        step = 1;
      else if (key === "ArrowUp" || key === "ArrowDown")
        step = (key === "ArrowUp" ? -1 : 1) * list.columns();
    }
    if (!step && jump === null && !switchList)
      return;
    e.preventDefault();
    e.stopPropagation();
    let target = list;
    let to;
    if (switchList) {
      const peers = this.peers();
      const next = peers[peers.indexOf(list) + switchList];
      if (!next)
        return;
      target = next;
      to = next.nearestAllowed(d, Math.min(d.to, next.rest(d).length));
    } else if (jump !== null) {
      to = list.nearestAllowed(d, jump, jump === 0 ? 1 : -1);
    } else {
      to = list.nearestAllowed(d, Math.max(0, Math.min(max, d.to + step)), Math.sign(step));
      if (to === d.to)
        return;
    }
    if (to === null)
      return;
    if (d.target && d.target !== target)
      d.target.showPlaceholder(null, null);
    d.target = target;
    d.to = to;
    target.showPlaceholder(d, to);
    this.coverPlaceholder(d);
    (target.swap ? target.items[to] : target.placeholder)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    const total = target === this ? target.items.length : target.items.length + 1;
    this.announce(target !== this && target.label ? "sortableMovedList" : "sortableMoved", d.item, to, total, target.label);
  }
  /** Columns of the grid: the boxes in the first row (the lifted item is out of the flow, and the placeholder occupies a cell). */
  columns() {
    const ph = this.placeholder;
    const boxes = [...this.items.filter((i) => !i.hasAttribute("data-sortable-dragging")), ...ph && !ph.hidden ? [ph] : []].map((el) => el.getBoundingClientRect().top);
    if (!boxes.length)
      return 1;
    const top = Math.min(...boxes);
    return Math.max(1, boxes.filter((t) => Math.abs(t - top) < 1).length);
  }
  onFocusOut = (e) => {
    const d = active;
    if (d?.mode !== "keyboard" || d.origin !== this)
      return;
    const to = e.relatedTarget;
    if (to && d.item.contains(to))
      return;
    this.end(false);
  };
  /** The placeholder. A list that extends this class renders it right after its slot, in the same layout box. */
  renderPlaceholder() {
    return html`<div class="placeholder" part="placeholder" aria-hidden="true" hidden></div>`;
  }
  /** The live region and the handle menu. A list that extends this class renders them next to its slot. */
  renderSortable() {
    return html`<span class="sr-only" aria-live="polite" aria-atomic="true">${this.message}</span>
      ${this.moves.length ? handleMenu(this.menuName, this.moves) : nothing}`;
  }
  render() {
    return html`<slot @slotchange=${() => this.syncItems()}></slot>${this.renderPlaceholder()}${this.renderSortable()}`;
  }
}
define("bk-sortable", BkSortable);
export {
  BkSortable
};
//# sourceMappingURL=bk-sortable.js.map
