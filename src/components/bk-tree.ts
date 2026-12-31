import { css, html, nothing, type PropertyValues } from "lit";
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
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-tree.js";
import "#bk/i18n/parts/de/components/bk-tree.js";
import "#bk/i18n/parts/load/components/bk-tree.js";
// end of texts

export type { LoadMoreDetail } from "../internal/virtual.js";

/** Where a dragged item drops, relative to the target item. `into` makes it the last child of the target. */
export type TreeDropPosition = "before" | "after" | "into";

/** Detail of the `move` event. */
export interface TreeMoveDetail {
  /** The item that the user moves. */
  item: BkTreeItem;
  /** The item that the user drops it on. */
  target: BkTreeItem;
  /** Where the item drops, relative to `target`. */
  position: TreeDropPosition;
  /** The new parent item: `target` for `into`, else the parent of `target` (null at the top level). */
  parent: BkTreeItem | null;
  /** The new index among the children of `parent`, counted without the moved item. */
  index: number;
}

/** Detail of the `rename` event. */
export interface TreeRenameDetail {
  /** The item that the user renames. */
  item: BkTreeItem;
  /** The new name, trimmed. */
  value: string;
  /** The name before the change. */
  oldValue: string;
}

interface Place {
  target: BkTreeItem;
  position: TreeDropPosition;
}

interface Drag {
  mode: "pointer" | "keys";
  item: BkTreeItem;
  /** The parent and the index of the item before the move. A drop there does not move it. */
  parent: BkTreeItem | null;
  index: number;
  place: Place | null;
  /* pointer mode */
  x: number;
  y: number;
  offX: number;
  offY: number;
  raf: number;
  scrollers: Element[];
  /** The closed branch under the pointer, and the timer that opens it. */
  hover: BkTreeItem | null;
  hoverTimer: number;
}

interface Pending {
  item: BkTreeItem;
  x: number;
  y: number;
  id: number;
  longPress: boolean;
  timer: number;
}

/** Time (ms) that a dragged item stays over a closed branch before the branch opens. */
const OPEN_DELAY = 700;

/** The keys that pick up the focused item in a `reorderable` tree. */
const PICK_UP = "Mod+X";

export interface TreeSelectDetail {
  /** The item the user selected (with `selection="multiple"`: checked or unchecked). */
  item: BkTreeItem;
  /** The selected items after the change, in document order. */
  items: BkTreeItem[];
}

