import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import "./bk-divider.js";
import { mutationObserver } from "../internal/server.js";
const NATIVE_FOCUSABLE = "button, a[href], input, select, textarea, [tabindex]:not(slot), [contenteditable]:not([contenteditable=false])";
const TEXT_ENTRY = /^(?:text|search|url|tel|email|password|number|date|time|datetime-local|month|week)$/;
class BkToolbar extends BkElement {
  static properties = {
    label: {},
    orientation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true }
  };
  internals = this.attachInternals();
  /** The control the user focused last; it has the Tab stop while it is a control. */
  active = null;
  observer = mutationObserver(() => this.syncItems());
  constructor() {
    super();
    this.label = "";
    this.orientation = "horizontal";
    this.variant = "plain";
    this.internals.role = "toolbar";
    this.addEventListener("keydown", this.onKeydown);
    this.addEventListener("focusin", this.onFocusin);
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled", "disabled-reason", "hidden"] });
    this.syncItems();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, css`
    :host { display: block; }
    .row {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-toolbar-gap, var(--bk-space-1));
    }
    :host([orientation="vertical"]) { display: inline-block; vertical-align: top; }
    :host([orientation="vertical"]) .row { flex-direction: column; flex-wrap: nowrap; }
    /* Dividers run across the row, from edge to edge of the controls. */
    ::slotted(bk-divider) { align-self: stretch; margin-inline: var(--bk-toolbar-divider-spacing, var(--bk-space-1)); }
    :host([orientation="vertical"]) ::slotted(bk-divider) { margin-inline: 0; margin-block: var(--bk-toolbar-divider-spacing, var(--bk-space-1)); }
    :host([variant="floating"]) { display: inline-block; vertical-align: middle; max-inline-size: 100%; }
    :host([variant="floating"]) .row {
      padding: var(--bk-toolbar-padding, var(--bk-space-1));
      background: var(--bk-toolbar-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-toolbar-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-toolbar-radius, var(--bk-radius-container, var(--bk-radius-md)));
      box-shadow: var(--bk-toolbar-shadow, var(--bk-layer-overlay-shadow));
      backdrop-filter: var(--bk-toolbar-backdrop, none); -webkit-backdrop-filter: var(--bk-toolbar-backdrop, none);
    }
    @media (forced-colors: active) { :host([variant="floating"]) .row { border-color: CanvasText; } }
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.ariaLabel = this.label || null;
    this.internals.ariaOrientation = this.orientation === "vertical" ? "vertical" : "horizontal";
  }
  updated(changed) {
    super.updated(changed);
    if (changed.has("orientation")) {
      for (const el of this.children)
        if (el.localName === "bk-divider")
          el.requestUpdate();
    }
  }
  /** The controls in DOM order: focusable children, also inside wrappers (not inside a control). */
  get items() {
    const found = [];
    const walk = (parent) => {
      for (const el of parent.children) {
        if (!(el instanceof HTMLElement) || el.hidden || el.localName === "bk-divider")
          continue;
        if (isControl(el)) {
          if (!isDisabled(el))
            found.push(el);
        } else
          walk(el);
      }
    };
    walk(this);
    return found;
  }
  /** Sets Tab focus on one control and removes it from the others (roving tabindex). */
  syncItems(chosen) {
    if (chosen)
      this.active = chosen;
    const items = this.items;
    const active = this.active && items.includes(this.active) ? this.active : items[0] ?? null;
    for (const el of items)
      el.tabIndex = el === active ? 0 : -1;
    for (const el of this.querySelectorAll(":not(:defined)"))
      customElements.whenDefined(el.localName).then(() => this.syncItems());
  }
  /** Focuses the control used last, or the first one. */
  focus(options) {
    const items = this.items;
    (this.active && items.includes(this.active) ? this.active : items[0])?.focus(options);
  }
  itemOf(e) {
    const items = this.items;
    return e.composedPath().find((n) => items.includes(n)) ?? null;
  }
  onFocusin = (e) => {
    const item = this.itemOf(e);
    if (item && item !== this.active)
      this.syncItems(item);
  };
  onKeydown = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey)
      return;
    const origin = e.composedPath()[0];
    if (origin instanceof HTMLElement && (origin.isContentEditable || origin.localName === "textarea" || origin instanceof HTMLInputElement && TEXT_ENTRY.test(origin.type)))
      return;
    const item = this.itemOf(e);
    if (!item)
      return;
    const vertical = this.orientation === "vertical";
    const rtl = this.matches(":dir(rtl)");
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const items = this.items;
    const at = items.indexOf(item);
    const target = e.key === next ? items[(at + 1) % items.length] : e.key === prev ? items[(at - 1 + items.length) % items.length] : e.key === "Home" ? items[0] : e.key === "End" ? items[items.length - 1] : null;
    if (!target)
      return;
    e.preventDefault();
    this.syncItems(target);
    target.focus();
  };
  render() {
    return html`<div class="row" part="base"><slot @slotchange=${() => this.syncItems()}></slot></div>`;
  }
}
function isControl(el) {
  return !!el.shadowRoot?.delegatesFocus || el.matches(NATIVE_FOCUSABLE);
}
function isDisabled(el) {
  if (el.matches(":disabled"))
    return true;
  return el.disabled === true && !el.getAttribute("disabled-reason");
}
define("bk-toolbar", BkToolbar);
export {
  BkToolbar
};
//# sourceMappingURL=bk-toolbar.js.map
