import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { showAnchored } from "../internal/anchor.js";
import { SlotController, ChildrenController } from "../internal/slots.js";
import { base, popupMotion, popupSurface, srOnly } from "../internal/styles.js";
import { ariaKeyShortcuts, isKeys } from "../shortcuts.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import { lightDom } from "../internal/server.js";
import { ownText } from "../internal/own-text.js";
import { emitDetail } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import "../icons/set/check.js";
import "../icons/set/chevron-right.js";
import "../icons/set/close.js";
import "../icons/set/description.js";
import "../icons/set/external.js";
import "../icons/set/label.js";
import "../icons/set/menu.js";
import "#bk/i18n/parts/en/components/bk-menu-item.js";
import "#bk/i18n/parts/de/components/bk-menu-item.js";
const openSubmenus = /* @__PURE__ */ new Set();
const HOVER_DELAY = 150;
const INTENT_DELAY = 300;
const side = (p, a, b) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);
function inTriangle(p, a, b, c) {
  const d1 = side(p, a, b);
  const d2 = side(p, b, c);
  const d3 = side(p, c, a);
  return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
}
class BkMenuItem extends BkElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    value: {},
    icon: {},
    tone: { reflect: true, useDefault: true },
    type: { reflect: true, useDefault: true },
    checked: { type: Boolean, reflect: true },
    current: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
    disabledReason: { attribute: "disabled-reason", reflect: true },
    name: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    shortcut: {},
    description: {},
    tile: { type: Boolean, reflect: true },
    removable: { type: Boolean, reflect: true },
    removeLabel: { attribute: "remove-label" },
    tabStop: { attribute: false },
    expanded: { state: true }
  };
  internals;
  slots = new SlotController(this);
  stopAnchor;
  openTimer = 0;
  closeTimer = 0;
  /** The last pointer position over the row, and the near edge of the submenu. They form the hover-intent triangle. */
  lastPoint = null;
  edge = null;
  owner = null;
  links = new LinkController(this);
  i18n = new LocalizeController(this);
  constructor() {
    super();
    this.value = "";
    this.tone = "neutral";
    this.type = "item";
    this.checked = false;
    this.current = false;
    this.disabled = false;
    this.name = "";
    this.tile = false;
    this.removable = false;
    this.tabStop = false;
    this.expanded = false;
    this.internals = this.attachInternals();
    this.internals.role = "none";
    this.addEventListener("click", (e) => {
      if (!this.inactive)
        return;
      e.preventDefault();
      e.stopImmediatePropagation();
    });
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusout", this.onFocusout);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.closeSubmenu();
  }
  /** Whether the user cannot choose the item: `disabled` or `disabled-reason`. */
  get inactive() {
    return this.disabled || !!this.disabledReason;
  }
  /** Whether the item has a submenu. */
  get hasSubmenu() {
    return this.slots.has("submenu");
  }
  /** Whether the submenu is open. */
  get submenuOpen() {
    return this.expanded;
  }
  get submenuPanel() {
    return this.renderRoot?.querySelector(".submenu") ?? null;
  }
  get submenuList() {
    return this.querySelector(':scope > [slot="submenu"]');
  }
  /** Opens the submenu beside the item. `focus` moves the focus into it (`first` or `last` item). `none` leaves the focus where it is. */
  openSubmenu(focus = "first") {
    if (!this.hasSubmenu || this.inactive)
      return;
    clearTimeout(this.openTimer);
    clearTimeout(this.closeTimer);
    if (!this.expanded) {
      const panel = this.submenuPanel;
      const row = this.control;
      if (!panel || !row)
        return;
      this.expanded = true;
      this.stopAnchor = showAnchored(panel, row, { placement: "end-start" });
      openSubmenus.add(this);
      document.addEventListener("pointermove", this.onDocumentPointerMove, { passive: true });
      this.owner = this.parentElement?.closest("bk-menu, bk-popover") ?? null;
      this.owner?.addEventListener("close", this.onOwnerClose);
    }
    if (focus !== "none")
      this.submenuList?.focusItem(focus);
  }
  /** Closes the submenu. `returnFocus` moves the focus back to the item. */
  closeSubmenu(returnFocus = false) {
    clearTimeout(this.openTimer);
    clearTimeout(this.closeTimer);
    this.lastPoint = this.edge = null;
    if (this.expanded) {
      this.expanded = false;
      this.stopAnchor?.();
      this.stopAnchor = void 0;
      const panel = this.submenuPanel;
      if (panel?.matches(":popover-open"))
        panel.hidePopover();
      openSubmenus.delete(this);
      document.removeEventListener("pointermove", this.onDocumentPointerMove);
      this.owner?.removeEventListener("close", this.onOwnerClose);
      this.owner = null;
      for (const nested of this.querySelectorAll("bk-menu-item"))
        nested.closeSubmenu();
    }
    if (returnFocus)
      this.focus();
  }
  onOwnerClose = () => this.closeSubmenu();
  /** Whether a pointer outside this item moves towards its open submenu (inside the hover-intent triangle). */
  transit(p) {
    if (!this.lastPoint || !this.expanded)
      return false;
    if (!this.edge) {
      const r = this.submenuPanel.getBoundingClientRect();
      const x = getComputedStyle(this).direction === "rtl" ? r.right : r.left;
      this.edge = [{ x, y: r.top }, { x, y: r.bottom }];
    }
    return inTriangle(p, this.lastPoint, this.edge[0], this.edge[1]);
  }
  /** A menu asks this before its highlight follows the pointer. It is true while the pointer moves towards an open submenu. */
  static pointerInTransit(e) {
    for (const item of openSubmenus)
      if (!e.composedPath().includes(item) && item.transit({ x: e.clientX, y: e.clientY }))
        return true;
    return false;
  }
  onDocumentPointerMove = (e) => {
    const p = { x: e.clientX, y: e.clientY };
    if (e.composedPath().includes(this)) {
      clearTimeout(this.closeTimer);
      this.edge = null;
      if (e.composedPath().includes(this.control))
        this.lastPoint = p;
      return;
    }
    clearTimeout(this.closeTimer);
    this.closeTimer = window.setTimeout(() => this.closeSubmenu(), this.transit(p) ? INTENT_DELAY : HOVER_DELAY / 3);
  };
  onRowPointerEnter = (e) => {
    if (e.pointerType !== "mouse" || !this.hasSubmenu || this.inactive || this.expanded)
      return;
    clearTimeout(this.openTimer);
    this.openTimer = window.setTimeout(() => this.openSubmenu("none"), HOVER_DELAY);
  };
  onRowPointerLeave = () => clearTimeout(this.openTimer);
  onKeydown = (e) => {
    if (e.key === "Delete" && this.removable && !this.inactive && !e.defaultPrevented && this.control && e.composedPath()[0] === this.control) {
      e.preventDefault();
      this.requestRemove();
      return;
    }
    if (!this.hasSubmenu || this.inactive || e.defaultPrevented)
      return;
    const rtl = this.matches(":dir(rtl)");
    const open = rtl ? "ArrowLeft" : "ArrowRight";
    const close = rtl ? "ArrowRight" : "ArrowLeft";
    const fromRow = !!this.control && e.composedPath().includes(this.control);
    if (fromRow) {
      if (e.key === open) {
        e.preventDefault();
        e.stopPropagation();
        this.openSubmenu("first");
      } else if (e.key === close && this.expanded) {
        e.preventDefault();
        e.stopPropagation();
        this.closeSubmenu();
      }
    } else if (this.expanded && (e.key === close || e.key === "Escape")) {
      e.preventDefault();
      if (e.key !== "Escape")
        e.stopPropagation();
      this.closeSubmenu(true);
    }
  };
  onFocusout = (e) => {
    const to = e.relatedTarget;
    if (!this.expanded || !to || this.contains(to))
      return;
    this.closeSubmenu();
  };
  /** The label text for typeahead (without the content of the named slots). */
  get text() {
    return ownText(this).replace(/\s+/g, " ").trim();
  }
  /** The second line as text: `description` or the description slot. */
  get descriptionText() {
    const slotted = lightDom(this)?.querySelector(':scope > [slot="description"]');
    return (this.disabledReason || this.description || slotted?.textContent || "").replace(/\s+/g, " ").trim();
  }
  /** `value`, or the label text when no value is set. */
  get effectiveValue() {
    return this.value || this.text;
  }
  get control() {
    return this.renderRoot?.querySelector(".item") ?? null;
  }
  focus(options) {
    const c = this.control;
    if (c)
      c.focus(options);
    else
      super.focus(options);
  }
  /** Asks to remove the item: fires `remove`. Does nothing unless the item is `removable` and enabled. */
  requestRemove() {
    if (!this.removable || this.inactive)
      return;
    emitDetail(this, "remove", { value: this.effectiveValue, item: this });
  }
  /** A click on the remove button removes the item and does not choose it. */
  onRemoveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    this.requestRemove();
  };
  /** Clicks the inner row, so a link item navigates like a real link. */
  click() {
    const c = this.control;
    if (c)
      c.click();
    else
      super.click();
  }
  static styles = [base, srOnly, popupSurface, popupMotion, css`
    :host {
      display: block;
      --_bk-menu-item-fg: var(--bk-menu-item-fg, var(--bk-text));
      --_bk-menu-item-icon: var(--bk-menu-item-icon-color, var(--bk-text-muted));
      --_bk-menu-item-highlight: var(--bk-menu-item-hover-bg, var(--bk-hover));
    }
    :host([tone="danger"]) {
      /* Only the icon is red: the label stays as easy to read as the others, also on the hover and the press. */
      --_bk-menu-item-fg: var(--bk-menu-item-danger-fg, var(--bk-menu-item-fg, var(--bk-text)));
      --_bk-menu-item-icon: var(--bk-menu-item-danger-icon-color, var(--bk-danger-text));
      --_bk-menu-item-highlight: var(--bk-menu-item-danger-hover-bg, var(--bk-menu-item-hover-bg, var(--bk-hover)));
    }
    /* A containing block: the text for a screen reader (sr-only) does not escape it and scroll the menu. */
    .item {
      position: relative; display: flex; align-items: center; gap: var(--bk-menu-item-gap, var(--bk-row-gap));
      min-height: var(--bk-menu-item-height, var(--bk-row-height)); padding: var(--bk-menu-item-padding, var(--_bk-menu-row-pad, var(--bk-row-pad)) var(--bk-row-pad-inline));
      padding-inline-end: var(--bk-menu-item-padding-end, var(--bk-row-pad-inline));
      border-radius: var(--bk-menu-item-radius, var(--bk-row-radius));
      font-size: var(--bk-menu-item-font-size, var(--bk-text-md)); line-height: var(--bk-line-height-tight);
      color: var(--_bk-menu-item-fg); text-decoration: none; white-space: nowrap; cursor: pointer; user-select: none;
      -webkit-tap-highlight-color: transparent; outline: none;
      transition: background-color var(--bk-duration-fast);
    }
    :host([current]) .item { background: var(--bk-menu-item-current-bg, var(--bk-selected)); }
    /* Focus follows the pointer in a menu, so the focused item and the hovered one look the same. */
    .item:focus { background: var(--_bk-menu-item-highlight); }
    @media (hover: hover) { :host(:not(:is([disabled], [disabled-reason]:not([disabled-reason=""])))) .item:hover { background: var(--_bk-menu-item-highlight); } }
    :host(:not(:is([disabled], [disabled-reason]:not([disabled-reason=""])))) .item:active { background: var(--bk-menu-item-pressed-bg, var(--bk-pressed)); } /* as specific as hover: a press is always over the item */
    /* Keyboard focus also gets the ring, inside the item because the menu panel clips. */
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .text { flex: 1; min-width: 0; display: grid; }
    .label, .description { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    /* A description is a sentence or a path: it wraps instead of being cut off, also inside a long word. The label
       stays on one line. */
    .description {
      overflow-wrap: anywhere;
      display: flex; align-items: center; gap: var(--bk-space-1); white-space: normal; text-wrap: pretty;
      font-size: var(--bk-menu-item-description-font-size, var(--bk-text-sm)); color: var(--bk-menu-item-description-color, var(--bk-text-muted));
    }
    .description[hidden], .preview[hidden] { display: none; }
    .new-tab { flex: none; --bk-icon-size: var(--bk-menu-item-new-tab-size, var(--bk-icon-xs)); color: var(--_bk-menu-item-icon); }
    :host(:dir(rtl)) .new-tab { scale: -1 1; }
    /* Tile: the preview above the label as its caption. */
    :host([tile]) .item {
      flex-direction: column; justify-content: start; gap: var(--bk-space-1); padding: var(--bk-menu-item-tile-padding, var(--bk-space-1-5));
      white-space: normal; text-align: center; font-size: var(--bk-menu-item-font-size, var(--bk-text-sm));
    }
    :host([tile]) .text { flex: none; }
    .preview { display: grid; place-items: center; }
    bk-icon, ::slotted(bk-icon) { flex: none; color: var(--_bk-menu-item-icon); --bk-icon-size: var(--bk-icon-sm); }
    /* Start content sits in the icon column: something smaller than an icon (a status dot) is centred in it. */
    /* The start column centres what it holds; the slotted element keeps its own box (a status dot stays a dot). */
    .start {
      flex: none; display: inline-flex; align-items: center; justify-content: center;
      min-inline-size: var(--bk-menu-item-start-size, var(--bk-icon-sm));
    }
    .start[hidden] { display: none; }
    /* A checkbox or radio item reserves its check column at the start, empty while unchecked: the end mirrors it, so
       the text sits as far from the right edge as the first thing in the row from the left. */
    :host([type="checkbox"]) .item, :host([type="radio"]) .item {
      padding-inline-end: var(--bk-menu-item-padding-end,
        calc(var(--bk-row-pad-inline) + var(--bk-icon-sm) + var(--bk-menu-item-gap, var(--bk-row-gap))));
    }
    .check { color: var(--bk-menu-item-check-color, var(--bk-accent-text)); visibility: hidden; }
    :host([checked]) .check { visibility: inherit; }
    :host([tone="danger"]) .check { color: inherit; }
    .shortcut {
      margin-inline-start: var(--bk-space-4); color: var(--bk-menu-item-shortcut-color, var(--bk-text-muted));
      font-size: var(--bk-text-xs);
    }
    /* Keycaps stay inside the text line, so rows with and without a shortcut are equally tall. */
    bk-kbd.shortcut { --bk-kbd-fg: var(--bk-menu-item-shortcut-color, var(--bk-text-muted)); margin-block: calc(-1 * var(--bk-space-0)); }
    .chevron { flex: none; margin-inline-start: var(--bk-space-2); color: var(--bk-menu-item-chevron-color, var(--bk-text-muted)); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    /* The remove button: a pointer target at the end of the row. The row keeps its height. */
    .remove {
      flex: none; display: inline-grid; place-items: center; position: relative;
      inline-size: var(--bk-menu-item-remove-size, var(--bk-space-6)); block-size: var(--bk-menu-item-remove-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); border-radius: var(--bk-radius-sm);
      color: var(--bk-menu-item-remove-fg, var(--bk-text-muted)); cursor: pointer;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .remove bk-icon { color: inherit; --bk-icon-size: var(--bk-icon-xs); }
    .remove::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) { .remove:hover { background: var(--bk-menu-item-remove-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .remove:active { background: var(--bk-menu-item-pressed-bg, var(--bk-pressed)); }
    /* The parent of an open submenu keeps its highlight while focus is in the submenu. */
    .item.open { background: var(--_bk-menu-item-highlight); }
    .submenu {
      --_bk-popup-bg: var(--bk-menu-submenu-bg, var(--bk-menu-bg));
      --_bk-popup-fg: var(--bk-menu-fg);
      --_bk-popup-border: var(--bk-menu-submenu-border, var(--bk-menu-border));
      --_bk-popup-radius: var(--bk-menu-submenu-radius, var(--bk-menu-radius, var(--_bk-popup-row-radius)));
      --_bk-popup-shadow: var(--bk-menu-submenu-shadow, var(--bk-menu-shadow));
      --_bk-popup-padding: var(--bk-menu-submenu-padding, var(--bk-menu-padding));
      --_bk-popup-offset: var(--bk-menu-submenu-offset);
      --_bk-popup-max-width: var(--bk-popup-width-md);
      --_bk-popup-max-height: var(--bk-menu-submenu-max-height, var(--bk-popup-height-md));
      min-width: var(--bk-menu-submenu-min-width, var(--bk-popup-min-width));
      /* The items of the submenu are rows of a list: the panel itself takes no focus ring. */
      outline: none;
    }
    :host([disabled]) .item { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    :host([disabled]) .item:focus, :host([disabled]) .item:active { background: none; }
    /* Off with a reason: the row is quiet, and the reason keeps its contrast. */
    :host([disabled-reason]:not([disabled-reason=""], [disabled])) .item { cursor: not-allowed; }
    :host([disabled-reason]:not([disabled-reason=""], [disabled])) .item > :not(.text),
    :host([disabled-reason]:not([disabled-reason=""], [disabled])) .label { opacity: var(--bk-disabled-opacity); }
    @media (forced-colors: active) {
      .item:focus { outline: 2px solid Highlight; outline-offset: -2px; }
      :host([disabled]) .item { color: GrayText; opacity: 1; }
      :host([disabled-reason]:not([disabled-reason=""], [disabled])) .label { color: GrayText; opacity: 1; }
      :host([current]) .item { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); }
    }
  `];
  get hasStart() {
    return !!lightDom(this)?.querySelector(':scope > [slot="start"]');
  }
  get hasDescription() {
    return !!this.disabledReason || !!this.description || !!lightDom(this)?.querySelector(':scope > [slot="description"]');
  }
  children$ = new ChildrenController(this);
  onSlot = () => {
    if (this.children$.changed)
      this.requestUpdate();
  };
  render() {
    const checkable = this.type === "checkbox" || this.type === "radio";
    const role = this.type === "checkbox" ? "menuitemcheckbox" : this.type === "radio" ? "menuitemradio" : "menuitem";
    const combo = isKeys(this.shortcut);
    const removable = this.removable && !this.inactive;
    const keys = [combo ? ariaKeyShortcuts(this.shortcut) : "", removable ? "Delete" : ""].filter(Boolean).join(" ");
    const keyshortcuts = keys || nothing;
    const hint = removable ? this.i18n.t("menuItemRemoveHint") : nothing;
    const remove = removable ? html`<span class="remove" part="remove" aria-hidden="true" title=${this.removeLabel || this.i18n.t("menuItemRemove", { item: this.text })}
          @click=${this.onRemoveClick}><bk-icon name="close"></bk-icon></span>` : nothing;
    const inner = html`
      ${checkable ? html`<bk-icon class="check" part="check" name="check"></bk-icon>` : nothing}
      <span class="preview" part="preview" ?hidden=${!this.tile}><slot name="preview"></slot></span>
      <span class="start" ?hidden=${!this.icon && !this.hasStart}><slot name="start" @slotchange=${this.onSlot}>${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot></span>
      <span class="text"><span class="label"><slot></slot></span><span class="description" part="description" ?hidden=${!this.hasDescription}>${this.disabledReason ? this.disabledReason : html`<slot name="description" @slotchange=${this.onSlot}>${this.description}</slot>`}</span></span>
      ${this.href && this.target === "_blank" && !this.inactive ? html`<bk-icon class="new-tab" part="new-tab" name="external"></bk-icon><span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : nothing}
      <slot name="end">${!this.shortcut ? nothing : combo ? html`<bk-kbd class="shortcut" part="shortcut" size="sm" keys=${this.shortcut} aria-hidden="true"></bk-kbd>` : html`<span class="shortcut" part="shortcut">${this.shortcut}</span>`}</slot>`;
    const tabindex = this.tabStop && !this.disabled ? "0" : "-1";
    const sub = this.hasSubmenu;
    const chevron = sub ? html`<bk-icon class="chevron" part="chevron" name="chevron-right"></bk-icon>` : nothing;
    const popup = sub ? "menu" : nothing;
    const expanded = sub ? String(this.expanded) : nothing;
    const cls = `item${this.expanded ? " open" : ""}`;
    const panel = html`<div class="submenu" part="submenu" popover="manual"><slot name="submenu"></slot></div>`;
    if (this.href && !this.inactive) {
      return html`<a class=${cls} part="item" role=${role} tabindex=${tabindex} href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
        rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${ifDefined(this.download)}
        aria-checked=${checkable ? String(this.checked) : nothing} aria-current=${this.current ? "true" : nothing} aria-keyshortcuts=${keyshortcuts}
        aria-description=${hint}>${inner}${remove}</a>${panel}`;
    }
    return html`<div class=${cls} part="item" role=${role} tabindex=${tabindex}
      aria-checked=${checkable ? String(this.checked) : nothing} aria-disabled=${this.inactive ? "true" : nothing}
      aria-haspopup=${popup} aria-expanded=${expanded}
      aria-current=${this.current ? "true" : nothing} aria-keyshortcuts=${keyshortcuts} aria-description=${hint}
      @pointerenter=${this.onRowPointerEnter} @pointerleave=${this.onRowPointerLeave}>${inner}${remove}${chevron}</div>${panel}`;
  }
}
define("bk-menu-item", BkMenuItem);
export {
  BkMenuItem
};
//# sourceMappingURL=bk-menu-item.js.map
