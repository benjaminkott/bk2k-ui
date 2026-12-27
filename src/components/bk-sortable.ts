import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { define } from "../internal/define.js";
import { DRAG_THRESHOLD, EDITABLE, LONG_PRESS, TOUCH_SLOP, autoScroll, preventEvent, scrollParents, suppressClick } from "../internal/drag.js";
import { emitDetail } from "../internal/events.js";
import { handleMenu, handleMenuStyles, openHandleMenu, type HandleAction } from "../internal/handle-menu.js";
// The handle menu loads its elements late. This element imports them: its menu is there at once.
import "./bk-menu-context.js";
import "./bk-menu-divider.js";
import "./bk-menu-item.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { base, srOnly } from "../internal/styles.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/arrow-back.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-forward.js";
import "../icons/set/arrow-up.js";
import "../icons/set/keyboard.js";
import "../icons/set/vertical-align-bottom.js";
import "../icons/set/vertical-align-top.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-sortable.js";
import "#bk/i18n/parts/de/components/bk-sortable.js";
import "#bk/i18n/parts/load/components/bk-sortable.js";
// end of texts

/** Detail of the `reorder` event. `to` is the index in `toList` after the move. */
export interface SortableReorderDetail {
  /** The element that moves. */
  item: HTMLElement;
  /** Its index in `fromList` before the move. */
  from: number;
  /** Its index in `toList` after the move. */
  to: number;
  fromList: BkSortable;
  toList: BkSortable;
}

type Orientation = "vertical" | "horizontal" | "grid";

interface Drag {
  mode: "pointer" | "keyboard";
  item: HTMLElement;
  origin: BkSortable;
  from: number;
  target: BkSortable | null;
  to: number;
  /* pointer mode */
  x: number;
  y: number;
  offX: number;
  offY: number;
  tx: number;
  ty: number;
  raf: number;
  scrollers: Element[];
  /** Size and corner radius of the item. The lifted item and the placeholder use them. */
  w: number;
  h: number;
  r: string;
}

interface Pending {
  item: HTMLElement;
  x: number;
  y: number;
  id: number;
  longPress: boolean;
  timer: number;
}

/** The one drag on the page (pointer or keyboard). All lists share it, so items can change lists. */
let active: Drag | null = null;
const lists = new Set<BkSortable>();
/** Events that a nested list already handled. The list around it ignores them. */
const claimed = new WeakSet<Event>();

const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";

/*
 * Items are light DOM: their cursor, touch behaviour and lifted look are set from the document (or
 * the shadow root the list lives in), where they reach handles at any depth and beat the items'
 * own :host styles. The layer keeps app CSS stronger.
 */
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