/**
 * A tree view: nested `<bk-tree-item>` nodes that open and close, for example files and folders, a page
 * tree or a nested navigation. It follows the WAI-ARIA tree view pattern.
 *
 * ```html
 * <bk-tree aria-label="Files">
 *   <bk-tree-item label="src" icon="folder" expanded>
 *     <bk-tree-item label="index.ts" icon="description"></bk-tree-item>
 *   </bk-tree-item>
 *   <bk-tree-item label="README.md" icon="description"></bk-tree-item>
 * </bk-tree>
 * ```
 *
 * Keyboard: Tab moves focus to the selected node (else the first node) and then out of the tree. Up and Down
 * move between the visible nodes. Right opens a closed branch, then moves to its first child.
 * Left closes an open branch, else moves to the parent. Home and End move to the first and last
 * node. `*` opens all branches beside the focused one. Typing a letter moves to the next node
 * that starts with it. Enter acts as a click (follows a link, else selects the node and opens or
 * closes a branch). Space selects.
 *
 * Selection: a click, Enter or Space fires a cancelable `select` with the node in
 * `event.detail.item`. Unless the app cancels the event, the tree marks that node `selected` (one at a time). For a
 * navigation tree, set `current` on the node of the current page from the route of the app instead.
 *
 * `selection="multiple"` shows a check box on every row (`aria-checked`). A click or Space checks or
 * unchecks an item and all items below it. Enter acts as a click. A branch is checked when all
 * items below it are checked, and mixed (a dash, `aria-checked="mixed"`) when some are checked. Set `selected` on the
 * leaves. The tree also checks children that arrive under a checked branch. `select` contains the
 * changed item and all `selectedItems` (`event.detail.items`). Cancel it to leave the state unchanged.
 *
 * Lazy children: an item with `has-children` shows the expander before it has children. Opening it
 * fires its `toggle`; append the children then, and set `loading` on the item while they load.
 *
 * Load more: when the end of the tree comes into view, the tree fires a cancelable `loadmore`
 * (`{ count }` is the number of items). Set `loading` on the tree while you append items. This shows a skeleton
 * row at the end and sets `aria-busy`. Cancel the event when there is nothing more.
 *
 * Move: with `reorderable` the user moves an item before, after or into another item. With a mouse or a pen, the
 * user drags the row. On touch, a long press starts the drag. A line shows a drop before or after an item, at the
 * level of that item. A tint shows a drop into an item: the item becomes the last child. A closed branch opens when a
 * dragged item stays over it. Near the edge of a scroll container, the container scrolls. Escape cancels. With the
 * keyboard, Ctrl+X (⌘X on a Mac) picks up the focused item. Up and Down choose the place, Right and Left open and close
 * the branch at the place, Enter or Space drops, and Escape or Tab cancels. A live region announces each step.
 * The user cannot drop an item into itself, into an item below it, into a `leaf` or into a `disabled` item. A `fixed`
 * item cannot be dragged.
 *
 * A drop fires a cancelable `move` with `{ item, target, position, parent, index }`. The app controls the tree: it
 * moves the item in its data and renders again, as with `bk-sortable` and the rows of `bk-table`. A node that
 * something else moves breaks the next render of Lit. For static markup, set `uncontrolled`: the tree then moves the
 * node itself, unless the app cancels the event. After a drop into a closed branch, the tree opens the branch.
 *
 * Rename: with `renamable`, F2 turns the label of the focused item into a text field. An app calls `item.rename()` for
 * the same, for example from a menu. Enter or a click outside saves, Escape cancels, and the focus returns to the item.
 * A changed name fires a cancelable `rename` with `{ item, value, oldValue }`. Unless the app cancels the event, the
 * item takes the new name. An empty name does not save.
 *
 * Persistence: with `persist-key` the tree stores the branches the user opened in the app state
 * (entry `tree:<persist-key>`, see `<bk-app-state>`). It stores the key of each open branch: its `value`,
 * else its `id`, else its `href`, else the path of labels from the top. Give the items a `value` when
 * labels can repeat or change.
 *
 * Name the tree with `aria-label` or `aria-labelledby`. The tree draws no surface; put it in a
 * panel or a sidebar.
 *
 * @slot - `<bk-tree-item>` elements.
 * @csspart loading - The skeleton row at the end while `loading`.
 * @csspart ghost - The label that follows the pointer while the user drags an item.
 * @cssprop --bk-tree-indent - Indent per level (default --bk-space-4).
 * @cssprop --bk-tree-item-height - Row height (default --bk-icon-sm + 2 × --bk-row-pad, at least --bk-space-6).
 * @cssprop --bk-tree-item-padding - Inline padding of a row (default --bk-row-pad-inline).
 * @cssprop --bk-tree-item-gap - Space between chevron, icon, label and end (default --bk-space-1-5).
 * @cssprop --bk-tree-item-radius - Corner radius of a row (default --bk-row-radius).
 * @cssprop --bk-tree-item-font-family - Font of the rows (default --bk-font; a file tree can use --bk-font-mono).
 * @cssprop --bk-tree-item-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-tree-item-font-weight - Text weight (default --bk-weight-regular).
 * @cssprop --bk-tree-item-fg - Text colour (default --bk-text-muted).
 * @cssprop --bk-tree-item-hover-fg - Text colour on hover (default --bk-text).
 * @cssprop --bk-tree-item-hover-bg - Row background on hover (default --bk-hover).
 * @cssprop --bk-tree-item-pressed-bg - Row background while pressed (default --bk-pressed).
 * @cssprop --bk-tree-item-selected-bg - Background of the selected or current row (default --bk-current-bg).
 * @cssprop --bk-tree-item-selected-fg - Text colour of the selected or current row (default --bk-current-fg).
 * @cssprop --bk-tree-item-selected-font-weight - Text weight of the selected or current row (default --bk-weight-medium).
 * @cssprop --bk-tree-item-icon-size - Icon size (default --bk-icon-sm).
 * @cssprop --bk-tree-item-icon-color - Icon colour (default: the text colour).
 * @cssprop --bk-tree-item-chevron-size - Chevron size (default --bk-icon-sm).
 * @cssprop --bk-tree-item-chevron-color - Chevron colour (default --bk-text-faint).
 * @cssprop --bk-tree-item-end-color - Colour of the end slot, for example counts (default --bk-text-muted).
 * @cssprop --bk-tree-item-checkbox-size - Size of the check box with `selection="multiple"` (default --bk-checkbox-size-sm). The box uses the --bk-checkbox-* colours.
 * @cssprop --bk-tree-item-loading-color - Text colour of the loading row of an item with `loading` (default --bk-text-muted).
 * @cssprop --bk-tree-loading-width - Width of the skeleton in the loading row at the end (default 60%).
 * @cssprop --bk-tree-drop-color - Colour of the drop line and of the frame of a drop into an item (default --bk-accent-solid).
 * @cssprop --bk-tree-drop-width - Thickness of the drop line and of the frame (default --bk-focus-width).
 * @cssprop --bk-tree-drop-bg - Background of the item that the user drops into (default --bk-accent-soft).
 * @cssprop --bk-tree-item-dragging-fg - Text colour of the dragged item and its children (default --bk-text-faint).
 * @cssprop --bk-tree-item-dragging-border - Colour of the dashed frame of the dragged item (default --bk-line-strong).
 * @cssprop --bk-tree-item-rename-padding - Inline padding of the rename field, outside the text (default --bk-space-1).
 * @cssprop --bk-tree-item-rename-inset - Space between the rename field and the edge of the row (default --bk-space-0).
 * @cssprop --bk-tree-ghost-bg - Background of the label that follows the pointer (default --bk-layer-overlay-bg).
 * @cssprop --bk-tree-ghost-shadow - Shadow of that label (default --bk-layer-overlay-shadow).
 * @cssprop --bk-tree-loadmore-distance - How near the end the tree fires `loadmore` (default --bk-space-16).
 * @fires {CustomEvent<TreeSelectDetail>} select - `CustomEvent<{ item, items }>` when the user selects a node (click, Enter, Space). Cancelable: cancel it to keep the selection. A cancelled `select` also stops the link of the item.
 * @fires {CustomEvent<TreeMoveDetail>} move - `CustomEvent<{ item, target, position, parent, index }>` when the user drops an item at a new place. Cancelable: cancel it to keep the item in its place. With `uncontrolled` the tree moves the node, else the app does.
 * @fires {CustomEvent<TreeRenameDetail>} rename - `CustomEvent<{ item, value, oldValue }>` when the user saves a changed name. Cancelable: cancel it to keep the old name.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the tree comes into view. Cancelable: cancel it when there is nothing more to load.
 *
 * @keyboard ↑, ↓ - Move between the visible nodes.
 * @keyboard → - Open a closed branch, then move to its first child.
 * @keyboard ← - Close an open branch, else move to the parent.
 * @keyboard Home, End - Move to the first or last node.
 * @keyboard * - Open all branches beside the focused one.
 * @keyboard Any letter - Move to the next node that starts with it.
 * @keyboard Enter - Act as a click: follow the link, else select the node and open or close it.
 * @keyboard Space - Select the node.
 * @keyboard F2 - With `renamable`: rename the node. In the field, Enter saves and Escape cancels.
 * @keyboard Ctrl + X, Meta + X - With `reorderable`: pick up the node to move it (⌘X on a Mac).
 * @keyboard ↑, ↓ - With a node picked up: choose the place before, into or after the other nodes.
 * @keyboard →, ← - With a node picked up: open or close the branch at the place. ← and → follow the writing direction.
 * @keyboard Enter, Space - With a node picked up: drop it.
 * @keyboard Escape, Tab - With a node picked up: cancel the move.
 * @a11y WAI-ARIA APG tree view: one Tab stop (the selected node, else the first), `aria-expanded` on branches, `aria-level`, `aria-setsize` and `aria-posinset` on every node. Name the tree with `aria-label`. With `reorderable` or `renamable` each node describes its keys (`aria-description`); a live region announces each step of a move. The rename field is named "New name for {item}" and has the focus while it is open.
 * @tag bk-tree
 */
