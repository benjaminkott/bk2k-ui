import { type PropertyValues } from "lit";
import { BkItem } from "./bk-item.js";
import { BkSortable } from "./bk-sortable.js";
import "../icons/set/grid.js";
export type { SortableReorderDetail } from "./bk-sortable.js";
export interface ItemGroupSelectDetail {
    /** The values of the selected rows after the change, in row order. */
    values: string[];
    /** The row the user selected or unselected. */
    item: BkItem;
}
/**
 * A list of `<bk-item>`s: list semantics (`list` / `listitem`) and, with `divided`,
 * hairlines between the rows. No surface of its own; put it in a `<bk-card>` or `<bk-surface>`.
 *
 * ```html
 * <bk-item-group label="Notifications" divided>
 *   <bk-item icon="mail" description="Weekly">Email digest</bk-item>
 *   <bk-item icon="notifications" description="Mentions only">Push</bk-item>
 * </bk-item-group>
 * ```
 *
 * `heading` shows a small heading above the rows, in the look of every group heading (the
 * global --bk-group-label-* knobs), and names the list. Use it where one panel lists several
 * groups (servers by where they are configured, settings by topic).
 *
 * ```html
 * <bk-item-group heading="This project">…</bk-item-group>
 * ```
 *
 * `selection="single"` or `"multiple"` makes it a list to select rows from (WAI-ARIA APG grid:
 * `role="grid"`, each item a `row` with `aria-selected`). The rows are one Tab stop: ↑/↓ move
 * between rows, Home/End go to the first and last row, Space or Enter (or a click) selects; with
 * `multiple` they add or remove the row. → moves into the controls in the `end` of a row, ← and
 * → move between them, ← from the first one goes back to the row. Every change fires a cancelable
 * `select` with the new `values` (the `value` of each selected item); unless cancelled, the group
 * takes them. In a `single` group the selected row fires `select` again when the user activates it.
 * The selection stays. The app can show the detail of the row again, for example in a stacked
 * `<bk-split>` after Back.
 *
 * ```html
 * <bk-item-group label="Files" selection="multiple" .values=${["a"]}>
 *   <bk-item value="a" icon="description">Report.pdf<bk-button slot="end" icon="more-vert" label="More"></bk-button></bk-item>
 * </bk-item-group>
 * ```
 *
 * `editing` is an edit mode for lists the user manages (favourites, saved items). With `selection="multiple"` each
 * row shows a checkbox at the start, so the user selects rows for a bulk action; a `handle` slot of the row
 * shows at the end. Links in rows do not open while the mode is on.
 * The group announces the mode change. Entering the mode moves focus to the first row; leaving it returns focus to the
 * element that had it when the mode started (the "Edit" button). The app owns the button and the bulk bar.
 *
 * ```html
 * <bk-item-group label="Favourites" selection="multiple" editing>…</bk-item-group>
 * ```
 *
 * **Reordering.** A row with a `handle` (a `<bk-button slot="handle">`) can move while the group is `editing`, with the
 * logic of `bk-sortable`: drag the handle with the pointer, or focus it and press Space or Enter, then the arrow keys,
 * then Space or Enter again (Escape cancels). A click on the handle, or ContextMenu / Shift+F10, opens a menu with Move up,
 * Move down, Move to top and Move to bottom: the way without a drag. A drop fires the cancelable `reorder` on the group;
 * the app changes its data and renders again, as with `bk-sortable` (`uncontrolled` moves the node itself). Rows without a handle stay.
 *
 * ```html
 * <bk-item-group label="Favourites" editing @reorder=${(e) => move(rows, e.detail.from, e.detail.to)}>
 *   <bk-item>Inbox<bk-button slot="handle" variant="ghost" icon="drag-indicator" label="Move Inbox"></bk-button></bk-item>
 * </bk-item-group>
 * ```
 *
 * @slot - The `<bk-item>`s.
 * @csspart placeholder - The area that shows where a moved row lands, at the size of the row.
 * @csspart heading - The heading above the rows.
 * @csspart list - The list that holds the rows.
 * @cssprop --bk-item-group-divider - Hairline between rows with `divided` (default --bk-line). Only while no row has a
 *   tint at rest: selectable and unread rows are separated by the gap instead, so no line runs into a tint. Link rows
 *   tint only on hover: they keep the lines, their text lines up with the edge of the group, and the hover fills the
 *   row between the lines.
 * @cssprop --bk-item-group-gap - Space between rows without `divided`, so tinted rows do not touch (default --bk-space-1).
 * @cssprop --bk-item-selected-bg - Selected rows, see `<bk-item>`.
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @fires {CustomEvent<SortableReorderDetail>} reorder - Cancelable, bubbles. A row of an `editing` group was dropped at another place. `detail`: `{ item, from, to, fromList, toList }` as on `bk-sortable`. Cancel it to keep the order.
 * @fires {CustomEvent<ItemGroupSelectDetail>} select - `CustomEvent<{ values, item }>` when the user selects or unselects a row (`selection`), and in a `single` group also when the user activates the selected row (the values stay the same). Cancelable: cancel it to keep the selection.
 *
 * @tag bk-item-group
 * @keyboard ↓, ↑ - With `selection`: move to the next or previous row.
 * @keyboard Home, End - With `selection`: move to the first or last row.
 * @keyboard →, ← - With `selection`: move into the controls of the row and back to the row; the arrows follow the writing direction.
 * @keyboard Space, Enter - With `selection`: choose the focused row.
 */
export declare class BkItemGroup extends BkSortable {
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
        divided: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        heading: {};
        level: {
            type: NumberConstructor;
        };
        selection: {
            reflect: boolean;
        };
        editing: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        values: {
            attribute: boolean;
        };
    };
    /** Hairlines between the rows. */
    divided: boolean;
    /** Visible heading above the rows; it also names the list. */
    heading: string | undefined;
    /** Heading level of `heading` (default 4: a group inside a card or a section). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Rows the user selects: `single` (one) or `multiple` (any). Unset: a plain list. */
    selection: "single" | "multiple" | undefined;
    /** Edit mode: with `selection`, rows show a checkbox at the start; rows show their `handle` slot; links do not open. */
    editing: boolean;
    /** The `value`s of the selected rows (with `selection`). */
    values: string[];
    private internals;
    private returnFocus;
    /** The row with the Tab stop. */
    private active;
    private observer;
    protected get defaultHandle(): string;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The items of the group, in order. */
    get items(): BkItem[];
    /** Focuses the row with the Tab stop. */
    focus(options?: FocusOptions): void;
    /** A row moves while the group is `editing` and the row has a handle. */
    protected canDrag(item: HTMLElement): boolean;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Announces the mode and moves focus: into the list when it starts, back to where it was when it ends. */
    private onEditingChange;
    /** Tells each row its state and keeps one Tab stop: the focused row, else the first selected, else the first. */
    private syncRows;
    /** The controls in the `end` of a row, in order. */
    private controlsOf;
    private rowOf;
    /** Selects (`single`) or flips (`multiple`) the row: fires the cancelable `select`, then takes the values. */
    private pick;
    private onFocusIn;
    private onRowClick;
    private onKeydown;
    private moveTo;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-item-group": BkItemGroup;
    }
}
//# sourceMappingURL=bk-item-group.d.ts.map