/**
 * Reorders its children by drag and drop, with the pointer or the keyboard. It is behaviour only and draws
 * no surface. The children are the items: any elements (`bk-item`s, cards, rows, chips).
 *
 * ```html
 * <bk-sortable label="Tasks" @reorder=${(e) => { move(tasks, e.detail.from, e.detail.to); rerender(); }}>
 *   <bk-surface padding="sm">Write the brief</bk-surface>
 *   <bk-surface padding="sm">Review the design</bk-surface>
 * </bk-sortable>
 * ```
 *
 * **Who moves the item.** A drop fires a cancelable `reorder` event with `detail`
 * `{ item, from, to, fromList, toList }` (`to` is the index after the move). By default, the element does not
 * move the node. The app controls the order, like the rows of a sortable `bk-table`. The app
 * changes its data in the handler and renders again. Lit (and most renderers) keep markers around
 * the nodes that they render. A node that something else moves breaks the next render. For static markup,
 * set `uncontrolled`. The element then moves the node itself, unless the handler calls `preventDefault()`.
 *
 * **Pointer.** Drag an item (or its handle) with the mouse, pen or finger. On touch, a long press
 * starts the drag of an item. A handle starts it at once (it has `touch-action: none`). The item follows
 * the pointer, lifted (`--bk-sortable-lifted-*`). A placeholder of its size shows where the item drops, and the
 * other items move aside for it. Near the edge of a
 * scroll container (or the page), the container scrolls. Escape cancels.
 *
 * **Handles.** Elements in an item with `data-sortable-handle` (or that match the `handle`
 * selector) start a drag. The rest of the item stays available for clicks and text selection. Without
 * a handle, the whole item starts a drag (except fields in it).
 *
 * **Keyboard.** The handle (or the item) is focusable. The element sets `tabindex="0"` on it when
 * it has none, the role `button` and the name "Move {item}" when a handle has none, and an
 * `aria-description` with the instructions. Space or Enter picks the item up. The arrow keys
 * move it (Up/Down in a vertical list, Left/Right in a horizontal one, all four in a grid).
 * Home and End move it to the first and last position. The other arrow pair moves it to the previous or next
 * list of the same `group`. Space or Enter drops it. Escape (or moving the focus away) cancels.
 * A live region announces each step (pick up, position, drop, cancel). The text of an item in the
 * announcements is its `data-sortable-label`, else its `aria-label`, else its text.
 *
 * **Menu (no dragging needed).** A click or tap on a handle (no movement), or the ContextMenu key or
 * Shift+F10 on it, opens a menu with the same moves: Move up, Move down, Move to top, Move to bottom,
 * and "Move to {list}" for each other list of the `group`. A move that does not apply is disabled.
 * The menu uses the keyboard move code, so the `reorder` event and the announcement are the same.
 * The menu is for items with a handle. An item without a handle is the handle and keeps its clicks.
 *
 * **Groups.** Lists with the same `group` exchange items. Set `label` on a list. The announcements
 * use it when an item changes lists. An empty list has a drop area with
 * `--bk-sortable-min-block-size`.
 *
 * **Fixed items.** Items with `data-sortable-disabled` cannot be picked up and keep their position.
 * No drop moves them to another index of their list.
 *
 * **Fixed places.** With `swap`, the items have fixed places, as the keys of a keypad or the icons of a home screen. The moved item
 * and the item at its new place change places, and no other item moves. An outline shows the item at the new place.
 * `from` and `to` of `reorder` are the two places. An item with `data-sortable-empty` is an empty place: the user cannot pick it
 * up, and an item can go there. `swap` applies in one list, not between the lists of a `group`.
 *
 * The element lays out its items like the layout primitives. `vertical` (default) is a column
 * like `bk-stack`, `horizontal` is a wrapping row like `bk-cluster`, and `grid` has columns like `bk-grid`.
 *
 * @slot - The items.
 * @csspart placeholder - The area that shows where the item drops, at the size of the item.
 * @cssprop --bk-sortable-gap - Space between items (default by orientation: --bk-space-flow, --bk-space-cluster, --bk-space-components).
 * @cssprop --bk-sortable-min - Minimum column width of the `grid` orientation (default 160px).
 * @cssprop --bk-sortable-min-block-size - Minimum block size of the list, a drop area when it is empty (default auto).
 * @cssprop --bk-sortable-placeholder-bg - Background of the placeholder (default --bk-neutral-soft).
 * @cssprop --bk-sortable-placeholder-border - Colour of the dashed border of the placeholder, and of the outline of the item that changes places (default --bk-line-strong).
 * @cssprop --bk-sortable-placeholder-radius - Corner radius of the placeholder (default the radius of the moved item).
 * @cssprop --bk-sortable-lifted-shadow - Shadow of the dragged item (default --bk-layer-overlay-shadow).
 * @cssprop --bk-sortable-lifted-opacity - Opacity of the dragged item (default 0.92).
 * @cssprop --bk-sortable-cursor - Cursor over a handle, or over an item without a handle (default grab).
 * @cssprop --bk-sortable-dragging-cursor - Cursor while an item is dragged (default grabbing).
 * @fires {CustomEvent<SortableReorderDetail>} reorder - The event is cancelable and bubbles. The list that the item comes from fires it on a drop that changes the order. The detail is `{ item, from, to, fromList, toList }`.
 *
 * @tag bk-sortable
 * @keyboard Space, Enter - On the handle (or the item): pick the item up, then drop it.
 * @keyboard ↑, ↓, ←, → - With an item picked up: move it along the list. The other pair of arrow keys moves it to the previous or next list of the same `group`. ← and → follow the writing direction.
 * @keyboard Home, End - With an item picked up: move it to the first or last place.
 * @keyboard Escape, Tab - Cancel the move.
 * @keyboard ContextMenu, Shift + F10 - On the handle: open the menu of moves.
 */
