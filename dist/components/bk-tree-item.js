import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { emitDetail, emitToggle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { checkboxSize } from "../internal/toggle-control.js";
import { shortcutHint } from "../shortcuts.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
import "#bk/i18n/parts/en/components/bk-tree-item.js";
import "#bk/i18n/parts/de/components/bk-tree-item.js";
import "#bk/i18n/parts/load/components/bk-tree-item.js";
class BkTreeItem extends LitElement {
  static properties = {
    label: {},
    icon: {},
    expanded: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    hasChildren: { type: Boolean, reflect: true, attribute: "has-children" },
    loading: { type: Boolean, reflect: true },
    value: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    fixed: { type: Boolean, reflect: true },
    leaf: { type: Boolean, reflect: true },
    renaming: { state: true },
    dropPosition: { state: true },
    dragging: { state: true },
    instructions: { state: true },
    branch: { state: true },
    depth: { state: true },
    checkable: { state: true },
    mixed: { state: true }
  };
  i18n = new LocalizeController(this);
  links = new LinkController(this);
  /** The role and the ARIA state: the host has only the attributes of the app (and `tabindex` for the roving focus). */
  internals = this.attachInternals();
  constructor() {
    super();
    this.internals.role = "treeitem";
    this.label = "";
    this.expanded = false;
    this.selected = false;
    this.current = false;
    this.disabled = false;
    this.hasChildren = false;
    this.loading = false;
    this.checkable = false;
    this.mixed = false;
    this.fixed = false;
    this.leaf = false;
    this.renaming = false;
    this.dropPosition = "";
    this.dragging = false;
    this.instructions = "";
    this.branch = false;
    this.depth = 0;
  }
  /** True when the item has child items, or `has-children` (they come later). */
  get isBranch() {
    return this.branch || this.hasChildren;
  }
  /** The parent item, if any. */
  get parentItem() {
    return this.parentElement?.closest("bk-tree-item, bk-tree")?.localName === "bk-tree-item" ? this.parentElement.closest("bk-tree-item") : null;
  }
  /** The key `<bk-tree persist-key>` stores the node by: `value`, `id`, `href`, else the path of labels. */
  get persistId() {
    if (this.value)
      return this.value;
    if (this.id)
      return `#${this.id}`;
    if (this.href)
      return this.href;
    const path = [];
    for (let p = this; p; p = p.parentItem)
      path.unshift(p.label);
    return path.join("/");
  }
  /** The direct child items. */
  get childItems() {
    return [...this.children].filter((el) => el instanceof BkTreeItem);
  }
  get tree() {
    return this.closest("bk-tree");
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute("tabindex"))
      this.tabIndex = -1;
    let depth = 0;
    for (let p = this.parentItem; p; p = p.parentItem)
      depth++;
    this.depth = depth;
    this.branch = this.childItems.length > 0;
  }
  /** Sets the place among the siblings (`aria-posinset`, `aria-setsize`). Called by `<bk-tree>`. */
  setPlace(pos, size) {
    this.internals.ariaPosInSet = String(pos);
    this.internals.ariaSetSize = String(size);
  }
  /** Opens or closes the item (default: toggles it) as the user would: fires `toggle`. */
  toggle(open = !this.expanded) {
    if (!this.isBranch || this.disabled || open === this.expanded)
      return;
    const active = this.getRootNode().activeElement;
    if (!open && this !== active && this.contains(active))
      this.focus();
    this.expanded = open;
    emitToggle(this, open);
  }
  /** Opens the text field to rename the item, as F2 does. Call it from a menu action of the app. */
  rename() {
    if (this.disabled || this.renaming)
      return;
    this.renaming = true;
  }
  /** The box of the row, without the children. `<bk-tree>` reads it while the user drags. */
  rowBox() {
    return (this.renderRoot.querySelector(".row") ?? this).getBoundingClientRect();
  }
  get renameInput() {
    return this.renderRoot?.querySelector("input.rename") ?? null;
  }
  /**
   * Closes the text field. With `save`, a changed and not empty name fires the cancelable `rename` on the tree, and
   * unless the app cancels it, the item takes the name. With `refocus` the focus returns to the item.
   */
  endRename(save, refocus) {
    if (!this.renaming)
      return;
    const value = (this.renameInput?.value ?? "").trim();
    const oldValue = this.label;
    this.renaming = false;
    if (refocus)
      this.focus();
    if (!save || !value || value === oldValue)
      return;
    if (emitDetail(this.tree ?? this, "rename", { item: this, value, oldValue }, true))
      this.label = value;
  }
  onRenameKey = (e) => {
    if (e.isComposing)
      return;
    if (e.key === "Enter") {
      e.preventDefault();
      e.stopPropagation();
      this.endRename(true, true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      this.endRename(false, true);
    }
  };
  /** The focus leaves the field (Tab, a click outside): save. */
  onRenameBlur = () => this.endRename(true, false);
  static styles = [base, css`
    :host {
      display: block; position: relative; outline: none; font-family: var(--bk-tree-item-font-family, var(--bk-font));
      --_bk-tree-item-pad: var(--bk-row-pad);
      --_bk-tree-item-h: var(--bk-tree-item-height, max(var(--bk-space-6), calc(var(--bk-icon-sm) + 2 * var(--_bk-tree-item-pad))));
      --_bk-tree-item-chevron: var(--bk-tree-item-chevron-size, var(--bk-icon-sm));
    }
    .row {
      position: relative; display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5));
      min-block-size: var(--_bk-tree-item-h); margin-block-end: var(--bk-row-spacing);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_bk-tree-item-depth) * var(--bk-tree-indent, var(--bk-space-4))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      border-radius: var(--bk-tree-item-radius, var(--bk-row-radius));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular));
      line-height: var(--bk-line-height-tight); color: var(--_bk-tree-item-drag-fg, var(--bk-tree-item-fg, var(--bk-text-muted)));
      text-decoration: none; cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    @media (hover: hover) {
      :host(:not([disabled])) .row:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host(:not([disabled])) .row:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    :host([selected]) .row, :host([current]) .row {
      background: var(--bk-tree-item-selected-bg, var(--bk-current-bg));
      color: var(--bk-tree-item-selected-fg, var(--bk-current-fg));
      font-weight: var(--bk-tree-item-selected-font-weight, var(--bk-weight-medium));
    }
    /*
     * The dragged item and its children stay in place, dimmed: fainter text that keeps 4.5:1, and a dashed frame on
     * the row of the dragged item. No opacity: it takes the text below the contrast minimum. The private variable
     * inherits into the child items. The focus ring below wins over the frame.
     */
    :host(:state(dragging)) { --_bk-tree-item-drag-fg: var(--bk-tree-item-dragging-fg, var(--bk-text-faint)); }
    :host(:state(dragging)) .row {
      outline: var(--bk-border-width) dashed var(--bk-tree-item-dragging-border, var(--bk-line-strong));
      outline-offset: calc(-1 * var(--bk-border-width));
    }
    /* The tree lives in scrolling panels: the ring goes inside the row. */
    :host(:focus-visible) .row { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    :host([disabled]) .row { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    .chevron { flex: none; display: inline-grid; place-items: center; inline-size: var(--_bk-tree-item-chevron); block-size: var(--_bk-tree-item-chevron); color: var(--bk-tree-item-chevron-color, var(--bk-text-faint)); }
    .chevron bk-icon { --bk-icon-size: var(--_bk-tree-item-chevron); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host(:dir(rtl)) .chevron bk-icon { scale: -1 1; }
    :host([expanded]) .chevron bk-icon { rotate: 90deg; }
    :host([expanded]:dir(rtl)) .chevron bk-icon { rotate: -90deg; }
    .check {
      --_bk-tree-box: var(--bk-tree-item-checkbox-size, ${checkboxSize.sm});
      flex: none; display: grid; place-items: center; inline-size: var(--_bk-tree-box); block-size: var(--_bk-tree-box);
      border-radius: var(--bk-checkbox-radius, var(--bk-radius-xs));
      background: var(--bk-checkbox-bg, var(--bk-surface)); border: var(--bk-border-width) solid var(--bk-checkbox-border, var(--bk-line-strong));
      color: var(--bk-checkbox-checked-fg, var(--bk-on-accent));
      transition: background-color var(--bk-duration-fast), border-color var(--bk-duration-fast);
    }
    .check bk-icon { --bk-icon-size: calc(var(--_bk-tree-box) - 2 * var(--bk-border-width)); }
    @media (hover: hover) { :host(:not([disabled]):not([selected])) .row:hover .check { border-color: var(--bk-checkbox-border-hover, var(--bk-line-hover)); } }
    :host([selected]) .check, .check.mixed {
      background: var(--bk-checkbox-checked-bg, var(--bk-accent-solid)); border-color: var(--bk-checkbox-checked-bg, var(--bk-accent-solid));
    }
    .loading {
      display: flex; align-items: center; gap: var(--bk-tree-item-gap, var(--bk-space-1-5)); min-block-size: var(--_bk-tree-item-h);
      padding-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + (var(--_bk-tree-item-depth) + 1) * var(--bk-tree-indent, var(--bk-space-4)) + var(--_bk-tree-item-chevron) + var(--bk-tree-item-gap, var(--bk-space-1-5))) var(--bk-tree-item-padding, var(--bk-row-pad-inline));
      font-size: var(--bk-tree-item-font-size, var(--bk-text-sm)); color: var(--bk-tree-item-loading-color, var(--bk-text-muted));
    }
    .loading bk-spinner { --bk-spinner-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    slot[name="start"]::slotted(*), .icon { flex: none; }
    .icon, slot[name="start"]::slotted(bk-icon) { --bk-icon-size: var(--bk-tree-item-icon-size, var(--bk-icon-sm)); color: var(--bk-tree-item-icon-color, currentColor); }
    .label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    slot[name="end"]::slotted(*) {
      flex: none; color: var(--bk-tree-item-end-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular);
      font-variant-numeric: tabular-nums;
    }
    /* With check boxes the box shows the selection: the row stays at rest. */
    :host([selected]:not([current])) .row.checkable { background: none; color: var(--_bk-tree-item-drag-fg, var(--bk-tree-item-fg, var(--bk-text-muted))); font-weight: var(--bk-tree-item-font-weight, var(--bk-weight-regular)); }
    @media (hover: hover) {
      :host([selected]:not([current]):not([disabled])) .row.checkable:hover { background: var(--bk-tree-item-hover-bg, var(--bk-hover)); color: var(--bk-tree-item-hover-fg, var(--bk-text)); }
    }
    :host([selected]:not([current]):not([disabled])) .row.checkable:active { background: var(--bk-tree-item-pressed-bg, var(--bk-pressed)); }
    /* The target of a drop into the item. */
    .row.drop-into {
      background: var(--bk-tree-drop-bg, var(--bk-accent-soft));
      box-shadow: inset 0 0 0 var(--bk-tree-drop-width, var(--bk-focus-width)) var(--bk-tree-drop-color, var(--bk-accent-solid));
    }
    /* The line before or after the item starts at the chevron of its level. "After" is below the children. */
    .drop {
      --_bk-tree-drop-w: var(--bk-tree-drop-width, var(--bk-focus-width));
      position: absolute; z-index: 1; pointer-events: none;
      inset-inline: calc(var(--bk-tree-item-padding, var(--bk-row-pad-inline)) + var(--_bk-tree-item-depth) * var(--bk-tree-indent, var(--bk-space-4))) 0;
      block-size: var(--_bk-tree-drop-w); border-radius: var(--_bk-tree-drop-w);
      background: var(--bk-tree-drop-color, var(--bk-accent-solid));
    }
    .drop.before { inset-block-start: calc(-1 * round(down, calc(var(--_bk-tree-drop-w) / 2), 1px)); }
    .drop.after { inset-block-end: calc(-1 * round(up, calc(var(--_bk-tree-drop-w) / 2), 1px)); }
    /* The field is the label, framed: its padding and border reach out from the text, and its negative margin gives
       both back, so the text does not move. It fills the row between its edges. */
    input.rename {
      --_bk-tree-rename-px: var(--bk-tree-item-rename-padding, var(--bk-space-1));
      --_bk-tree-rename-bw: var(--bk-field-border-width, var(--bk-border-width));
      flex: 1; min-width: 0; align-self: stretch;
      margin: var(--bk-tree-item-rename-inset, var(--bk-space-0)) calc(-1 * (var(--_bk-tree-rename-px) + var(--_bk-tree-rename-bw)));
      padding: 0 var(--_bk-tree-rename-px);
      border: var(--_bk-tree-rename-bw) solid var(--bk-field-border-focus, var(--bk-focus-color, var(--bk-accent-ring)));
      border-radius: var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md)));
      background: var(--bk-field-bg, var(--bk-field-surface, var(--bk-surface)));
      box-shadow: var(--bk-field-focus-ring, var(--bk-ring-focus));
      font: inherit; letter-spacing: inherit; color: var(--bk-field-fg, var(--bk-text)); outline: none;
    }
    .row.renaming { cursor: default; }
    @media (forced-colors: active) {
      .drop { forced-color-adjust: none; background: Highlight; }
      .row.drop-into { outline: var(--bk-tree-drop-width, var(--bk-focus-width)) solid Highlight; outline-offset: calc(-1 * var(--bk-tree-drop-width, var(--bk-focus-width))); }
      input.rename { border-color: Highlight; }
      .check { border-color: CanvasText; }
      :host([selected]) .check, .check.mixed { background: Highlight; border-color: Highlight; color: HighlightText; }
      :host([selected]) .row:not(.checkable), :host([current]) .row { forced-color-adjust: none; background: Highlight; color: HighlightText; }
      :host(:focus-visible) .row { outline-color: Highlight; }
    }
  `];
  /** The field opened after the first render: it takes the focus. A field rendered open from the start waits for the user. */
  focusField = false;
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("renaming") && this.renaming && this.hasUpdated)
      this.focusField = true;
  }
  updated(changed) {
    super.updated(changed);
    const i = this.internals;
    i.ariaLevel = String(this.depth + 1);
    i.ariaExpanded = this.isBranch ? String(this.expanded) : null;
    i.ariaChecked = this.checkable ? this.mixed ? "mixed" : String(this.selected) : null;
    i.ariaSelected = this.checkable ? null : this.selected ? "true" : null;
    i.ariaBusy = this.loading ? "true" : null;
    i.ariaCurrent = this.current ? "page" : null;
    i.ariaDisabled = this.disabled ? "true" : null;
    i.ariaDescription = this.instructions || null;
    if (changed.has("dragging")) {
      if (this.dragging)
        i.states.add("dragging");
      else
        i.states.delete("dragging");
    }
    if (this.focusField) {
      this.focusField = false;
      const input = this.renameInput;
      input?.focus();
      input?.select();
    }
  }
  onSlotChange() {
    this.branch = this.childItems.length > 0;
  }
  /** The link fires `navigate` after the selection: a cancelled `select` stops the link, and then `navigate` does not fire. */
  onLinkClick(e) {
    this.onClick(e);
    this.links.click(e);
  }
  onClick(e) {
    if (this.renaming && e.composedPath().includes(this.renameInput))
      return;
    if (this.disabled) {
      e.preventDefault();
      return;
    }
    const path = e.composedPath();
    const onChevron = path.some((n) => n.classList?.contains("chevron"));
    if (onChevron) {
      e.preventDefault();
      this.toggle();
      this.focus();
      return;
    }
    if (this.checkable) {
      const onBox = path.some((n) => n.classList?.contains("check"));
      if (this.href && !onBox)
        return;
      e.preventDefault();
      this.focus();
      this.tree?.choose(this);
      return;
    }
    if (this.href && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0))
      return;
    if (!this.href)
      this.toggle();
    this.focus();
    if (this.tree && !this.tree.choose(this))
      e.preventDefault();
  }
  /** Activates the item as a click would (Enter): follows the link, or selects and opens or closes it. */
  activate() {
    this.renderRoot.querySelector(".row")?.click();
  }
  render() {
    const box = this.checkable ? html`<span class="check ${this.mixed ? "mixed" : ""}" part="checkbox" aria-hidden="true">${this.mixed ? html`<bk-icon name="remove"></bk-icon>` : this.selected ? html`<bk-icon name="check"></bk-icon>` : nothing}</span>` : nothing;
    const row = html`
      <span class="chevron" part="chevron">${this.isBranch ? html`<bk-icon name="chevron-right"></bk-icon>` : nothing}</span>
      ${box}
      <slot name="start">${this.icon ? html`<bk-icon class="icon" name=${this.icon}></bk-icon>` : nothing}</slot>
      ${this.renaming ? html`<input class="rename" part="rename" .value=${this.label} aria-label=${this.i18n.t("treeRenameField", { item: this.label })}
            aria-description=${shortcutHint(this.i18n.t("cancel"), "Escape", { locale: this.i18n.locale })}
            @keydown=${this.onRenameKey} @blur=${this.onRenameBlur}>` : html`<span class="label" part="label">${this.label}</span>`}
      <slot name="end"></slot>`;
    const style = { "--_bk-tree-item-depth": String(this.depth) };
    const rel = this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0);
    const cls = `row ${this.checkable ? "checkable" : ""} ${this.dropPosition === "into" ? "drop-into" : ""} ${this.renaming ? "renaming" : ""}`;
    const line = this.dropPosition === "before" || this.dropPosition === "after";
    return html`${line ? html`<div class="drop ${this.dropPosition}" part="drop-indicator" style=${styleMap(style)} aria-hidden="true"></div>` : nothing}${this.href && !this.renaming ? html`<a class=${cls} part="row" style=${styleMap(style)} href=${this.links.href(this.href)} target=${ifDefined(this.target)} rel=${ifDefined(rel)}
            download=${ifDefined(this.download)} tabindex="-1" @click=${this.onLinkClick}>${row}</a>` : html`<div class=${cls} part="row" style=${styleMap(style)} @click=${this.onClick}>${row}</div>`}
      ${this.loading && this.expanded ? html`<div class="loading" part="loading" style=${styleMap(style)} aria-hidden="true"><bk-spinner></bk-spinner>${this.i18n.t("loading")}</div>` : nothing}
      <div role="group" part="group" ?hidden=${!this.isBranch || !this.expanded}><slot @slotchange=${this.onSlotChange}></slot></div>`;
  }
}
define("bk-tree-item", BkTreeItem);
export {
  BkTreeItem
};
//# sourceMappingURL=bk-tree-item.js.map
