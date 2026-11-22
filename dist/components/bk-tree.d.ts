import { LitElement } from "lit";
import { BkTreeItem } from "./bk-tree-item.js";
export interface TreeSelectDetail {
    item: BkTreeItem;
}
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
 * Persistence: with `persist-key` the tree keeps the branches the user opened in the app state
 * (entry `tree:<persist-key>`, see `<bk-app>`). It stores the key of each open branch: its `value`,
 * else its `id`, else its `href`, else the path of labels from the top. Give the items a `value` when
 * labels can repeat or change.
 *
 * Name the tree with `aria-label` or `aria-labelledby`. The tree draws no surface; put it in a
 * panel or a sidebar.
 *
 * @slot - `<bk-tree-item>` elements.
 * @cssprop --bk-tree-indent - Indent per level (default --bk-space-4).
 * @cssprop --bk-tree-item-height - Row height (default --bk-icon-sm + 2 × --bk-row-pad-{density}, at least --bk-target-min).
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
 * @fires select - `CustomEvent<{ item }>` when the user selects a node (click, Enter, Space). Cancelable: cancel it to keep the selection (a link still opens unless you cancel it too, which cancels the navigation).
 *
 * @tag bk-tree
 */
export declare class BkTree extends LitElement {
    static properties: {
        density: {
            reflect: boolean;
        };
        persistKey: {
            attribute: string;
        };
    };
    /** Row height: `compact`, `default` or `comfortable` (from --bk-row-pad-*). */
    density: "compact" | "default" | "comfortable";
    /** Remembers the open branches in the app state (entry `tree:<persist-key>`, see `<bk-app>`). */
    persistKey: string | undefined;
    private active;
    private typeahead;
    private observer;
    /** `expanded` as the markup set it: back to it when the stored entry is removed. */
    private authored;
    /** Items that have the stored state already; new items get it when they arrive. */
    private restored;
    private stored;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** All items in document order. */
    get items(): BkTreeItem[];
    /** The items the user can see: those whose ancestors are all open. */
    get visibleItems(): BkTreeItem[];
    /** The selected item, if any. */
    get selectedItem(): BkTreeItem | null;
    /** Focuses the item that Tab would enter at. */
    focus(options?: FocusOptions): void;
    /**
     * Selects `item` as the user would: fires the cancelable `select` and, unless cancelled, marks
     * it the one `selected` item. Returns false if the event was cancelled.
     */
    choose(item: BkTreeItem): boolean;
    /** Applies the stored open branches to the items that do not have them yet. */
    private restore;
    /** The user opened or closed a branch: store all open branches. */
    private onToggle;
    /** Keeps exactly one item in the Tab order: the focused one, else the selected one, else the first. */
    private syncFocus;
    private move;
    private onFocusIn;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tree": BkTree;
    }
}
//# sourceMappingURL=bk-tree.d.ts.map