export class BkTree extends BkElement {
  static properties = {
    selection: { reflect: true, useDefault: true },
    loading: { type: Boolean, reflect: true },
    persistKey: { attribute: "persist-key" },
    reorderable: { type: Boolean, reflect: true },
    renamable: { type: Boolean, reflect: true },
    uncontrolled: { type: Boolean, reflect: true },
    ghost: { state: true },
  };

  /** `single` (default): one selected item. `multiple`: a check box per item, branches tri-state. */
  declare selection: "single" | "multiple";
  /** More items are loading: a skeleton row at the end, `aria-busy`. */
  declare loading: boolean;
  /** Stores the open branches in the app state (entry `tree:<persist-key>`, see `<bk-app-state>`). */
  declare persistKey: string | undefined;
  /** The user moves items by drag and drop or with the keyboard: the tree fires `move`. */
  declare reorderable: boolean;
  /** F2 renames the focused item: the tree fires `rename`. */
  declare renamable: boolean;
  /** Moves the node in the DOM after an uncancelled `move`. Leave it off when a renderer (Lit) controls the items. */
  declare uncontrolled: boolean;
  /** The label of the dragged item, shown next to the pointer. */
  private declare ghost: string;

  private i18n = new LocalizeController(this);
  private drag: Drag | null = null;
  private pending: Pending | null = null;