export class BkSortable extends LitElement {
  static properties = {
    orientation: { reflect: true, useDefault: true },
    group: { reflect: true, useDefault: true },
    handle: { reflect: true, useDefault: true },
    label: {},
    uncontrolled: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    swap: { type: Boolean, reflect: true },
    message: { state: true },
    moves: { state: true },
  };

  /** Layout and arrow keys: `vertical` (default), `horizontal` or `grid`. */
  declare orientation: Orientation;
  /** Lists with the same group exchange items. */
  declare group: string;
  /** CSS selector of the handles in an item (default: elements with `data-sortable-handle`). */
  declare handle: string;
  /** Name of the list: the announcements use it when an item changes lists; on `bk-item-group` it is also the accessible name (default: `heading`). */
  declare label: string;
  /** Moves the dragged node in the DOM after an uncancelled `reorder`. Leave it off when a renderer (Lit) controls the children. */
  declare uncontrolled: boolean;
  /** Turns sorting off. */
  declare disabled: boolean;
  /** Fixed places: the moved item and the item at its new place change places. */
  declare swap: boolean;
  private declare message: string;
  /** The entries of the handle menu, set when it opens. */
  private declare moves: HandleAction[];
  private menuName = "";

  protected i18n = new LocalizeController(this);
  private pending: Pending | null = null;
  private restoreFocus = 0;

  /** The default of `handle`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
  protected get defaultHandle(): string { return ""; }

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
    if (active && (active.origin === this || active.target === this)) this.end(false);
  }

  /** The items: element children that are not hidden. */
  get items(): HTMLElement[] {
    return [...this.children].filter((el): el is HTMLElement =>
      el instanceof HTMLElement && !el.hidden && !["TEMPLATE", "SCRIPT", "STYLE"].includes(el.tagName));
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    this.syncItems();
  }

  /* ---------------------------------------------------------------- items */

  private get placeholder() {
    return this.renderRoot.querySelector<HTMLElement>(".placeholder");
  }

  protected handleOf(item: HTMLElement): HTMLElement | null {
    const sel = this.handle || "[data-sortable-handle]";
    return item.matches(sel) ? null : item.querySelector<HTMLElement>(sel);
  }

  private gripOf(item: HTMLElement) {
    return this.handleOf(item) ?? item;
  }

  protected canDrag(item: HTMLElement) {
    return !this.disabled && !item.hasAttribute("data-sortable-disabled") && !item.hasAttribute("data-sortable-empty");
  }

  private itemOf(node: EventTarget | null): HTMLElement | null {
    let n = node as Node | null;
    while (n && n.parentNode !== this) n = n.parentNode;
    return n instanceof HTMLElement && this.items.includes(n) ? n : null;
  }

  private nameOf(item: HTMLElement) {
    const text = item.dataset.sortableLabel || item.getAttribute("aria-label") || item.textContent || "";
    return text.replace(/\s+/g, " ").trim().slice(0, 80);
  }

