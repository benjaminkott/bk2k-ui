import { LitElement, type PropertyValues } from "lit";
import { BkTreeItem } from "./bk-tree-item.js";
import "./bk-skeleton.js";
import "#bk/i18n/parts/en/components/bk-tree.js";
import "#bk/i18n/parts/de/components/bk-tree.js";
import "#bk/i18n/parts/load/components/bk-tree.js";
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
        reorderable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        renamable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        uncontrolled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        ghost: {
            state: boolean;
        };
    };
    /** `single` (default): one selected item. `multiple`: a check box per item, branches tri-state. */
    selection: "single" | "multiple";
    /** More items are loading: a skeleton row at the end, `aria-busy`. */
    loading: boolean;
    /** Stores the open branches in the app state (entry `tree:<persist-key>`, see `<bk-app-state>`). */
    persistKey: string | undefined;
    /** The user moves items by drag and drop or with the keyboard: the tree fires `move`. */
    reorderable: boolean;
    /** F2 renames the focused item: the tree fires `rename`. */
    renamable: boolean;
    /** Moves the node in the DOM after an uncancelled `move`. Leave it off when a renderer (Lit) controls the items. */
    uncontrolled: boolean;
    /** The label of the dragged item, shown next to the pointer. */
    private ghost;
    private i18n;
    private drag;
    private pending;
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
    private focusItem;
    private onFocusIn;
    private onKeydown;
    /** Whether the user can drag `item`. */
    private canDrag;
    /** The items at the top level. */
    private get topItems();
    private siblingsOf;
    /** Whether the dragged item can drop at `place`: not into itself or below itself, not into a leaf or a disabled item. */
    private allowed;
    /** The new parent and index of the dragged item for `place`, counted without the item. */
    private resolve;
    /** Whether a drop at `place` leaves the item where it is. */
    private unchanged;
    /** The visible items that can be a target: all but the dragged item and the items below it. */
    private targets;
    /**
     * The places of the keyboard, from top to bottom: before each visible item and into it, and at the end after the
     * last item at the top level.
     */
    private places;
    /** The place under the point: the upper quarter of a row is before it, the lower quarter after it, the middle into it. */
    private placeAt;
    /** Shows `place` on its item (the line or the tint). */
    private showPlace;
    private begin;
    /** One frame of a pointer drag: scroll, move the label with the pointer, find the place, open a closed branch. */
    private frame;
    /** Ends the move. With `commit`, a drop at a new place fires `move` and, with `uncontrolled`, moves the node. */
    private end;
    private keyboardStep;
    private onPointerDown;
    private startPending;
    private onPointerMove;
    private onPointerUp;
    private onPointerCancel;
    private onContextMenu;
    private clearPending;
    /** Escape during a pointer drag. */
    private onDragKey;
    /** The native drag of a link conflicts with the pointer drag. */
    private onNativeDrag;
    /** The focus leaves the tree during a keyboard move: cancel. */
    private onFocusOut;
    protected updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tree": BkTree;
    }
}
//# sourceMappingURL=bk-tree.d.ts.map