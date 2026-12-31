import { css, html, nothing, type PropertyValues } from "lit";
import { dataChanged } from "../internal/same-data.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { groupLabel } from "../internal/styles.js";
import { BkItem } from "./bk-item.js";
import { BkSortable } from "./bk-sortable.js";
import { mutationObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-item-group.js";
import "#bk/i18n/parts/de/components/bk-item-group.js";
import "#bk/i18n/parts/load/components/bk-item-group.js";
// end of texts

export type { SortableReorderDetail } from "./bk-sortable.js";

export interface ItemGroupSelectDetail {
  /** The values of the selected rows after the change, in row order. */
  values: string[];
  /** The row the user selected or unselected. */
  item: BkItem;
}

/** A separate control in the `end` slot of a row: a native focusable element or a component that delegates focus. */
const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])";
/*
 * During a move the lifted row is out of the flow, so the first row in the DOM is not always the first one on
 * screen. The shadow styles see only \`:first-child\` (\`::slotted\` takes no combinator): these light rules fix the
 * gap above the row that is first on screen. \`data-sortable-at-start\` marks a placeholder at the first place.
 */
const moveStyles = css`
  @layer bk.components {
    bk-item-group:not([data-sortable-at-start]) > [data-sortable-dragging]:first-child + * { margin-block-start: 0; border-block-start: none; }
    :is(bk-item-group:not([divided]), bk-item-group:state(surfaced))[data-sortable-at-start] > :first-child:not([data-sortable-dragging]) {
      margin-block-start: var(--bk-item-group-gap, var(--bk-space-1));
    }
  }
`;

const isControl = (el: Element): el is HTMLElement =>
  el instanceof HTMLElement && !el.hidden && (!!el.shadowRoot?.delegatesFocus || el.matches(FOCUSABLE))
  && !el.matches(":disabled") && (el as HTMLElement & { disabled?: boolean }).disabled !== true;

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
export class BkItemGroup extends BkSortable {
  static properties = {
    ...BkSortable.properties,
    divided: { type: Boolean, reflect: true },
    surface: { type: Boolean, reflect: true, useDefault: true },
    label: {},
    heading: {},
    level: { type: Number },
    selection: { reflect: true },
    hideCheck: { type: Boolean, attribute: "hide-check", reflect: true },
    editing: { type: Boolean, reflect: true },
    values: { attribute: false, hasChanged: dataChanged },
  };

  /** Hairlines between the rows. */
  declare divided: boolean;
  /** The group has a surface of its own: background, border, radius and an inset for the rows. */
  declare surface: boolean;
  /** Visible heading above the rows. It also names the list. */
  declare heading: string | undefined;
  /** Heading level of `heading` (default 4: a group inside a card or a section). */
  declare level: 1 | 2 | 3 | 4 | 5 | 6;
  /** Rows the user selects: `single` (one) or `multiple` (any). Unset: a plain list. */
  declare selection: "single" | "multiple" | undefined;
  /** With `selection`: the rows have no check and no room for it at their end. The tint shows the selected row. For a narrow navigation list. */
  declare hideCheck: boolean;
  /** Edit mode: with `selection`, rows show a checkbox at the start; rows show their `handle` slot; links do not open. */
  declare editing: boolean;
  /** The `value`s of the selected rows (with `selection`). */
  declare values: string[];

  private internals = this.attachInternals();
  private returnFocus: HTMLElement | null = null;
  /** The row that has the Tab stop. */
  private active: BkItem | null = null;
  private observer = mutationObserver(() => this.syncRows());

  protected override get defaultHandle(): string { return "[slot=handle]"; }

  constructor() {
    super();
    this.divided = false;
    this.surface = false;
    this.hideCheck = false;
    this.editing = false;
    this.level = 4;
    this.values = [];
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("click", this.onRowClick);
    this.addEventListener("focusin", this.onFocusIn);
  }

