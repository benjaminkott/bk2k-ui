import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { StateController } from "../internal/state.js";
import { base } from "../internal/styles.js";
import { Typeahead } from "../internal/typeahead.js";
import { LoadMoreController } from "../internal/virtual.js";
import { BkTreeItem } from "./bk-tree-item.js";
import "./bk-skeleton.js";
/**
 * A tree view: nested `<bk-tree-item>` nodes that open and close, e.g. files and folders, a page
 * tree or a nested navigation. Follows the WAI-ARIA tree view pattern.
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
 * Keyboard: Tab enters at the selected node (else the first) and leaves the tree. Up and Down
 * move between the visible nodes; Right opens a closed branch, then moves to its first child;
 * Left closes an open branch, else moves to the parent; Home and End go to the first and last
 * node; `*` opens all branches beside the focused one; typing a letter moves to the next node
 * that starts with it. Enter acts as a click (follows a link, else selects the node and opens or
 * closes a branch); Space selects.
 *
 * Selection: a click, Enter or Space fires a cancelable `select` with the node in
 * `event.detail.item`. Unless cancelled, the tree marks that node `selected` (one at a time). For a
 * navigation tree, set `current` on the node of the page from your route instead.
 *
 * `selection="multiple"` gives every row a check box (`aria-checked`). A click or Space checks or
 * unchecks an item and all items below it; Enter acts as a click. A branch is checked when all
 * items below it are, mixed (a dash, `aria-checked="mixed"`) when some are. Set `selected` on the
 * leaves; children that arrive under a checked branch are checked too. `select` carries the
 * changed item and all `selectedItems` (`event.detail.items`); cancel it to keep the state.
 *
 * Lazy children: an item with `has-children` shows the expander before it has children. Opening it
 * fires its `toggle`; append the children then, and set `loading` on the item while they load.
 *
 * Load more: when the end of the tree comes into view, the tree fires a cancelable `loadmore`
 * (`{ count }`: the number of items). Set `loading` on the tree while you append items: a skeleton
 * row at the end and `aria-busy`. Cancel the event when there is nothing more.
 *
 * Persistence: with `persist-key` the tree keeps the branches the user opened in the app state
 * (entry `tree:<persist-key>`, see `<bk-app-state>`). It stores the key of each open branch: its `value`,
 * else its `id`, else its `href`, else the path of labels from the top. Give the items a `value` when
 * labels can repeat or change.
 *
 * Name the tree with `aria-label` or `aria-labelledby`. The tree draws no surface; put it in a
 * panel or a sidebar.
 *
 * @slot - `<bk-tree-item>` elements.
 * @csspart loading - The skeleton row at the end while `loading`.
 * @cssprop --bk-tree-indent - Indent per level (default --bk-space-4).
 * @cssprop --bk-tree-item-height - Row height (default --bk-icon-sm + 2 × --bk-row-pad-{density}, at least --bk-space-6).
 * @cssprop --bk-tree-item-padding - Inline padding of a row (default --bk-row-pad-inline).
 * @cssprop --bk-tree-item-gap - Space between chevron, icon, label and end (default --bk-space-1-5).
 * @cssprop --bk-tree-item-radius - Corner radius of a row (default --bk-row-radius).
 * @cssprop --bk-tree-item-font-family - Font of the rows (default --bk-font; a file tree may use --bk-font-mono).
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
 * @cssprop --bk-tree-item-end-color - Colour of the end slot, e.g. counts (default --bk-text-muted).
 * @cssprop --bk-tree-item-checkbox-size - Size of the check box with `selection="multiple"` (default --bk-checkbox-size-sm). The box reads the --bk-checkbox-* colours.
 * @cssprop --bk-tree-item-loading-color - Text colour of the loading row of an item with `loading` (default --bk-text-muted).
 * @cssprop --bk-tree-loading-width - Width of the skeleton in the loading row at the end (default 60%).
 * @cssprop --bk-tree-loadmore-distance - How near the end the tree fires `loadmore` (default --bk-space-16).
 * @fires select - `CustomEvent<{ item, items }>` when the user selects a node (click, Enter, Space). Cancelable: cancel it to keep the selection (a link still opens unless you cancel it too, which cancels the navigation).
 * @fires loadmore - `CustomEvent<{ count }>` when the end of the tree comes into view. Cancelable: cancel it when there is nothing more to load.
 *
 * @keyboard ↑, ↓ - Move between the visible nodes.
 * @keyboard → - Open a closed branch, then move to its first child.
 * @keyboard ← - Close an open branch, else move to the parent.
 * @keyboard Home, End - Move to the first or last node.
 * @keyboard * - Open all branches beside the focused one.
 * @keyboard A letter - Move to the next node that starts with it.
 * @keyboard Enter - Act as a click: follow the link, else select the node and open or close it.
 * @keyboard Space - Select the node.
 * @a11y WAI-ARIA APG tree view: one Tab stop (the selected node, else the first), `aria-expanded` on branches, `aria-level`, `aria-setsize` and `aria-posinset` on every node. Name the tree with `aria-label`.
 * @tag bk-tree
 */