  /** Marks the grips and makes them focusable, named and described (in `updated` and on slotchange, not in render). */
  protected syncItems() {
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
      if (!focusable) grip.tabIndex = 0;
      if (handle && !focusable && !handle.hasAttribute("role")) handle.setAttribute("role", "button");
      if (handle && !handle.hasAttribute("aria-label") && !handle.hasAttribute("label") && !handle.textContent?.trim()) {
        handle.setAttribute("aria-label", this.i18n.t("sortableHandle", { item: this.nameOf(item) }));
      }
      setTriggerAria(grip, { description, haspopup: handle ? "menu" : null });
    }
  }

  /* ---------------------------------------------------------------- geometry */

  private get rtl() {
    return getComputedStyle(this).direction === "rtl";
  }

  /** Items without the dragged one: the indices of `to` count in this list. */
  private rest(d: Drag) {
    return this.items.filter((i) => i !== d.item);
  }

  /** Whether a drop at `to` keeps every fixed item of this list at its index. */
  private allowed(d: Drag, to: number) {
    const before = this.items;
    if (this.swap) return !before[to]?.hasAttribute("data-sortable-disabled");
    const after = before.filter((i) => i !== d.item);
    after.splice(to, 0, d.item);
    return before.every((el, i) => !el.hasAttribute("data-sortable-disabled") || after.indexOf(el) === i);
  }

  /** The allowed index closest to `to` (with priority for the direction `dir`), or null. */
  private nearestAllowed(d: Drag, to: number, dir = 0) {
    const max = this.rest(d).length;
    if (to < 0 || to > max) return null;
    if (this.allowed(d, to)) return to;
    for (let k = 1; k <= max; k++) {
      const order = dir < 0 ? [to - k] : dir > 0 ? [to + k] : [to - k, to + k];
      for (const t of order) if (t >= 0 && t <= max && this.allowed(d, t)) return t;
    }
    return null;
  }

  /** Insertion index for a point, among the items without the dragged one. */
  private indexAt(d: Drag, x: number, y: number) {
    if (this.swap) return this.placeAt(d, x, y);
    const items = this.rest(d);
    const rtl = this.rtl;
    const before = (r: DOMRect) => (rtl ? x > r.left + r.width / 2 : x < r.left + r.width / 2);
    for (let i = 0; i < items.length; i++) {
      const r = items[i].getBoundingClientRect();
      if (this.orientation === "vertical" ? y < r.top + r.height / 2
        : this.orientation === "horizontal" ? before(r)
        : y < r.top || (y <= r.bottom && before(r))) return i;
    }
    return items.length;
  }

  /** With `swap`: the box of the place `i`. The placeholder stands at the place of the lifted item. */
  private boxOf(d: Drag, i: number) {
    const item = this.items[i];
    return (item === d.item ? this.placeholder : item)?.getBoundingClientRect();
  }

  /** With `swap`: the place whose centre is nearest to the point. */
  private placeAt(d: Drag, x: number, y: number) {
    let best = d.from, dist = Infinity;
    for (let i = 0; i < this.items.length; i++) {
      const r = this.boxOf(d, i);
      const dd = r ? (r.left + r.width / 2 - x) ** 2 + (r.top + r.height / 2 - y) ** 2 : Infinity;
      if (dd < dist) [best, dist] = [i, dd];
    }
    return best;
  }

  /**
   * Shows the placeholder at index `to` (null hides it). The items get an \`order\` around it, so the
   * list moves them aside without a change of the DOM. The app (or Lit) keeps its nodes in place.
   */
  private showPlaceholder(d: Drag | null, to: number | null) {
    const el = this.placeholder;
    const rest = d ? this.rest(d) : this.items;
    this.toggleAttribute("data-sortable-at-start", !!d && to === 0);
    if (this.swap) {
      this.items.forEach((item, i) => item.toggleAttribute("data-sortable-target", !!d && i === to && item !== d.item));
      if (d && to !== null) to = d.from; // the gap stays where the item was
    }
    if (!d || to === null) {
      if (el) el.hidden = true;
      for (const item of rest) item.style.removeProperty("order");
      for (const v of ["--_bk-sortable-w", "--_bk-sortable-h", "--_bk-sortable-r"]) if (this !== d?.origin) this.style.removeProperty(v);
      return;
    }
    this.style.setProperty("--_bk-sortable-w", `${d.w}px`);
    this.style.setProperty("--_bk-sortable-h", `${d.h}px`);
    this.style.setProperty("--_bk-sortable-r", d.r);
    rest.forEach((item, i) => item.style.setProperty("order", String(2 * i + 2)));
    if (!el) return;
    el.style.order = String(2 * to + 1);
    el.toggleAttribute("data-first", to === 0);
    el.hidden = false;
  }

  /** Whether the point is on the placeholder of this list. */
  private onPlaceholder(x: number, y: number) {
    const el = this.placeholder;
    if (!el || el.hidden) return false;
    const r = el.getBoundingClientRect();
    return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  }

  /** Puts the lifted item over the placeholder (keyboard moves). */
  private coverPlaceholder(d: Drag) {
    const ph = (d.target ?? d.origin).placeholder;
    if (!ph || ph.hidden) return;
    const p = (this.swap && this.boxOf(d, d.to)) || ph.getBoundingClientRect();
    const r = d.item.getBoundingClientRect();
    d.tx = p.left - (r.left - d.tx);
    d.ty = p.top - (r.top - d.ty);
    d.origin.style.setProperty("--_bk-sortable-x", `${d.tx}px`);
    d.origin.style.setProperty("--_bk-sortable-y", `${d.ty}px`);
  }

  /* ---------------------------------------------------------------- drag lifecycle */

  private begin(mode: Drag["mode"], item: HTMLElement, x = 0, y = 0, silent = false) {
    const from = this.items.indexOf(item);
    const r = item.getBoundingClientRect();
    active = { mode, item, origin: this, from, target: this, to: from, x, y, offX: x - r.left, offY: y - r.top, tx: 0, ty: 0, raf: 0, scrollers: [],
      w: r.width, h: r.height, r: getComputedStyle(item).borderRadius };
    this.showPlaceholder(active, from);
    item.setAttribute("data-sortable-dragging", "");
    if (mode === "pointer") {
      active.scrollers = scrollParents(this);
      getSelection()?.removeAllRanges();
      document.addEventListener("selectstart", preventEvent, true);
      window.addEventListener("touchmove", preventEvent, { passive: false });
      window.addEventListener("keydown", this.onDragKey, true);
      const loop = () => {
        if (!active || active.mode !== "pointer") return;
        this.frame(active);
        active.raf = requestAnimationFrame(loop);
      };
      this.frame(active);
      active.raf = requestAnimationFrame(loop);
    } else {
      this.coverPlaceholder(active);
      if (!silent) this.announce("sortablePickedUp", item, from, this.items.length);
    }
  }

  /** One frame of a pointer drag: scroll, follow the pointer, find the target. */
  private frame(d: Drag) {
    autoScroll(d.scrollers, d.x, d.y);
    const r = d.item.getBoundingClientRect();
    d.tx = d.x - d.offX - (r.left - d.tx);
    d.ty = d.y - d.offY - (r.top - d.ty);
    this.style.setProperty("--_bk-sortable-x", `${d.tx}px`);
    this.style.setProperty("--_bk-sortable-y", `${d.ty}px`);
    const list = this.listAt(d.x, d.y);
    // On the placeholder the place stays: the items moved aside for it, and a new index would make them jump back.
    if (!this.swap && list === d.target && list.onPlaceholder(d.x, d.y)) return;
    const to = list.nearestAllowed(d, list.indexAt(d, d.x, d.y));
    if (list === d.target && to === d.to) return;
    if (d.target && d.target !== list) d.target.showPlaceholder(null, null);
    d.target = to === null ? null : list;
    d.to = to ?? d.from;
    list.showPlaceholder(d, to);
  }

  /** Lists that accept items from this list, in document order. */
  private peers() {
    if (!this.group || this.swap) return [this];
    return [...lists].filter((l) => l === this || (l.group === this.group && !l.disabled && !l.swap && l.isConnected))
      .sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  }

  /** The list under the point, else the closest list of the group. */
  private listAt(x: number, y: number) {
    let best: BkSortable = this;
    let dist = Infinity;
    for (const l of this.peers()) {
      const r = l.getBoundingClientRect();
      const dx = Math.max(r.left - x, 0, x - r.right);
      const dy = Math.max(r.top - y, 0, y - r.bottom);
      const dd = dx * dx + dy * dy;
      // Inner lists win over the list around them.
      if (dd < dist || (dd === 0 && dist === 0 && best.contains(l))) {
        best = l;
        dist = dd;
      }
    }
    return best;
  }

  /** Ends the drag. With `commit`, fires `reorder` and moves the node if `uncontrolled` is set. */
  private end(commit: boolean) {
    const d = active;
    if (!d) return;
    active = null;
    cancelAnimationFrame(d.raf);
    document.removeEventListener("selectstart", preventEvent, true);
    window.removeEventListener("touchmove", preventEvent);
    window.removeEventListener("keydown", this.onDragKey, true);
    d.item.removeAttribute("data-sortable-dragging");
    d.origin.style.removeProperty("--_bk-sortable-x");
    d.origin.style.removeProperty("--_bk-sortable-y");
    for (const l of lists) l.showPlaceholder(null, null);
    for (const v of ["--_bk-sortable-w", "--_bk-sortable-h", "--_bk-sortable-r"]) d.origin.style.removeProperty(v);
    const target = d.target;
    const keyboard = d.mode === "keyboard";
    // In the shadow root of a component, `document.activeElement` is the host of that component.
    const focused = () => (d.origin.getRootNode() as Document | ShadowRoot).activeElement;
    const hadFocus = d.item.contains(focused());
    if (!commit || !target || (target === d.origin && d.to === d.from)) {
      if (keyboard) this.announce(commit ? "sortableDropped" : "sortableCancelled", d.item, d.from, d.origin.items.length);
      return;
    }
    const detail: SortableReorderDetail = { item: d.item, from: d.from, to: d.to, fromList: d.origin, toList: target };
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
      if (after === d.item) target.insertBefore(d.item, other);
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
    // The node may have moved (here or by the app's renderer), which drops its focus: focus the item now at `to`.
    // After a pointer drop the grip gets the focus back without a focus ring, as after a click.
    if (keyboard || hadFocus) {
      cancelAnimationFrame(this.restoreFocus);
      this.restoreFocus = requestAnimationFrame(() => {
        const item = target.items[d.to];
        if (!item || item.contains(focused())) return;
        target.gripOf(item).focus(keyboard ? { preventScroll: false } : { preventScroll: true, focusVisible: false } as FocusOptions);
      });
    }
  }

  private announce(key: "sortablePickedUp" | "sortableMoved" | "sortableMovedList" | "sortableDropped" | "sortableDroppedList" | "sortableCancelled",
    item: HTMLElement, index: number, total: number, list = "") {
    this.message = this.i18n.t(key, { item: this.nameOf(item), position: index + 1, total, list });
  }

  /* ---------------------------------------------------------------- handle menu */

  /** Moves `item` to index `to` of `target` with the keyboard code: `reorder`, announcement and focus are the same. */
  private moveItem(item: HTMLElement, target: BkSortable, to: number, dir: number) {
    if (active || !this.canDrag(item)) return;
    this.begin("keyboard", item, 0, 0, true);
    const d = active!;
    const at = target.nearestAllowed(d, to, dir);
    if (at === null || (target === this && at === d.from)) {
      this.end(false);
      return;
    }
    d.target = target;
    d.to = at;
    this.end(true);
  }

  /** The moves that apply to `item` now. */
  private movesOf(item: HTMLElement): HandleAction[] {
    const from = this.items.indexOf(item);
    const probe = { item } as Drag;
    const last = this.rest(probe).length;
    const can = (to: number, dir: number) => {
      const at = this.nearestAllowed(probe, to, dir);
      return at !== null && at !== from;
    };
    const t = (key: "sortableMoveUp" | "sortableMoveDown" | "sortableMoveTop" | "sortableMoveBottom") => this.i18n.t(key);
    const own = (key: string, icon: string, label: string, to: number, dir: number): HandleAction => ({
      key, icon, label, disabled: !can(to, dir), run: () => this.moveItem(item, this, to, dir),
    });
    const actions = [
      own("up", "arrow-up", t("sortableMoveUp"), from - 1, -1),
      own("down", "arrow-down", t("sortableMoveDown"), from + 1, 1),
      own("top", "vertical-align-top", t("sortableMoveTop"), 0, 1),
      own("bottom", "vertical-align-bottom", t("sortableMoveBottom"), last, -1),
    ];
    const others = this.peers().filter((l) => l !== this);
    others.forEach((list, k) => {
      const name = list.label || this.i18n.t("sortableListN", { n: this.peers().indexOf(list) + 1 });
      const end = list.items.length;
      actions.push({
        key: `list-${k}`, icon: this.matches(":dir(rtl)") ? "arrow-back" : "arrow-forward", label: this.i18n.t("sortableMoveToList", { list: name }), divider: k === 0,
        disabled: list.nearestAllowed(probe, end, -1) === null, run: () => this.moveItem(item, list, end, -1),
      });
    });
    return actions;
  }

  /** Opens the menu of moves for the item of `handle`. */
  private openMenu(item: HTMLElement, handle: HTMLElement, point?: { x: number; y: number }) {
    if (active || !this.canDrag(item)) return;
    this.menuName = this.i18n.t("sortableHandle", { item: this.nameOf(item) });
    this.moves = this.movesOf(item);
    void openHandleMenu(this, handle, point);
  }

  /** A click on a handle opens the menu. The code stops the click at the end of a drag. Keyboard clicks have `detail` 0. */
  private onClick = (e: MouseEvent) => {
    if (this.disabled || active || e.detail === 0 || claimed.has(e) || e.button !== 0) return;
    const item = this.itemOf(e.target);
    const handle = item && this.handleOf(item);
    if (!item || !handle || !handle.contains(e.target as Node)) return;
    claimed.add(e);
    this.openMenu(item, handle, { x: e.clientX, y: handle.getBoundingClientRect().bottom });
  };

  /* ---------------------------------------------------------------- pointer */

  private onPointerDown = (e: PointerEvent) => {
    if (active || this.disabled || e.button !== 0 || !e.isPrimary || claimed.has(e)) return;
    const item = this.itemOf(e.target);
    if (!item || !this.canDrag(item)) return;
    const handle = this.handleOf(item);
    if (handle && !handle.contains(e.target as Node)) return;
    if (!handle) {
      for (const n of e.composedPath()) {
        if (n === item) break;
        if (n instanceof Element && n.matches(EDITABLE)) return;
      }
    }
    claimed.add(e); // the innermost list takes the drag
    const longPress = e.pointerType === "touch" && !handle;
    this.pending = { item, x: e.clientX, y: e.clientY, id: e.pointerId, longPress, timer: 0 };
    if (longPress) this.pending.timer = window.setTimeout(() => this.startPending(), LONG_PRESS);
    window.addEventListener("pointermove", this.onPointerMove, true);
    window.addEventListener("pointerup", this.onPointerUp, true);
    window.addEventListener("pointercancel", this.onPointerCancel, true);
    window.addEventListener("contextmenu", this.onContextMenu, true);
  };

  private startPending() {
    const p = this.pending;
    if (!p || active) return;
    window.clearTimeout(p.timer);
    p.timer = 0;
    this.begin("pointer", p.item, p.x, p.y);
  }

  private onPointerMove = (e: PointerEvent) => {
    const p = this.pending;
    if (!p || e.pointerId !== p.id) return;
    if (active?.mode === "pointer" && active.origin === this) {
      active.x = e.clientX;
      active.y = e.clientY;
      e.preventDefault();
      return;
    }
    const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.longPress) {
      if (dist > TOUCH_SLOP) this.clearPending(); // the finger scrolls
      return;
    }
    if (dist < DRAG_THRESHOLD) return;
    this.begin("pointer", p.item, p.x, p.y);
    active!.x = e.clientX;
    active!.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.pending || e.pointerId !== this.pending.id) return;
    const dragged = active?.mode === "pointer" && active.origin === this;
    if (dragged) {
      active!.x = e.clientX;
      active!.y = e.clientY;
      this.frame(active!);
      // The release must not click the item it was dragged by.
      suppressClick();
    }
    this.clearPending();
    if (dragged) this.end(true);
  };

  private onPointerCancel = (e: PointerEvent) => {
    if (!this.pending || e.pointerId !== this.pending.id) return;
    this.clearPending();
    if (active?.mode === "pointer" && active.origin === this) this.end(false);
  };

  private onContextMenu = (e: Event) => {
    if (this.pending?.longPress || active?.mode === "pointer") e.preventDefault();
  };

  private clearPending() {
    if (this.pending?.timer) window.clearTimeout(this.pending.timer);
    this.pending = null;
    window.removeEventListener("pointermove", this.onPointerMove, true);
    window.removeEventListener("pointerup", this.onPointerUp, true);
    window.removeEventListener("pointercancel", this.onPointerCancel, true);
    window.removeEventListener("contextmenu", this.onContextMenu, true);
  }

  /** Escape during a pointer drag. */
  private onDragKey = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || active?.mode !== "pointer") return;
    e.preventDefault();
    e.stopPropagation();
    this.clearPending();
    this.end(false);
  };

  /** The native drag and drop of links and images in an item conflicts with the pointer drag. */
  private onNativeDrag = (e: DragEvent) => {
    if (this.pending || active) e.preventDefault();
  };

  /* ---------------------------------------------------------------- keyboard */

  private onKeyDown = (e: KeyboardEvent) => {
    if (active?.mode === "keyboard") {
      if (active.origin === this) this.keyboardStep(e, active);
      return;
    }
    if (!active && !this.disabled && !claimed.has(e) && (e.key === "ContextMenu" || (e.key === "F10" && e.shiftKey))) {
      const item = this.itemOf(e.target);
      const handle = item && this.handleOf(item);
      if (item && handle?.contains(e.target as Node)) {
        e.preventDefault();
        claimed.add(e);
        this.openMenu(item, handle);
      }
      return;
    }
    if (active || this.disabled || claimed.has(e) || (e.key !== " " && e.key !== "Enter") || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    const item = this.itemOf(e.target);
    if (!item || !this.canDrag(item)) return;
    const grip = this.gripOf(item);
    // An item without a handle picks up only when it has the focus itself, not a control in it.
    if (grip === item ? e.target !== item : !grip.contains(e.target as Node)) return;
    e.preventDefault();
    claimed.add(e);
    this.begin("keyboard", item);
  };

  private keyboardStep(e: KeyboardEvent, d: Drag) {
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
    let jump: number | null = null;
    let switchList = 0;
    if (key === "Home") jump = 0;
    else if (key === "End") jump = max;
    else if (o === "vertical") {
      if (key === "ArrowUp") step = -1;
      else if (key === "ArrowDown") step = 1;
      else if (key === back) switchList = -1;
      else if (key === fwd) switchList = 1;
    } else if (o === "horizontal") {
      if (key === back) step = -1;
      else if (key === fwd) step = 1;
      else if (key === "ArrowUp") switchList = -1;
      else if (key === "ArrowDown") switchList = 1;
    } else {
      if (key === back) step = -1;
      else if (key === fwd) step = 1;
      else if (key === "ArrowUp" || key === "ArrowDown") step = (key === "ArrowUp" ? -1 : 1) * list.columns();
    }
    if (!step && jump === null && !switchList) return;
    e.preventDefault();
    e.stopPropagation();
    let target = list;
    let to: number | null;
    if (switchList) {
      const peers = this.peers();
      const next = peers[peers.indexOf(list) + switchList];
      if (!next) return;
      target = next;
      to = next.nearestAllowed(d, Math.min(d.to, next.rest(d).length));
    } else if (jump !== null) {
      to = list.nearestAllowed(d, jump, jump === 0 ? 1 : -1);
    } else {
      to = list.nearestAllowed(d, Math.max(0, Math.min(max, d.to + step)), Math.sign(step));
      if (to === d.to) return;
    }
    if (to === null) return;
    if (d.target && d.target !== target) d.target.showPlaceholder(null, null);
    d.target = target;
    d.to = to;
    target.showPlaceholder(d, to);
    this.coverPlaceholder(d);
    (target.swap ? target.items[to] : target.placeholder)?.scrollIntoView({ block: "nearest", inline: "nearest" });
    const total = target === this ? target.items.length : target.items.length + 1;
    this.announce(target !== this && target.label ? "sortableMovedList" : "sortableMoved", d.item, to, total, target.label);
  }

  /** Columns of the grid: the boxes in the first row (the lifted item is out of the flow, and the placeholder occupies a cell). */
  private columns() {
    const ph = this.placeholder;
    const boxes = [...this.items.filter((i) => !i.hasAttribute("data-sortable-dragging")), ...(ph && !ph.hidden ? [ph] : [])]
      .map((el) => el.getBoundingClientRect().top);
    if (!boxes.length) return 1;
    const top = Math.min(...boxes);
    return Math.max(1, boxes.filter((t) => Math.abs(t - top) < 1).length);
  }

  private onFocusOut = (e: FocusEvent) => {
    const d = active;
    if (d?.mode !== "keyboard" || d.origin !== this) return;
    const to = e.relatedTarget as Node | null;
    if (to && d.item.contains(to)) return;
    this.end(false);
  };

  /** The placeholder. A list that extends this class renders it right after its slot, in the same layout box. */
  protected renderPlaceholder() {
    return html`<div class="placeholder" part="placeholder" aria-hidden="true" hidden></div>`;
  }

  /** The live region and the handle menu. A list that extends this class renders them next to its slot. */
  protected renderSortable() {
    return html`<span class="sr-only" aria-live="polite" aria-atomic="true">${this.message}</span>
      ${this.moves.length ? handleMenu(this.menuName, this.moves) : nothing}`;
  }

  render() {
    return html`<slot @slotchange=${() => this.syncItems()}></slot>${this.renderPlaceholder()}${this.renderSortable()}`;
  }
}

define("bk-sortable", BkSortable);

declare global {
  interface HTMLElementTagNameMap { "bk-sortable": BkSortable; }
}