  connectedCallback() {
    super.connectedCallback();
    adoptLightStyles(this, moveStyles);
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["unread"] });
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }

  /** The items of the group, in order. */
  get items(): BkItem[] {
    return [...this.children].filter((el): el is BkItem => el instanceof BkItem && !el.hidden);
  }

  /** Focuses the row that has the Tab stop. */
  focus(options?: FocusOptions) {
    if (!this.selection) return super.focus(options);
    this.syncRows();
    this.active?.focus(options);
  }

  /** A row moves while the group is `editing` and the row has a handle. */
  protected canDrag(item: HTMLElement) {
    return this.editing && !!this.handleOf(item) && super.canDrag(item);
  }

  static styles = [...BkSortable.styles, groupLabel, css`
    /* A flex column: the placeholder of a move stands between the rows by its \`order\`. The rows set their own space
       (a divider or --bk-item-group-gap), so the column has no gap of the sortable base. */
    :host, [part="list"] { display: flex; flex-direction: column; gap: 0; }
    /* Only a group with a surface gives its rows an inset. A group inside it does not pass it on. */
    :host { --_bk-item-inset: initial; }
    /*
     * surface: the group draws its own surface. The text of every row starts --bk-space-3 from the border. Rows with a
     * tint (rounded) keep the padding of the group from the border, the gap between the rows. Between divider lines the
     * rows fill the width, as the rows of a bk-table with a surface: the group has no inline padding and clips the
     * square hover of the first and the last row at its corners.
     */
    :host([surface]) {
      --_bk-item-group-pad: var(--bk-item-group-gap, var(--bk-space-1));
      --_bk-item-inset: max(0px, calc(var(--bk-space-3) - var(--bk-item-group-padding-inline, var(--_bk-item-group-pad))));
      background: var(--bk-item-group-bg, var(--bk-layer-raised-bg));
      --bk-ground: var(--bk-item-group-bg, var(--bk-layer-raised-bg)); --bk-ground-tint: transparent;
      border: var(--bk-border-width) solid var(--bk-item-group-border, var(--bk-layer-raised-border));
      border-radius: var(--bk-item-group-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      box-shadow: var(--bk-item-group-shadow, var(--bk-layer-raised-shadow));
      padding: var(--bk-item-group-padding-block, var(--_bk-item-group-pad)) var(--bk-item-group-padding-inline, var(--_bk-item-group-pad));
      overflow: clip;
    }
    :host([surface][divided]:not(:state(surfaced))) { --_bk-item-group-pad: 0px; }
    :host([surface]) .group-label { --_bk-group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, var(--_bk-item-inset)) var(--bk-space-1); }
    /* The heading lines up with the items' text: no inset of its own, unless the items have one. */
    .group-label { --_bk-group-label-padding: var(--bk-space-2) var(--bk-item-pad-inline, 0px) var(--bk-space-1); }
    /* Lines separate rows that have no surface of their own. Rows with a surface (links and selectable rows, which
       tint on hover; unread rows) are separated by a small gap instead: a line would run into their tint. So
       \`divided\` draws lines only while no row has a surface. */
    :host([divided]:not(:state(surfaced))) ::slotted(:not(:first-child)) { border-block-start: var(--bk-border-width) solid var(--bk-item-group-divider, var(--bk-line)); }
    /* Link rows tint only on hover. Between lines they have no inline padding (their ends line up with the edge of the
       group, like plain rows) and square corners: the hover fills the row between the lines. */
    :host([divided]:not(:state(surfaced))) ::slotted([href]) { --_bk-item-link-pad: 0px; --_bk-item-link-radius: 0px; }
    :host(:not([divided])) ::slotted(:not(:first-child)), :host(:state(surfaced)) ::slotted(:not(:first-child)) { margin-block-start: var(--bk-item-group-gap, var(--bk-space-1)); }
    :host(:not([divided])) .placeholder:not([data-first]), :host(:state(surfaced)) .placeholder:not([data-first]) { margin-block-start: var(--bk-item-group-gap, var(--bk-space-1)); }
    /* With an unread row in the group, every row keeps room for the dot, so all titles start on one line. */
    :host(:state(unread)) { --_bk-item-dot-reserve: calc(var(--bk-item-unread-dot-size, var(--bk-space-2)) + var(--bk-item-gap, var(--bk-space-3))); }
  `];

  protected willUpdate(changed: PropertyValues) {
    // Without a heading the element itself is the list (or grid). With one, the heading stands before an inner list (a
    // list holds list items only).
    if (changed.has("label") || changed.has("heading") || changed.has("selection")) {
      this.internals.role = this.heading ? null : this.selection ? "grid" : "list";
      this.internals.ariaLabel = this.heading ? null : this.label || null;
      this.internals.ariaMultiSelectable = !this.heading && this.selection ? String(this.selection === "multiple") : null;
    }
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (changed.has("selection") || changed.has("values") || changed.has("editing") || changed.has("hideCheck")) this.syncRows();
    if (changed.has("editing") && changed.get("editing") !== undefined) this.onEditingChange();
  }

  /** Announces the mode and moves the focus: into the list when the mode starts, back to the previous element when the mode ends. */
  private onEditingChange() {
    announce(this.i18n.t(this.editing ? "editModeOn" : "editModeOff"));
    if (this.editing) {
      const from = document.activeElement;
      this.returnFocus = from instanceof HTMLElement && !this.contains(from) ? from : null;
      if (this.selection) this.focus();
      else this.items[0]?.focus();
    } else if (this.returnFocus?.isConnected) {
      this.returnFocus.focus();
      this.returnFocus = null;
    }
  }

  /** Sets the state of each row and keeps one Tab stop: the focused row, otherwise the first selected row, otherwise the first row. */
  private syncRows() {
    const items = this.items;
    // An unread row reserves the dot column for all rows (see :state(unread) in the styles).
    if (items.some((it) => it.unread)) this.internals.states.add("unread");
    else this.internals.states.delete("unread");
    // Rows with a tint at rest (selectable rows, unread rows) take a gap, not a divider line. Link rows tint only on hover.
    if (this.selection || items.some((it) => it.unread)) this.internals.states.add("surfaced");
    else this.internals.states.delete("surfaced");
    for (const it of items) it.setEditing(this.editing);
    if (!this.selection) {
      for (const it of items) it.setSelectState(null);
      return;
    }
    const chosen = new Set(this.values);
    if (this.active && !items.includes(this.active)) this.active = null;
    const entry = this.active ?? items.find((it) => chosen.has(it.itemValue)) ?? items[0] ?? null;
    this.active = entry;
    for (const it of items) {
      it.setSelectState({ selected: chosen.has(it.itemValue), hideCheck: this.hideCheck });
      const t = it === entry ? 0 : -1;
      // The attribute, not the property: a custom element without the attribute reports -1 but takes no focus.
      if (it.getAttribute("tabindex") !== String(t)) it.tabIndex = t;
      // The user reaches the controls of a row with →, not with Tab.
      for (const c of this.controlsOf(it)) if (c.tabIndex !== -1) c.tabIndex = -1;
    }
  }

  /** The controls in the `end` of a row, in order. */
  private controlsOf(item: BkItem): HTMLElement[] {
    const found: HTMLElement[] = [];
    const walk = (parent: Element) => {
      for (const el of parent.children) {
        if (isControl(el)) found.push(el);
        else walk(el);
      }
    };
    for (const el of item.children) if (el.slot === "end") isControl(el) ? found.push(el) : walk(el);
    return found;
  }

  private rowOf(e: Event): BkItem | null {
    const items = this.items;
    return (e.composedPath().find((n) => items.includes(n as BkItem)) as BkItem | undefined) ?? null;
  }

  /** Selects (`single`) or toggles (`multiple`) the row. Fires the cancelable `select`, then uses the new values. */
  private pick(item: BkItem) {
    const v = item.itemValue;
    const next = this.selection === "multiple"
      ? (this.values.includes(v) ? this.values.filter((x) => x !== v) : this.items.map((it) => it.itemValue).filter((x) => x === v || this.values.includes(x)))
      : [v];
    // A selected row of a `single` group fires again: the app opens its detail again (a stacked split after Back).
    if (!emitDetail<ItemGroupSelectDetail>(this, "select", { values: next, item }, true)) return;
    if (next.join("\u0000") !== this.values.join("\u0000")) this.values = next;
  }

  private onFocusIn = (e: FocusEvent) => {
    if (!this.selection) return;
    const item = this.rowOf(e);
    if (item && item !== this.active) {
      this.active = item;
      this.syncRows();
    }
  };

  private onRowClick = (e: MouseEvent) => {
    if (!this.selection && !this.editing) return;
    const item = this.rowOf(e);
    if (!item) return;
    // A click on a handle opens the move menu: it does not select.
    if (e.composedPath().some((n) => n instanceof Element && n.slot === "handle")) return;
    // In edit mode a row is not a link.
    if (this.editing && e.composedPath().some((n) => n instanceof HTMLAnchorElement && n.classList.contains("link"))) e.preventDefault();
    if (!this.selection) return;
    // A control in the end of the row has its own action.
    const path = e.composedPath();
    if (path.some((n) => n instanceof Element && (n.classList.contains("end") || (n.parentElement === item && n.slot === "end")))) return;
    this.pick(item);
    // The clicked row becomes the Tab stop of the grid.
    this.moveTo(item);
    item.focus();
  };

  private onKeydown = (e: KeyboardEvent) => {
    if (!this.selection || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    // The handle and a move in progress belong to the sortable logic.
    if (e.composedPath().some((n) => n instanceof Element && n.slot === "handle")) return;
    const item = this.rowOf(e);
    if (!item) return;
    const items = this.items;
    const onRow = e.composedPath()[0] === item || e.target === item;
    const controls = this.controlsOf(item);
    const at = onRow ? -1 : controls.findIndex((c) => e.composedPath().includes(c));
    const rtl = this.matches(":dir(rtl)");
    const key = e.key === "ArrowRight" ? (rtl ? "Left" : "Right") : e.key === "ArrowLeft" ? (rtl ? "Right" : "Left") : e.key;
    const go = (el: HTMLElement | undefined) => {
      if (!el) return;
      e.preventDefault();
      el.focus();
    };
    switch (key) {
      case "ArrowDown":
      case "ArrowUp": {
        const next = items[items.indexOf(item) + (key === "ArrowDown" ? 1 : -1)];
        if (next) this.moveTo(next);
        go(next);
        return;
      }
      case "Home":
      case "End":
        if (!onRow) return;
        this.moveTo(key === "Home" ? items[0] : items[items.length - 1]);
        go(this.active ?? undefined);
        return;
      case "Right":
        go(controls[at + 1]);
        return;
      case "Left":
        if (at > 0) go(controls[at - 1]);
        else if (at === 0) go(item);
        return;
      case " ":
      case "Enter":
        if (!onRow) return;
        e.preventDefault();
        this.pick(item);
        return;
    }
  };

  private moveTo(item: BkItem) {
    this.active = item;
    this.syncRows();
  }

  render() {
    const slot = html`<slot @slotchange=${() => this.syncItems()}></slot>`;
    if (!this.heading) return html`${slot}${this.renderPlaceholder()}${this.renderSortable()}`;
    return html`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role=${this.selection ? "grid" : "list"} aria-label=${this.label || nothing} aria-labelledby=${this.label ? nothing : "heading"}
        aria-multiselectable=${this.selection ? String(this.selection === "multiple") : nothing}>${slot}${this.renderPlaceholder()}</div>${this.renderSortable()}`;
  }
}

define("bk-item-group", BkItemGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-item-group": BkItemGroup; }
}
