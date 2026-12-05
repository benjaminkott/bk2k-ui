import { LitElement, type PropertyValues } from "lit";
import { BkTreeItem } from "./bk-tree-item.js";
import "./bk-skeleton.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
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
 * @cssprop --bk-tree-loadmore-distance - How near the end the tree fires `loadmore` (default --bk-space-16).
 * @fires {CustomEvent<TreeSelectDetail>} select - `CustomEvent<{ item, items }>` when the user selects a node (click, Enter, Space). Cancelable: cancel it to keep the selection. A cancelled `select` also stops the link of the item.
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
 * @a11y WAI-ARIA APG tree view: one Tab stop (the selected node, else the first), `aria-expanded` on branches, `aria-level`, `aria-setsize` and `aria-posinset` on every node. Name the tree with `aria-label`.
 * @tag bk-tree
 */
export declare class BkTree extends LitElement {
    static properties: {
        selection: {
            reflect: boolean;
            useDefault: boolean;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
    };
    /** `single` (default): one selected item. `multiple`: a check box per item, branches tri-state. */
    selection: "single" | "multiple";
    /** More items are loading: a skeleton row at the end, `aria-busy`. */
    loading: boolean;
    /** Stores the open branches in the app state (entry `tree:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    private active;
    private typeahead;
    private observer;
    /** Items the tree has seen: the tree checks a new item under a checked branch too. */
    private known;
    /** `expanded` as the markup sets it. The item returns to it when the stored entry is removed. */
    private authored;
    /** Items that already have the stored state. New items receive it when they arrive. */
    private restored;
    private stored;
    /** The role and the ARIA state: the host has only the attributes of the app. */
    private internals;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** All items in document order. */
    get items(): BkTreeItem[];
    /** The items the user can see: those whose ancestors are all open. */
    get visibleItems(): BkTreeItem[];
    /** The selected item, if any (with `selection="multiple"`: the first one). */
    get selectedItem(): BkTreeItem | null;
    /** All selected items in document order (with `selection="multiple"`: the checked ones, branches included). */
    get selectedItems(): BkTreeItem[];
    /** Focuses the item that Tab would enter at. */
    focus(options?: FocusOptions): void;
    /**
     * Selects `item` as the user would: fires the cancelable `select` and, unless cancelled, marks
     * it the one `selected` item. Returns false if the event was cancelled.
     */
    choose(item: BkTreeItem): boolean;
    protected willUpdate(changed: PropertyValues): void;
    /** Tells the items their place among their siblings and, with `selection="multiple"`, their check state. */
    private syncItems;
    /** Derives the state of every branch from the items below it: all checked, some (mixed) or none. */
    private syncChecks;
    /** Applies the stored open branches to the items that do not have them yet. */
    private restore;
    /** The user opened or closed a branch: store all open branches. */
    private onToggle;
    /** Sets exactly one item in the Tab order: the focused one, else the selected one, else the first. */
    private syncFocus;
    private move;
    private onFocusIn;
    private onKeydown;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tree": BkTree;
    }
}
//# sourceMappingURL=bk-tree.d.ts.map