  private active: BkTreeItem | null = null;
  private typeahead = new Typeahead();
  private observer = mutationObserver(() => {
    this.restore();
    this.syncItems();
    this.syncFocus();
    // What the tree wrote itself is no news.
    this.observer.takeRecords();
    // The load-more controller counts the items after an update.
    this.requestUpdate();
  });
  /** Items the tree has seen: the tree checks a new item under a checked branch too. */
  private known = new WeakSet<BkTreeItem>();
  /** `expanded` as the markup sets it. The item returns to it when the stored entry is removed. */
  private authored = new WeakMap<BkTreeItem, boolean>();
  /** Items that already have the stored state. New items receive it when they arrive. */
  private restored = new WeakSet<BkTreeItem>();
  private stored = new StateController<string[]>(this, () => this.persistKey && `tree:${this.persistKey}`, {
    onChange: () => {
      this.restored = new WeakSet();
      this.restore();
    },
  });

  /** The role and the ARIA state: the host has only the attributes of the app. */
  private internals = this.attachInternals();

  constructor() {
    super();
    this.internals.role = "tree";
    this.selection = "single";
    this.loading = false;
    this.reorderable = false;
    this.renamable = false;
    this.uncontrolled = false;
    this.ghost = "";
    // Fires `loadmore` when the end of the tree comes into view.
    new LoadMoreController(this, {
      sentinel: () => this.renderRoot?.querySelector(".sentinel") ?? null,
      loading: () => this.loading,
      count: () => this.items.length,
    });
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusIn);
    // `toggle` does not bubble: the capture phase still reaches the tree.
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
  get items(): BkTreeItem[] {
    return [...(lightDom(this)?.querySelectorAll("bk-tree-item") ?? [])].filter((el): el is BkTreeItem => el instanceof BkTreeItem && el.closest("bk-tree") === this);
  }

  /** The items the user can see: those whose ancestors are all open. */
  get visibleItems(): BkTreeItem[] {
    return this.items.filter((item) => {
      for (let p = item.parentItem; p; p = p.parentItem) if (!p.expanded) return false;
      return true;
    });
  }

  /** The selected item, if any (with `selection="multiple"`: the first one). */
  get selectedItem(): BkTreeItem | null {
    return this.items.find((i) => i.selected) ?? null;
  }

  /** All selected items in document order (with `selection="multiple"`: the checked ones, branches included). */
  get selectedItems(): BkTreeItem[] {
    return this.items.filter((i) => i.selected);
  }

  /** Focuses the item that Tab would enter at. */
  focus(options?: FocusOptions) {
    this.syncFocus();
    this.active?.focus(options);
  }

