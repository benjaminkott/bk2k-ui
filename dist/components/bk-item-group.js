import { css, html, nothing } from "lit";
import { dataChanged } from "../internal/same-data.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { adoptLightStyles } from "../internal/light-styles.js";
import { groupLabel } from "../internal/styles.js";
import { BkItem } from "./bk-item.js";
import { BkSortable } from "./bk-sortable.js";
import { mutationObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-item-group.js";
import "#bk/i18n/parts/de/components/bk-item-group.js";
const FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])";
const moveStyles = css`
  @layer bk.components {
    bk-item-group:not([data-sortable-at-start]) > [data-sortable-dragging]:first-child + * { margin-block-start: 0; border-block-start: none; }
    :is(bk-item-group:not([divided]), bk-item-group:state(surfaced))[data-sortable-at-start] > :first-child:not([data-sortable-dragging]) {
      margin-block-start: var(--bk-item-group-gap, var(--bk-space-1));
    }
  }
`;
const isControl = (el) => el instanceof HTMLElement && !el.hidden && (!!el.shadowRoot?.delegatesFocus || el.matches(FOCUSABLE)) && !el.matches(":disabled") && el.disabled !== true;
class BkItemGroup extends BkSortable {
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
    values: { attribute: false, hasChanged: dataChanged }
  };
  internals = this.attachInternals();
  returnFocus = null;
  /** The row that has the Tab stop. */
  active = null;
  observer = mutationObserver(() => this.syncRows());
  get defaultHandle() {
    return "[slot=handle]";
  }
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
  get items() {
    return [...this.children].filter((el) => el instanceof BkItem && !el.hidden);
  }
  /** Focuses the row that has the Tab stop. */
  focus(options) {
    if (!this.selection)
      return super.focus(options);
    this.syncRows();
    this.active?.focus(options);
  }
  /** A row moves while the group is `editing` and the row has a handle. */
  canDrag(item) {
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
  willUpdate(changed) {
    if (changed.has("label") || changed.has("heading") || changed.has("selection")) {
      this.internals.role = this.heading ? null : this.selection ? "grid" : "list";
      this.internals.ariaLabel = this.heading ? null : this.label || null;
      this.internals.ariaMultiSelectable = !this.heading && this.selection ? String(this.selection === "multiple") : null;
    }
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("selection") || changed.has("values") || changed.has("editing") || changed.has("hideCheck"))
      this.syncRows();
    if (changed.has("editing") && changed.get("editing") !== void 0)
      this.onEditingChange();
  }
  /** Announces the mode and moves the focus: into the list when the mode starts, back to the previous element when the mode ends. */
  onEditingChange() {
    announce(this.i18n.t(this.editing ? "editModeOn" : "editModeOff"));
    if (this.editing) {
      const from = document.activeElement;
      this.returnFocus = from instanceof HTMLElement && !this.contains(from) ? from : null;
      if (this.selection)
        this.focus();
      else
        this.items[0]?.focus();
    } else if (this.returnFocus?.isConnected) {
      this.returnFocus.focus();
      this.returnFocus = null;
    }
  }
  /** Sets the state of each row and keeps one Tab stop: the focused row, otherwise the first selected row, otherwise the first row. */
  syncRows() {
    const items = this.items;
    if (items.some((it) => it.unread))
      this.internals.states.add("unread");
    else
      this.internals.states.delete("unread");
    if (this.selection || items.some((it) => it.unread))
      this.internals.states.add("surfaced");
    else
      this.internals.states.delete("surfaced");
    for (const it of items)
      it.setEditing(this.editing);
    if (!this.selection) {
      for (const it of items)
        it.setSelectState(null);
      return;
    }
    const chosen = new Set(this.values);
    if (this.active && !items.includes(this.active))
      this.active = null;
    const entry = this.active ?? items.find((it) => chosen.has(it.itemValue)) ?? items[0] ?? null;
    this.active = entry;
    for (const it of items) {
      it.setSelectState({ selected: chosen.has(it.itemValue), hideCheck: this.hideCheck });
      const t = it === entry ? 0 : -1;
      if (it.getAttribute("tabindex") !== String(t))
        it.tabIndex = t;
      for (const c of this.controlsOf(it))
        if (c.tabIndex !== -1)
          c.tabIndex = -1;
    }
  }
  /** The controls in the `end` of a row, in order. */
  controlsOf(item) {
    const found = [];
    const walk = (parent) => {
      for (const el of parent.children) {
        if (isControl(el))
          found.push(el);
        else
          walk(el);
      }
    };
    for (const el of item.children)
      if (el.slot === "end")
        isControl(el) ? found.push(el) : walk(el);
    return found;
  }
  rowOf(e) {
    const items = this.items;
    return e.composedPath().find((n) => items.includes(n)) ?? null;
  }
  /** Selects (`single`) or toggles (`multiple`) the row. Fires the cancelable `select`, then uses the new values. */
  pick(item) {
    const v = item.itemValue;
    const next = this.selection === "multiple" ? this.values.includes(v) ? this.values.filter((x) => x !== v) : this.items.map((it) => it.itemValue).filter((x) => x === v || this.values.includes(x)) : [v];
    if (!emitDetail(this, "select", { values: next, item }, true))
      return;
    if (next.join("\0") !== this.values.join("\0"))
      this.values = next;
  }
  onFocusIn = (e) => {
    if (!this.selection)
      return;
    const item = this.rowOf(e);
    if (item && item !== this.active) {
      this.active = item;
      this.syncRows();
    }
  };
  onRowClick = (e) => {
    if (!this.selection && !this.editing)
      return;
    const item = this.rowOf(e);
    if (!item)
      return;
    if (e.composedPath().some((n) => n instanceof Element && n.slot === "handle"))
      return;
    if (this.editing && e.composedPath().some((n) => n instanceof HTMLAnchorElement && n.classList.contains("link")))
      e.preventDefault();
    if (!this.selection)
      return;
    const path = e.composedPath();
    if (path.some((n) => n instanceof Element && (n.classList.contains("end") || n.parentElement === item && n.slot === "end")))
      return;
    this.pick(item);
    this.moveTo(item);
    item.focus();
  };
  onKeydown = (e) => {
    if (!this.selection || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented)
      return;
    if (e.composedPath().some((n) => n instanceof Element && n.slot === "handle"))
      return;
    const item = this.rowOf(e);
    if (!item)
      return;
    const items = this.items;
    const onRow = e.composedPath()[0] === item || e.target === item;
    const controls = this.controlsOf(item);
    const at = onRow ? -1 : controls.findIndex((c) => e.composedPath().includes(c));
    const rtl = this.matches(":dir(rtl)");
    const key = e.key === "ArrowRight" ? rtl ? "Left" : "Right" : e.key === "ArrowLeft" ? rtl ? "Right" : "Left" : e.key;
    const go = (el) => {
      if (!el)
        return;
      e.preventDefault();
      el.focus();
    };
    switch (key) {
      case "ArrowDown":
      case "ArrowUp": {
        const next = items[items.indexOf(item) + (key === "ArrowDown" ? 1 : -1)];
        if (next)
          this.moveTo(next);
        go(next);
        return;
      }
      case "Home":
      case "End":
        if (!onRow)
          return;
        this.moveTo(key === "Home" ? items[0] : items[items.length - 1]);
        go(this.active ?? void 0);
        return;
      case "Right":
        go(controls[at + 1]);
        return;
      case "Left":
        if (at > 0)
          go(controls[at - 1]);
        else if (at === 0)
          go(item);
        return;
      case " ":
      case "Enter":
        if (!onRow)
          return;
        e.preventDefault();
        this.pick(item);
        return;
    }
  };
  moveTo(item) {
    this.active = item;
    this.syncRows();
  }
  render() {
    const slot = html`<slot @slotchange=${() => this.syncItems()}></slot>`;
    if (!this.heading)
      return html`${slot}${this.renderPlaceholder()}${this.renderSortable()}`;
    return html`<div class="group-label" part="heading" id="heading" role="heading" aria-level=${this.level}>${this.heading}</div>
      <div part="list" role=${this.selection ? "grid" : "list"} aria-label=${this.label || nothing} aria-labelledby=${this.label ? nothing : "heading"}
        aria-multiselectable=${this.selection ? String(this.selection === "multiple") : nothing}>${slot}${this.renderPlaceholder()}</div>${this.renderSortable()}`;
  }
}
define("bk-item-group", BkItemGroup);
export {
  BkItemGroup
};
//# sourceMappingURL=bk-item-group.js.map
