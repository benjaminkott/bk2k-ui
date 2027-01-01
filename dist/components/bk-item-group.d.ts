import { type PropertyValues } from "lit";
import { BkItem } from "./bk-item.js";
import { BkSortable } from "./bk-sortable.js";
import "#bk/i18n/parts/en/components/bk-item-group.js";
import "#bk/i18n/parts/de/components/bk-item-group.js";
export type { SortableReorderDetail } from "./bk-sortable.js";
export interface ItemGroupSelectDetail {
    /** The values of the selected rows after the change, in row order. */
    values: string[];
    /** The row the user selected or unselected. */
    item: BkItem;
}
/**
 * A list of `<bk-item>`s: list semantics (`list` / `listitem`) and, with `divided`,
 * hairlines between the rows.
 *
 * `surface` gives the group a surface of its own: background, border, radius and the shadow of the raised layer. Use it
 * for a bordered list of rows. Do not put the group in a `<bk-surface>` or a `<bk-card>` only to get a frame. The text of
 * each row starts `--bk-space-3` from the border. With `divided`, the rows fill the width between the lines, and the hover
 * fills the row up to the border. Without `divided` (or with rows that have a tint at rest), the rows keep a gap of
 * `--bk-item-group-gap` to the border and to each other. In an overlay the surface is one step above the overlay.
 *
 * ```html
 * <bk-item-group label="Sessions" surface divided>
 *   <bk-item href="/sessions/1" description="Started today">Laptop</bk-item>
 *   <bk-item href="/sessions/2" description="Started yesterday">Phone</bk-item>
 * </bk-item-group>
 * ```
 *
 * Without `surface` the group has no surface. In a `<bk-card>` with other content, use the group without `surface`.
 *
 * ```html
 * <bk-item-group label="Notifications" divided>
 *   <bk-item icon="mail" description="Weekly">Email digest</bk-item>
 *   <bk-item icon="notifications" description="Mentions only">Push</bk-item>
 * </bk-item-group>
 * ```
 *
 * `heading` shows a small heading above the rows, in the look of every group heading (the
 * global --bk-group-label-* knobs), and names the list. Use it where one panel has several
 * groups (servers by where they are configured, settings by topic).
 *
 * ```html
 * <bk-item-group heading="This project">…</bk-item-group>
 * ```
 *
 * `selection="single"` or `"multiple"` makes it a list to select rows from (WAI-ARIA APG grid:
 * `role="grid"`, each item a `row` with `aria-selected`). The rows are one Tab stop. ↑/↓ move
 * between rows. Home/End move to the first and last row. Space or Enter (or a click) selects the row. With
 * `multiple` they add or remove the row. → moves into the controls in the `end` slot of a row. ← and
 * → move between the controls. ← on the first control moves back to the row. Every change fires a cancelable
 * `select` with the new `values` (the `value` of each selected item). Unless the app cancels the event, the group
 * uses the new values. In a `single` group the selected row fires `select` again when the user activates it.
 * The selection stays. The app can show the detail of the row again, for example in a stacked
 * `<bk-split>` after Back.
 *
 * ```html
 * <bk-item-group label="Files" selection="multiple" .values=${["a"]}>
 *   <bk-item value="a" icon="description">Report.pdf<bk-button slot="end" icon="more-vert" label="More"></bk-button></bk-item>
 * </bk-item-group>
 * ```
 *
 * Each row keeps room for the check of the selected row at its end. `hide-check` removes the check and its room. Use it in a
 * narrow list that shows a detail beside it: the tint and the colour of the title show the selected row. Assistive
 * technology gets the same state (`aria-selected`).
 *
 * ```html
 * <bk-item-group label="Records" selection="single" hide-check>…</bk-item-group>
 * ```
 *
 * `editing` is an edit mode for lists that the user manages (favourites, saved items). With `selection="multiple"` each
 * row shows a checkbox at the start, so the user selects rows for a bulk action. The `handle` slot of the row
 * shows at the end. Links in rows do not open while the mode is on.
 * The group announces the mode change. When the mode starts, the focus moves to the first row. When the mode ends, the focus returns to the
 * element that had it when the mode started (the "Edit" button). The app manages the button and the bulk bar.
 *
 * ```html
 * <bk-item-group label="Favourites" selection="multiple" editing>…</bk-item-group>
 * ```
 *
 * **Reordering.** A row with a `handle` (a `<bk-button slot="handle">`) can move while the group is `editing`, with the
 * logic of `bk-sortable`. Drag the handle with the pointer, or focus it and press Space or Enter, then the arrow keys,
 * then Space or Enter again (Escape cancels). A click on the handle, or ContextMenu / Shift+F10, opens a menu with Move up,
 * Move down, Move to top and Move to bottom. This is the way without a drag. A drop fires the cancelable `reorder` on the group.
 * The app changes its data and renders again, as with `bk-sortable` (`uncontrolled` moves the node itself). Rows without a handle do not move.
 *
 * ```html
 * <bk-item-group label="Favourites" editing @reorder=${(e) => move(rows, e.detail.from, e.detail.to)}>
 *   <bk-item>Inbox<bk-button slot="handle" variant="ghost" icon="drag-indicator" label="Move Inbox"></bk-button></bk-item>
 * </bk-item-group>
 * ```
 *
 * @slot - The `<bk-item>`s.
 * @csspart placeholder - The area that shows the new position of a moved row, at the size of the row.
 * @csspart heading - The heading above the rows.
 * @csspart list - The list that contains the rows.
 * @cssprop --bk-item-group-divider - Hairline between rows with `divided` (default --bk-line). It applies only while no row has a
 *   tint at rest. A gap separates selectable and unread rows instead, so no line meets a tint. Link rows
 *   have a tint only on hover. They keep the lines, their text aligns with the edge of the group, and the hover fills the
 *   row between the lines.
 * @cssprop --bk-item-group-gap - Space between rows without `divided`, so tinted rows do not touch (default --bk-space-1).
 *   With `surface`, it is also the space between the rows and the border.
 * @cssprop --bk-item-group-bg - With `surface`: background (default --bk-layer-raised-bg).
 * @cssprop --bk-item-group-border - With `surface`: border colour (default --bk-layer-raised-border).
 * @cssprop --bk-item-group-radius - With `surface`: corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-item-group-shadow - With `surface`: shadow (default --bk-layer-raised-shadow).
 * @cssprop --bk-item-group-padding-block - With `surface`: space above the first row and below the last row (default --bk-item-group-gap; 0 between divider lines).
 * @cssprop --bk-item-group-padding-inline - With `surface`: space between the tint of a row and the border (default --bk-item-group-gap;
 *   0 between divider lines). The text of the rows stays --bk-space-3 from the border.
 * @cssprop --bk-item-selected-bg - Selected rows, see `<bk-item>`.
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @fires {CustomEvent<SortableReorderDetail>} reorder - The event is cancelable and bubbles. The user dropped a row of an `editing` group at another position. `detail`: `{ item, from, to, fromList, toList }` as on `bk-sortable`. Cancel the event to keep the order.
 * @fires {CustomEvent<ItemGroupSelectDetail>} select - The element fires `CustomEvent<{ values, item }>` when the user selects or unselects a row (`selection`). In a `single` group it also fires when the user activates the selected row (the values stay the same). The event is cancelable: cancel it to keep the selection.
 *
 * @tag bk-item-group
 * @keyboard ↓, ↑ - With `selection`: move to the next or previous row.
 * @keyboard Home, End - With `selection`: move to the first or last row.
 * @keyboard →, ← - With `selection`: Move into the controls of the row and back to the row. The arrows follow the writing direction.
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
        swap: {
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
        surface: {
            type: BooleanConstructor;
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
        heading: {};
        level: {
            type: NumberConstructor;
        };
        selection: {
            reflect: boolean;
        };
        hideCheck: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        editing: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        values: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
    };
    /** Hairlines between the rows. */
    divided: boolean;
    /** The group has a surface of its own: background, border, radius and an inset for the rows. */
    surface: boolean;
    /** Visible heading above the rows. It also names the list. */
    heading: string | undefined;
    /** Heading level of `heading` (default 4: a group inside a card or a section). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    /** Rows the user selects: `single` (one) or `multiple` (any). Unset: a plain list. */
    selection: "single" | "multiple" | undefined;
    /** With `selection`: the rows have no check and no room for it at their end. The tint shows the selected row. For a narrow navigation list. */
    hideCheck: boolean;
    /** Edit mode: with `selection`, rows show a checkbox at the start; rows show their `handle` slot; links do not open. */
    editing: boolean;
    /** The `value`s of the selected rows (with `selection`). */
    values: string[];
    private internals;
    private returnFocus;
    /** The row that has the Tab stop. */
    private active;
    private observer;
    protected get defaultHandle(): string;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The items of the group, in order. */
    get items(): BkItem[];
    /** Focuses the row that has the Tab stop. */
    focus(options?: FocusOptions): void;
    /** A row moves while the group is `editing` and the row has a handle. */
    protected canDrag(item: HTMLElement): boolean;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Announces the mode and moves the focus: into the list when the mode starts, back to the previous element when the mode ends. */
    private onEditingChange;
    /** Sets the state of each row and keeps one Tab stop: the focused row, otherwise the first selected row, otherwise the first row. */
    private syncRows;
    /** The controls in the `end` of a row, in order. */
    private controlsOf;
    private rowOf;
    /** Selects (`single`) or toggles (`multiple`) the row. Fires the cancelable `select`, then uses the new values. */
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