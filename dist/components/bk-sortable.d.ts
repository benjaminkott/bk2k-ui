import { LitElement, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import "../icons/set/grid.js";
import "../icons/set/keyboard.js";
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
/**
 * Reorders its children by drag and drop, with the pointer or the keyboard. A behaviour: it draws
 * no surface. The children are the items: any elements (`bk-item`s, cards, rows, chips).
 *
 * ```html
 * <bk-sortable label="Tasks" @reorder=${(e) => { move(tasks, e.detail.from, e.detail.to); rerender(); }}>
 *   <bk-surface padding="3">Write the brief</bk-surface>
 *   <bk-surface padding="3">Review the design</bk-surface>
 * </bk-sortable>
 * ```
 *
 * **Who moves the item.** A drop fires a cancelable `reorder` event with `detail`
 * `{ item, from, to, fromList, toList }` (`to` is the index after the move). The element does not
 * move the node by default: the app owns the order, like the rows of a sortable `bk-table`. It
 * changes its data in the handler and renders again. Lit (and most renderers) keep markers around
 * the nodes they render; a node moved behind their back breaks the next render. For static markup,
 * set `uncontrolled`: the element then moves the node itself, unless the handler calls `preventDefault()`.
 *
 * **Pointer.** Drag an item (or its handle) with the mouse, pen or finger. On touch, a long press
 * picks up an item; a handle picks it up at once (it gets `touch-action: none`). The item follows
 * the pointer, lifted (`--bk-sortable-lifted-*`). A placeholder of its size shows where it lands, and the
 * other items move aside for it. Near the edge of a
 * scroll container (or the page) the container scrolls. Escape cancels.
 *
 * **Handles.** Elements in an item with `data-sortable-handle` (or that match the `handle`
 * selector) start a drag; the rest of the item stays free for clicks and text selection. Without
 * a handle the whole item starts a drag (except fields in it).
 *
 * **Keyboard.** The handle (or the item) is focusable: the element gives it `tabindex="0"` when
 * it is not, the role `button` and the name "Move {item}" when a handle has none, and an
 * `aria-description` with the instructions. Space or Enter picks the item up. The arrow keys
 * move it (Up/Down in a vertical list, Left/Right in a horizontal one, all four in a grid;
 * Home/End go to the first and last place). The other arrow pair moves it to the previous or next
 * list of the same `group`. Space or Enter drops it. Escape (or moving the focus away) cancels.
 * A live region announces each step (pick up, position, drop, cancel). The text of an item in the
 * announcements is its `data-sortable-label`, else its `aria-label`, else its text.
 *
 * **Menu (no dragging needed).** A click or tap on a handle (no movement), or the ContextMenu key or
 * Shift+F10 on it, opens a menu with the same moves: Move up, Move down, Move to top, Move to bottom,
 * and "Move to {list}" for each other list of the `group`. A move that does not apply is disabled.
 * The menu uses the keyboard move code, so the `reorder` event and the announcement are the same.
 * It exists for items with a handle: an item without one is the handle and keeps its clicks.
 *
 * **Groups.** Lists with the same `group` exchange items. Give a list `label`: the announcements
 * name it when an item changes lists. An empty list keeps a drop area with
 * `--bk-sortable-min-block-size`.
 *
 * **Fixed items.** Items with `data-sortable-disabled` cannot be picked up and keep their place:
 * no drop pushes them to another index of their list.
 *
 * The element lays out its items like the layout primitives: `vertical` (default) is a column
 * like `bk-stack`, `horizontal` a wrapping row like `bk-cluster`, `grid` columns like `bk-grid`.
 *
 * @slot - The items.
 * @csspart placeholder - The area that shows where the item lands, at the size of the item.
 * @cssprop --bk-sortable-gap - Space between items (default by orientation: --bk-space-flow, --bk-space-cluster, --bk-space-components).
 * @cssprop --bk-sortable-min - Minimum column width of the `grid` orientation (default 160px).
 * @cssprop --bk-sortable-min-block-size - Minimum block size of the list, a drop area when it is empty (default auto).
 * @cssprop --bk-sortable-placeholder-bg - Background of the placeholder (default --bk-accent-soft).
 * @cssprop --bk-sortable-placeholder-border - Colour of the dashed border of the placeholder (default --bk-accent-solid).
 * @cssprop --bk-sortable-placeholder-radius - Corner radius of the placeholder (default the radius of the moved item).
 * @cssprop --bk-sortable-lifted-shadow - Shadow of the dragged item (default --bk-layer-overlay-shadow and the --bk-ring-focus halo).
 * @cssprop --bk-sortable-lifted-opacity - Opacity of the dragged item (default 0.92).
 * @cssprop --bk-sortable-cursor - Cursor over a handle, or an item without a handle (default grab).
 * @cssprop --bk-sortable-dragging-cursor - Cursor while an item is dragged (default grabbing).
 * @fires {CustomEvent<SortableReorderDetail>} reorder - Cancelable, bubbles. On a drop that changes the order, on the list the item comes from. `detail`: `{ item, from, to, fromList, toList }`.
 *
 * @tag bk-sortable
 * @keyboard Space, Enter - On the handle (or the item): pick the item up; then drop it.
 * @keyboard ↑, ↓, ←, → - With an item picked up: move it along the list. The other pair of arrows moves it to the previous or next list of the same `group`. ← and → follow the writing direction.
 * @keyboard Home, End - With an item picked up: move it to the first or last place.
 * @keyboard Escape, Tab - Cancel the move.
 * @keyboard ContextMenu, Shift + F10 - On the handle: open the menu of moves.
 */
export declare class BkSortable extends LitElement {
    static properties: {
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        group: {
            reflect: boolean;
            useDefault: boolean;
        };
        handle: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        uncontrolled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        message: {
            state: boolean;
        };
        moves: {
            state: boolean;
        };
    };
    /** Layout and arrow keys: `vertical` (default), `horizontal` or `grid`. */
    orientation: Orientation;
    /** Lists with the same group exchange items. */
    group: string;
    /** CSS selector of the handles in an item (default: elements with `data-sortable-handle`). */
    handle: string;
    /** Name of the list: the announcements use it when an item changes lists; on `bk-item-group` it is also the accessible name (default: `heading`). */
    label: string;
    /** Moves the dragged node in the DOM after an uncancelled `reorder`. Leave it off when a renderer (Lit) owns the children. */
    uncontrolled: boolean;
    /** Turns sorting off. */
    disabled: boolean;
    private message;
    /** The entries of the handle menu, set when it opens. */
    private moves;
    private menuName;
    protected i18n: LocalizeController;
    private pending;
    private restoreFocus;
    /** The default of `handle`. A subclass overrides it: Lit keeps the first value as the default and does not reflect it. */
    protected get defaultHandle(): string;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The items: element children that are not hidden. */
    get items(): HTMLElement[];
    protected updated(changed: PropertyValues): void;
    private get placeholder();
    protected handleOf(item: HTMLElement): HTMLElement | null;
    private gripOf;
    protected canDrag(item: HTMLElement): boolean;
    private itemOf;
    private nameOf;
    /** Marks the grips and makes them focusable, named and described (in `updated` and on slotchange: not in render). */
    protected syncItems(): void;
    private get rtl();
    /** Items without the dragged one: the indices of `to` count in this list. */
    private rest;
    /** Whether dropping at `to` keeps every fixed item of this list at its index. */
    private allowed;
    /** The allowed index closest to `to` (preferring the direction `dir`), or null. */
    private nearestAllowed;
    /** Insertion index for a point, among the items without the dragged one. */
    private indexAt;
    /**
     * Shows the placeholder at index `to` (null hides it). The items get an \`order\` around it, so the
     * list moves them aside without a change of the DOM. The app (or Lit) keeps its nodes in place.
     */
    private showPlaceholder;
    /** Whether the point lies on the placeholder of this list. */
    private onPlaceholder;
    /** Puts the lifted item over the placeholder (keyboard moves). */
    private coverPlaceholder;
    private begin;
    /** One frame of a pointer drag: scroll, follow the pointer, find the target. */
    private frame;
    /** Lists that take items from this one, in document order. */
    private peers;
    /** The list under the point, else the closest one of the group. */
    private listAt;
    /** Ends the drag. With `commit`, fires `reorder` and moves the node if `uncontrolled` is set. */
    private end;
    private announce;
    /** Moves `item` to index `to` of `target` with the keyboard code: `reorder`, announcement and focus are the same. */
    private moveItem;
    /** The moves that apply to `item` now. */
    private movesOf;
    /** Opens the menu of moves for the item of `handle`. */
    private openMenu;
    /** A click on a handle (not the end of a drag: the code stops that one) opens the menu. Keyboard clicks have `detail` 0. */
    private onClick;
    private onPointerDown;
    private startPending;
    private onPointerMove;
    private onPointerUp;
    private onPointerCancel;
    private onContextMenu;
    private clearPending;
    /** Escape during a pointer drag. */
    private onDragKey;
    /** Native drag and drop of links and images in an item would fight the pointer drag. */
    private onNativeDrag;
    private onKeyDown;
    private keyboardStep;
    /** Columns of the grid: the boxes in the first row (the lifted item is out of the flow, the placeholder holds a cell). */
    private columns;
    private onFocusOut;
    /** The placeholder. A list that extends this class renders it right after its slot, in the same layout box. */
    protected renderPlaceholder(): import("lit-html").TemplateResult<1>;
    /** The live region and the handle menu. A list that extends this class renders them next to its slot. */
    protected renderSortable(): import("lit-html").TemplateResult<1>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-sortable": BkSortable;
    }
}
export {};
//# sourceMappingURL=bk-sortable.d.ts.map