  /**
   * Selects `item` as the user would: fires the cancelable `select` and, unless cancelled, marks
   * it the one `selected` item. Returns false if the event was cancelled.
   */
  choose(item: BkTreeItem) {
    if (item.disabled) return true;
    if (this.selection !== "multiple") {
      if (!emitDetail<TreeSelectDetail>(this, "select", { item, items: [item] }, true)) return false;
      for (const i of this.items) i.selected = i === item;
      return true;
    }
    // Multiple: the item and every enabled item below it take the new state; the branches above follow.
    const on = !(item.selected && !item.mixed);
    const below = [item, ...item.querySelectorAll("bk-tree-item")].filter((i): i is BkTreeItem => i instanceof BkTreeItem && (i === item || !i.disabled));
    const before = new Map(this.items.map((i) => [i, [i.selected, i.mixed] as const]));
    for (const i of below) i.selected = on;
    this.syncChecks();
    if (!emitDetail<TreeSelectDetail>(this, "select", { item, items: this.selectedItems }, true)) {
      for (const [i, [sel, mixed]] of before) {
        i.selected = sel;
        i.mixed = mixed;
      }
      return false;
    }
    return true;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("selection") || changed.has("reorderable") || changed.has("renamable")) this.syncItems();
    if (changed.has("reorderable") && !this.reorderable) this.end(false);
  }

  /** Tells the items their place among their siblings and, with `selection="multiple"`, their check state. */
  private syncItems() {
    const items = this.items;
    const multiple = this.selection === "multiple";
    const siblings = new Map<Element, BkTreeItem[]>();
    for (const i of items) {
      const parent = i.parentItem ?? this;
      if (!siblings.has(parent)) siblings.set(parent, []);
      siblings.get(parent)!.push(i);
      if (i.checkable !== multiple) i.checkable = multiple;
      if (!multiple && i.mixed) i.mixed = false;
    }
    for (const list of siblings.values()) list.forEach((i, n) => i.setPlace(n + 1, list.length));
    // The keys of move and rename, as the description of each item.
    const keys = describeKeys(PICK_UP, { locale: this.i18n.locale });
    for (const i of items) {
      const move = this.reorderable && this.canDrag(i);
      const rename = this.renamable && !i.disabled;
      const text = move && rename ? this.i18n.t("treeInstructionsMoveRename", { keys })
        : move ? this.i18n.t("treeInstructionsMove", { keys })
        : rename ? this.i18n.t("treeInstructionsRename") : "";
      if (i.instructions !== text) i.instructions = text;
    }
    if (multiple) {
      // The tree checks new items under a checked branch too (lazy children of a chosen folder).
      for (const i of items) {
        if (this.known.has(i)) continue;
        this.known.add(i);
        const p = i.parentItem;
        if (p?.selected && !p.mixed && !i.disabled) i.selected = true;
      }
      this.syncChecks();
    } else for (const i of items) this.known.add(i);
  }

  /** Derives the state of every branch from the items below it: all checked, some (mixed) or none. */
  private syncChecks() {
    const items = this.items;
    // Deepest first: a branch reads its children after they are final.
    for (let k = items.length - 1; k >= 0; k--) {
      const i = items[k];
      const kids = i.childItems.filter((c) => !c.disabled);
      if (!kids.length) {
        if (i.mixed) i.mixed = false;
        continue;
      }
      const all = kids.every((c) => c.selected && !c.mixed);
      const some = kids.some((c) => c.selected || c.mixed);
      if (i.selected !== all) i.selected = all;
      if (i.mixed !== (!all && some)) i.mixed = !all && some;
    }
  }

  /** Applies the stored open branches to the items that do not have them yet. */
  private restore() {
    if (!this.persistKey) return;
    const open = this.stored.value;
    for (const item of this.items) {
      if (this.restored.has(item)) continue;
      this.restored.add(item);
      if (!this.authored.has(item)) this.authored.set(item, item.expanded);
      item.expanded = open ? open.includes(item.persistId) : this.authored.get(item)!;
    }
  }

  /** The user opened or closed a branch: store all open branches. */
  private onToggle = (e: Event) => {
    const item = e.target;
    if (!this.persistKey || !(item instanceof BkTreeItem) || item.closest("bk-tree") !== this) return;
    this.stored.set(this.items.filter((i) => i.isBranch && i.expanded).map((i) => i.persistId));
  };

  /** Sets exactly one item in the Tab order: the focused one, else the selected one, else the first. */
  private syncFocus() {
    const visible = this.visibleItems.filter((i) => !i.disabled);
    if (this.active && !visible.includes(this.active)) {
      // The active item went out of view: its closest open ancestor takes over.
      let p = this.active.parentItem;
      while (p && !visible.includes(p)) p = p.parentItem;
      this.active = p;
    }
    const current = visible.find((i) => i.selected) ?? visible.find((i) => i.current);
    const entry = this.active ?? current ?? visible[0] ?? null;
    this.active = entry;
    for (const i of this.items) {
      const t = i === entry ? 0 : -1;
      if (i.tabIndex !== t) i.tabIndex = t;
    }
  }

  private focusItem(to: BkTreeItem | undefined) {
    if (!to) return;
    this.active = to;
    this.syncFocus();
    to.focus();
  }

  private onFocusIn = (e: FocusEvent) => {
    const item = e.target;
    if (item instanceof BkTreeItem && item.closest("bk-tree") === this && item !== this.active) {
      this.active = item;
      this.syncFocus();
    }
  };

  private onKeydown = (e: KeyboardEvent) => {
    const item = e.target;
    if (!(item instanceof BkTreeItem) || item.closest("bk-tree") !== this) return;
    // The rename field handles its own keys.
    if (item.renaming) return;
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
    // A space while typing a name belongs to the name.
    const typing = e.key === " " && this.typeahead.active;
    const key = typing ? "" : e.key === "ArrowRight" ? (rtl ? "Left" : "Right") : e.key === "ArrowLeft" ? (rtl ? "Right" : "Left") : e.key;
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
        if (!item.isBranch) break;
        if (!item.expanded) item.toggle(true);
        else this.focusItem(item.childItems.find((c) => !c.disabled));
        break;
      case "Left":
        if (item.isBranch && item.expanded) item.toggle(false);
        else this.focusItem(item.parentItem ?? undefined);
        break;
      case "Enter":
        if (!item.disabled) item.activate();
        break;
      case " ":
        if (!item.disabled) this.choose(item);
        break;
      case "F2":
        if (!this.renamable) return;
        item.rename();
        break;
      case "*": {
        const siblings = item.parentItem?.childItems ?? this.items.filter((i) => !i.parentItem);
        for (const s of siblings) s.toggle(true);
        break;
      }
      default: {
        if (!Typeahead.accepts(e)) return;
        const labels = visible.map((i) => i.label);
        const i = this.typeahead.find(e.key, labels, at, (k) => !visible[k].disabled);
        if (i >= 0) this.focusItem(visible[i]);
        break;
      }
    }
    e.preventDefault();
  };

  /* ---------------------------------------------------------------- move */

  /** Whether the user can drag `item`. */
  private canDrag(item: BkTreeItem) {
    return this.reorderable && !item.disabled && !item.fixed;
  }

  /** The items at the top level. */
  private get topItems(): BkTreeItem[] {
    return [...this.children].filter((el): el is BkTreeItem => el instanceof BkTreeItem);
  }

  private siblingsOf(parent: BkTreeItem | null) {
    return parent ? parent.childItems : this.topItems;
  }

  /** Whether the dragged item can drop at `place`: not into itself or below itself, not into a leaf or a disabled item. */
  private allowed(item: BkTreeItem, place: Place) {
    const t = place.target;
    if (t === item || item.contains(t)) return false;
    return place.position !== "into" || (!t.leaf && !t.disabled);
  }

  /** The new parent and index of the dragged item for `place`, counted without the item. */
  private resolve(d: Drag, place: Place) {
    const { target, position } = place;
    if (position === "into") return { parent: target, index: target.childItems.filter((i) => i !== d.item).length };
    const parent = target.parentItem;
    const at = this.siblingsOf(parent).filter((i) => i !== d.item).indexOf(target);
    return { parent, index: position === "before" ? at : at + 1 };
  }

  /** Whether a drop at `place` leaves the item where it is. */
  private unchanged(d: Drag, place: Place) {
    const r = this.resolve(d, place);
    return r.parent === d.parent && r.index === d.index;
  }

  /** The visible items that can be a target: all but the dragged item and the items below it. */
  private targets(d: Drag) {
    return this.visibleItems.filter((i) => i !== d.item && !d.item.contains(i));
  }

  /**
   * The places of the keyboard, from top to bottom: before each visible item and into it, and at the end after the
   * last item at the top level.
   */
  private places(d: Drag): Place[] {
    const out: Place[] = [];
    for (const target of this.targets(d)) {
      out.push({ target, position: "before" });
      if (this.allowed(d.item, { target, position: "into" })) out.push({ target, position: "into" });
    }
    const last = this.topItems.filter((i) => i !== d.item).at(-1);
    if (last) out.push({ target: last, position: "after" });
    return out;
  }

  /** The place under the point: the upper quarter of a row is before it, the lower quarter after it, the middle into it. */
  private placeAt(d: Drag, x: number, y: number): Place | null {
    const box = this.getBoundingClientRect();
    if (x < box.left || x > box.right || y < box.top || y > box.bottom) return null;
    const rows = this.targets(d);
    if (!rows.length) return null;
    // Over the dragged item (and its children) the item stays where it is.
    const own = d.item.getBoundingClientRect();
    if (y >= own.top && y < own.bottom) return null;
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
      if (dd === 0) break;
    }
    const f = (y - r.top) / r.height;
    const into = this.allowed(d.item, { target, position: "into" });
    let position: TreeDropPosition = into ? (f < 0.25 ? "before" : f > 0.75 ? "after" : "into") : f < 0.5 ? "before" : "after";
    // Below the row of an open branch is the place before its first child: the line shows there.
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
  private showPlace(d: Drag, place: Place | null) {
    const old = d.place;
    if (old?.target === place?.target && old?.position === place?.position) return;
    if (old) old.target.dropPosition = "";
    d.place = place;
    if (place) place.target.dropPosition = place.position;
  }

  private begin(mode: Drag["mode"], item: BkTreeItem, x = 0, y = 0) {
    const parent = item.parentItem;
    const row = item.rowBox();
    const d: Drag = {
      mode, item, parent, index: this.siblingsOf(parent).indexOf(item), place: null,
      x, y, offX: x - row.left, offY: y - row.top, raf: 0, scrollers: [], hover: null, hoverTimer: 0,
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
        if (this.drag !== d) return;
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
  private frame(d: Drag) {
    autoScroll(d.scrollers, d.x, d.y);
    const ghost = this.renderRoot.querySelector<HTMLElement>(".ghost");
    if (ghost) ghost.style.translate = `${Math.round(d.x - d.offX)}px ${Math.round(d.y - d.offY)}px`;
    const place = this.placeAt(d, d.x, d.y);
    this.showPlace(d, place);
    const closed = place?.position === "into" && place.target.isBranch && !place.target.expanded ? place.target : null;
    if (closed === d.hover) return;
    window.clearTimeout(d.hoverTimer);
    d.hover = closed;
    if (closed) {
      d.hoverTimer = window.setTimeout(() => {
        if (this.drag === d && d.hover === closed) closed.toggle(true);
      }, OPEN_DELAY);
    }
  }

  /** Ends the move. With `commit`, a drop at a new place fires `move` and, with `uncontrolled`, moves the node. */
  private end(commit: boolean) {
    const d = this.drag;
    if (!d) return;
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
      if (keyboard) announce(this.i18n.t("treeMoveCancelled", { item: name }), { source: this });
    };
    if (!commit || !place || this.unchanged(d, place)) {
      cancelled();
      return;
    }
    const { target, position } = place;
    const { parent, index } = this.resolve(d, place);
    const hadFocus = d.item.matches(":focus-within");
    if (!emitDetail<TreeMoveDetail>(this, "move", { item: d.item, target, position, parent, index }, true)) {
      cancelled();
      return;
    }
    const key = position === "before" ? "treeMovedBefore" : position === "after" ? "treeMovedAfter" : "treeMovedInto";
    announce(this.i18n.t(key, { item: name, target: target.label }), { source: this });
    if (this.uncontrolled) {
      const rest = this.siblingsOf(parent).filter((i) => i !== d.item);
      const ref = rest[index] ?? null;
      if (ref) ref.before(d.item);
      else if (rest.length) rest[rest.length - 1].after(d.item);
      else (parent ?? this).append(d.item);
    }
    // A drop into a closed branch opens it: the user sees the item at its new place.
    if (position === "into" && !target.expanded) {
      target.expanded = true;
      emitToggle(target, true);
    }
    // The node may have moved (here or by the renderer of the app), which drops its focus: focus the item again.
    if (keyboard || hadFocus) {
      const value = d.item.value;
      requestAnimationFrame(() => {
        const items = this.items;
        const moved = items.includes(d.item) && d.item.label === name ? d.item
          : items.find((i) => i.label === name && i.value === value);
        if (!moved || moved.matches(":focus-within")) return;
        this.active = moved;
        this.syncFocus();
        moved.focus(keyboard ? {} : ({ preventScroll: true, focusVisible: false } as FocusOptions));
      });
    }
  }

  private keyboardStep(e: KeyboardEvent, d: Drag) {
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
    const key = e.key === "ArrowRight" ? (rtl ? "Left" : "Right") : e.key === "ArrowLeft" ? (rtl ? "Right" : "Left") : e.key;
    const target = d.place?.target;
    // Right opens the branch at the place, Left closes it (not a branch around the dragged item).
    if (key === "Right" || key === "Left") {
      if (target?.isBranch && !target.contains(d.item)) target.toggle(key === "Right");
      return;
    }
    const places = this.places(d);
    if (!places.length) return;
    const at = places.findIndex((p) => p.target === target && p.position === d.place?.position);
    const next = key === "ArrowDown" ? places[Math.min(places.length - 1, at + 1)]
      : key === "ArrowUp" ? places[Math.max(0, at - 1)]
      : key === "Home" ? places[0]
      : key === "End" ? places[places.length - 1] : null;
    if (!next || next === places[at]) return;
    this.showPlace(d, next);
    // The row of the target, not the whole branch: a long branch would scroll its end into view.
    (next.target.shadowRoot?.querySelector("[part~='row']") ?? next.target).scrollIntoView({ block: "nearest" });
    const msg = next.position === "before" ? "treeMoveBefore" : next.position === "after" ? "treeMoveAfter" : "treeMoveInto";
    announce(this.i18n.t(msg, { item: d.item.label, target: next.target.label }), { source: this });
  }

  private onPointerDown = (e: PointerEvent) => {
    if (!this.reorderable || this.drag || this.pending || e.button !== 0 || !e.isPrimary) return;
    const item = (e.target as Element | null)?.closest?.("bk-tree-item");
    if (!(item instanceof BkTreeItem) || item.closest("bk-tree") !== this || !this.canDrag(item) || item.renaming) return;
    // Only the row starts a drag (not the loading row), and not a field in it.
    const path = e.composedPath();
    let onRow = false;
    for (const n of path) {
      if (n === item) break;
      if (!(n instanceof Element)) continue;
      if (n.matches(EDITABLE)) return;
      if (n.matches(".row")) onRow = true;
    }
    if (!onRow && e.target !== item) return;
    const longPress = e.pointerType === "touch";
    this.pending = { item, x: e.clientX, y: e.clientY, id: e.pointerId, longPress, timer: 0 };
    if (longPress) this.pending.timer = window.setTimeout(() => this.startPending(), LONG_PRESS);
    window.addEventListener("pointermove", this.onPointerMove, true);
    window.addEventListener("pointerup", this.onPointerUp, true);
    window.addEventListener("pointercancel", this.onPointerCancel, true);
    window.addEventListener("contextmenu", this.onContextMenu, true);
  };

  private startPending() {
    const p = this.pending;
    if (!p || this.drag) return;
    window.clearTimeout(p.timer);
    p.timer = 0;
    this.begin("pointer", p.item, p.x, p.y);
  }

  private onPointerMove = (e: PointerEvent) => {
    const p = this.pending;
    if (!p || e.pointerId !== p.id) return;
    if (this.drag?.mode === "pointer") {
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      e.preventDefault();
      return;
    }
    const dist = Math.hypot(e.clientX - p.x, e.clientY - p.y);
    if (p.longPress) {
      if (dist > TOUCH_SLOP) this.clearPending(); // the finger scrolls
      return;
    }
    if (dist < DRAG_THRESHOLD || this.drag) return;
    this.begin("pointer", p.item, p.x, p.y);
    this.drag!.x = e.clientX;
    this.drag!.y = e.clientY;
  };

  private onPointerUp = (e: PointerEvent) => {
    if (!this.pending || e.pointerId !== this.pending.id) return;
    const d = this.drag?.mode === "pointer" ? this.drag : null;
    if (d) {
      d.x = e.clientX;
      d.y = e.clientY;
      this.frame(d);
      // The release must not click the item under the pointer.
      suppressClick();
    }
    this.clearPending();
    if (d) this.end(true);
  };

  private onPointerCancel = (e: PointerEvent) => {
    if (!this.pending || e.pointerId !== this.pending.id) return;
    this.clearPending();
    if (this.drag?.mode === "pointer") this.end(false);
  };

  private onContextMenu = (e: Event) => {
    if (this.pending?.longPress || this.drag?.mode === "pointer") e.preventDefault();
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
    if (e.key !== "Escape" || this.drag?.mode !== "pointer") return;
    e.preventDefault();
    e.stopPropagation();
    this.clearPending();
    this.end(false);
  };

  /** The native drag of a link conflicts with the pointer drag. */
  private onNativeDrag = (e: DragEvent) => {
    if (this.pending || this.drag) e.preventDefault();
  };

  /** The focus leaves the tree during a keyboard move: cancel. */
  private onFocusOut = (e: FocusEvent) => {
    if (this.drag?.mode !== "keys") return;
    const to = e.relatedTarget as Node | null;
    if (to && this.contains(to)) return;
    this.end(false);
  };

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    // The host is the tree: its state through the internals, like the items. The host keeps only the attributes of the app.
    if (changed.has("loading")) this.internals.ariaBusy = this.loading ? "true" : null;
    if (changed.has("selection")) this.internals.ariaMultiSelectable = this.selection === "multiple" ? "true" : null;
  }

  render() {
    return html`<slot></slot>
      ${this.loading ? html`<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : ""}
      <div class="sentinel" aria-hidden="true"></div>
      ${this.ghost ? html`<div class="ghost" part="ghost" aria-hidden="true">${this.ghost}</div>` : nothing}`;
  }
}

define("bk-tree", BkTree);

declare global {
  interface HTMLElementTagNameMap { "bk-tree": BkTree; }
}
