import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { revealAbove } from "../internal/scroll.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-action-bar.js";
import "#bk/i18n/parts/de/components/bk-action-bar.js";
import "#bk/i18n/parts/load/components/bk-action-bar.js";
class BkActionBar extends LitElement {
  static properties = {
    count: { type: Number, reflect: true, useDefault: true },
    clearLabel: { attribute: "clear-label" },
    label: {},
    sticky: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  /** The last count above 0. The bar shows this text while it fades out. */
  last = 0;
  /** The element that had the focus before the bar. */
  opener = null;
  /** The parent of a `sticky` bar, observed for the focus of its items. */
  area = null;
  constructor() {
    super();
    this.count = 0;
    this.sticky = false;
    this.addEventListener("focusin", this.onFocusIn);
  }
  connectedCallback() {
    super.connectedCallback();
    this.observeArea();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.area?.removeEventListener("focusin", this.onAreaFocus);
    this.area = null;
  }
  static styles = [base, css`
    :host {
      display: none; max-inline-size: 100%; vertical-align: middle;
      opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2));
      transition: opacity var(--bk-duration-fast), translate var(--bk-duration-fast), display var(--bk-duration-fast) allow-discrete;
    }
    :host(:state(shown)) { display: inline-block; opacity: 1; translate: 0 0; }
    @starting-style { :host(:state(shown)) { opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2)); } }
    /* The bar keeps its box at 0: the collection does not move, and the end of the page stays where it is. */
    :host([sticky]) {
      display: block; visibility: hidden; position: sticky; z-index: var(--bk-z-sticky);
      inset-block-end: calc(var(--bk-action-bar-sticky-offset, var(--bk-space-4)) + var(--bk-safe-bottom) + var(--bk-keyboard-inset) + var(--_bk-shell-app-bottom, 0px));
      inline-size: fit-content; margin-inline: auto; align-self: center; justify-self: center;
      transition: opacity var(--bk-duration-fast), visibility var(--bk-duration-fast);
    }
    :host([sticky]:state(shown)) { visibility: visible; }
    /* It fades without a move: a move would make the page longer while the bar is hidden at its end. */
    :host([sticky]) { translate: none; }
    @starting-style { :host([sticky]:state(shown)) { translate: none; } }
    .bar {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-action-bar-gap, var(--bk-space-2));
      padding: var(--bk-action-bar-padding, var(--bk-space-1-5));
      background: var(--bk-action-bar-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-border-width) solid var(--bk-action-bar-border, var(--bk-layer-overlay-border));
      border-radius: var(--bk-action-bar-radius, var(--bk-radius-container, var(--bk-radius-md)));
      box-shadow: var(--bk-action-bar-shadow, var(--bk-layer-overlay-shadow));
      backdrop-filter: var(--bk-action-bar-backdrop, none); -webkit-backdrop-filter: var(--bk-action-bar-backdrop, none);
      color: var(--bk-action-bar-fg, var(--bk-text)); font-size: var(--bk-action-bar-font-size, var(--bk-type-small));
    }
    .count { padding-inline: var(--bk-space-2); font-variant-numeric: tabular-nums; font-weight: var(--bk-weight-medium); white-space: nowrap; }
    .actions { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-action-bar-gap, var(--bk-space-2)); }
    @media (forced-colors: active) { .bar { border-color: CanvasText; } }
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    if (this.count > 0)
      this.last = this.count;
    this.internals.states[this.count > 0 ? "add" : "delete"]("shown");
  }
  updated(changed) {
    if (changed.has("sticky"))
      this.observeArea();
    if (changed.has("count") && this.count <= 0)
      void this.returnFocus();
  }
  observeArea() {
    this.area?.removeEventListener("focusin", this.onAreaFocus);
    this.area = this.sticky && this.isConnected ? this.parentElement : null;
    this.area?.addEventListener("focusin", this.onAreaFocus);
  }
  onFocusIn = (e) => {
    const from = e.relatedTarget;
    if (from instanceof HTMLElement && from !== this && !this.contains(from))
      this.opener = from;
  };
  /** The bar goes with the focus in it: the element from before gets it back, before the browser drops it. */
  async returnFocus() {
    const opener = this.opener;
    this.opener = null;
    if (!opener || !this.matches(":focus-within"))
      return;
    await opener.updateComplete;
    if (this.count <= 0 && opener.isConnected && this.matches(":focus-within"))
      opener.focus({ preventScroll: true });
  }
  /** An item that gets the keyboard focus under the bar scrolls out from under it. */
  onAreaFocus = (e) => {
    const item = e.target;
    if (this.count <= 0 || !(item instanceof Element) || this.contains(item) || !item.matches(":focus-visible, :focus-within"))
      return;
    const focused = e.composedPath()[0];
    if (!(focused instanceof Element) || !focused.matches(":focus-visible"))
      return;
    requestAnimationFrame(() => {
      if (this.count <= 0 || !this.isConnected || !item.isConnected)
        return;
      const bar = this.getBoundingClientRect();
      const box = item.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(this.renderRoot.querySelector(".bar")).paddingTop) || 0;
      if (box.bottom > bar.top - gap && box.top < bar.bottom)
        revealAbove(item, bar.top - gap);
    });
  };
  clear() {
    emitLifecycle(this, "close");
  }
  render() {
    if (!this.last && !this.sticky)
      return nothing;
    const count = new Intl.NumberFormat(this.i18n.locale).format(this.last);
    return html`<div class="bar" part="base" role="group" aria-label=${this.label || this.i18n.t("selectionActions")}>
      <span class="count" part="count">${this.i18n.t("selectedCount", { count })}</span>
      <div class="actions"><slot></slot></div>
      <bk-button part="clear" variant="ghost" size="sm" icon="close" label=${this.clearLabel || this.i18n.t("clearSelection")}
        @click=${this.clear}></bk-button>
    </div>`;
  }
}
define("bk-action-bar", BkActionBar);
export {
  BkActionBar
};
//# sourceMappingURL=bk-action-bar.js.map