export class BkTree extends LitElement {
    static properties = {
        density: { reflect: true },
        selection: { reflect: true },
        loading: { type: Boolean, reflect: true },
        persistKey: { attribute: "persist-key" },
    };
    active = null;
    typeahead = new Typeahead();
    observer = new MutationObserver(() => {
        this.restore();
        this.syncItems();
        this.syncFocus();
        // The load-more controller counts the items after an update.
        this.requestUpdate();
    });
    /** Items the tree has seen: a new item under a checked branch is checked too. */
    known = new WeakSet();
    /** `expanded` as the markup set it: back to it when the stored entry is removed. */
    authored = new WeakMap();
    /** Items that have the stored state already; new items get it when they arrive. */
    restored = new WeakSet();
    stored = new StateController(this, () => this.persistKey && `tree:${this.persistKey}`, {
        onChange: () => {
            this.restored = new WeakSet();
            this.restore();
        },
    });
    constructor() {
        super();
        this.density = "default";
        this.selection = "single";
        this.loading = false;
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
    }
    connectedCallback() {
        super.connectedCallback();
        if (!this.hasAttribute("role"))
            this.setAttribute("role", "tree");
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
    static styles = [base, css `
    :host { display: block; --_tree-row-pad: var(--bk-row-pad-default); }
    :host([density="compact"]) { --_tree-row-pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_tree-row-pad: var(--bk-row-pad-comfortable); }
    .loading-row {
      display: flex; align-items: center; min-block-size: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--_tree-row-pad))));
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
        return [...this.querySelectorAll("bk-tree-item")].filter((el) => el instanceof BkTreeItem && el.closest("bk-tree") === this);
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
        // Multiple: the item and every enabled item below it take the new state; the branches above follow.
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
        const siblings = new Map();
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
            // New items under a checked branch are checked too (lazy children of a chosen folder).
            for (const i of items) {
                if (this.known.has(i))
                    continue;
                this.known.add(i);
                const p = i.parentItem;
                if (p?.selected && !p.mixed && !i.disabled)
                    i.selected = true;
            }
            this.syncChecks();
        }
        else
            for (const i of items)
                this.known.add(i);
    }
    /** Derives the state of every branch from the items below it: all checked, some (mixed) or none. */
    syncChecks() {
        const items = this.items;
        // Deepest first: a branch reads its children after they are final.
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
    /** Keeps exactly one item in the Tab order: the focused one, else the selected one, else the first. */
    syncFocus() {
        const visible = this.visibleItems.filter((i) => !i.disabled);
        if (this.active && !visible.includes(this.active)) {
            // The active item went out of view: its closest open ancestor takes over.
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
        // A space while typing a name belongs to the name.
        const typing = e.key === " " && this.typeahead.active;
        const key = typing ? "" : e.key === "ArrowRight" ? (rtl ? "Left" : "Right") : e.key === "ArrowLeft" ? (rtl ? "Right" : "Left") : e.key;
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
                    this.move(item.parentItem ?? undefined);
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
                const labels = visible.map((i) => i.label);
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
        // The host is the tree (role set on connect): its state as attributes, like the items.
        if (changed.has("loading"))
            this.loading ? this.setAttribute("aria-busy", "true") : this.removeAttribute("aria-busy");
        if (changed.has("selection"))
            this.selection === "multiple" ? this.setAttribute("aria-multiselectable", "true") : this.removeAttribute("aria-multiselectable");
    }
    render() {
        return html `<slot></slot>
      ${this.loading ? html `<div class="loading-row" part="loading" aria-hidden="true"><bk-skeleton></bk-skeleton></div>` : ""}
      <div class="sentinel" aria-hidden="true"></div>`;
    }
}
define("bk-tree", BkTree);
//# sourceMappingURL=bk-tree.js.map