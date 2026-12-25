import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
import { revealAbove } from "../internal/scroll.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-action-bar.js";
import "#bk/i18n/parts/de/components/bk-action-bar.js";
import "#bk/i18n/parts/load/components/bk-action-bar.js";
// end of texts

/**
 * The bar of actions for a selection: "3 selected", the actions that apply to them, and a button
 * that clears the selection. It shows while `count` is above 0 and hides (with a short fade) at 0.
 *
 * ```html
 * <bk-action-bar count="3">
 *   <bk-button size="sm" icon="download">Download</bk-button>
 *   <bk-button size="sm" tone="danger" icon="delete">Delete</bk-button>
 * </bk-action-bar>
 * ```
 *
 * Role: content with a floating surface, like `<bk-toolbar variant="floating">`. It floats over a
 * collection (a table, a list, a gallery) and has no container. It draws its own small surface on the
 * overlay layer (--bk-layer-overlay-*). The app manages the selection: it sets `count` and listens for `close`.
 *
 * **Placement.** Set `sticky` for a collection that scrolls, and put the bar directly after the collection, in the same
 * parent. The bar then floats in the middle of the bottom edge of the visible area while the collection is there, above
 * the bottom bars of `bk-shell-app`. At the end of the collection it stands under the last row, so it covers nothing for
 * good. Its place is there also at 0: nothing moves when the bar appears or goes. An element that gets the keyboard
 * focus under the bar scrolls out from under it. Without `sticky` the bar does not position itself: place it with the
 * layout of the app, for example in a toolbar.
 *
 * ```html
 * <bk-stack>
 *   <bk-grid min="2xs" role="list">… <bk-image-tile selectable> …</bk-grid>
 *   <bk-action-bar sticky>…</bk-action-bar>
 * </bk-stack>
 * ```
 *
 * **Focus.** The bar takes no focus when it appears. When it goes while the focus is in it, the focus returns to the
 * element that had it before the bar. If your action removes this element (Delete), move the focus yourself, for example
 * to the next item.
 *
 * - The clear button fires `close` (a lifecycle event: no bubbling). The app clears its selection and
 *   sets `count` to 0. The bar does not change `count` itself.
 * - The text "{count} selected" comes from i18n `selectedCount`, with the count formatted by `Intl` in the
 *   element's language. The text is not a live region: `<bk-table selection>` announces the change.
 * - The bar uses a short transition to enter and exit. Reduced motion turns it off (--bk-duration-fast is 0 then).
 *
 * i18n keys: `selectedCount`, `clearSelection` (name of the clear button), `selectionActions` (name of the group).
 *
 * @slot - The actions: `<bk-button>`s (use `size="sm"`, `variant="ghost"` or the default).
 * @csspart base - The surface.
 * @csspart count - The text "{count} selected".
 * @csspart clear - The clear button.
 * @cssprop --bk-action-bar-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-action-bar-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-action-bar-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-action-bar-radius - Corner radius (default --bk-radius-container, else --bk-radius-md).
 * @cssprop --bk-action-bar-padding - Inner padding (default --bk-space-1-5).
 * @cssprop --bk-action-bar-gap - Space between count, actions and clear button (default --bk-space-2).
 * @cssprop --bk-action-bar-fg - Text colour of the count (default --bk-text).
 * @cssprop --bk-action-bar-font-size - Font size of the count (default --bk-type-small).
 * @cssprop --bk-action-bar-backdrop - Backdrop filter, for example var(--bk-glass) with a translucent --bk-action-bar-bg (default none).
 * @cssprop --bk-action-bar-offset - Distance the bar travels while it enters and exits (default --bk-space-2). A `sticky` bar only fades.
 * @cssprop --bk-action-bar-sticky-offset - With `sticky`: distance from the bottom edge of the visible area (default --bk-space-4).
 * @fires {Event} close - The user presses the clear button. Does not bubble. The app clears its selection and sets `count` to 0.
 *
 * @tag bk-action-bar
 * @a11y A `group` with a name (`label`, else the text of the library). It shows the number of selected items as text. The clear button is an icon button with a name. The focus stays on the item when the bar appears, and returns to it when the bar goes.
 */
export class BkActionBar extends LitElement {
  static properties = {
    count: { type: Number, reflect: true, useDefault: true },
    clearLabel: { attribute: "clear-label" },
    label: {},
    sticky: { type: Boolean, reflect: true },
  };

  /** Number of selected items. The bar shows while it is above 0. */
  declare count: number;
  /** Name of the clear button (default i18n `clearSelection`). */
  declare clearLabel: string | undefined;
  /** Name of the group of actions (default i18n `selectionActions`). */
  declare label: string | undefined;
  /** Floats at the bottom edge of the visible area, over the collection before it. It keeps its place at 0, so nothing moves. */
  declare sticky: boolean;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  /** The last count above 0. The bar shows this text while it fades out. */
  private last = 0;
  /** The element that had the focus before the bar. */
  private opener: HTMLElement | null = null;
  /** The parent of a `sticky` bar, observed for the focus of its items. */
  private area: HTMLElement | null = null;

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

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.count > 0) this.last = this.count;
    this.internals.states[this.count > 0 ? "add" : "delete"]("shown");
  }

  protected updated(changed: PropertyValues) {
    if (changed.has("sticky")) this.observeArea();
    if (changed.has("count") && this.count <= 0) void this.returnFocus();
  }

  private observeArea() {
    this.area?.removeEventListener("focusin", this.onAreaFocus);
    this.area = this.sticky && this.isConnected ? this.parentElement : null;
    this.area?.addEventListener("focusin", this.onAreaFocus);
  }

  private onFocusIn = (e: FocusEvent) => {
    const from = e.relatedTarget;
    if (from instanceof HTMLElement && from !== this && !this.contains(from)) this.opener = from;
  };

  /** The bar goes with the focus in it: the element from before gets it back, before the browser drops it. */
  private async returnFocus() {
    const opener = this.opener;
    this.opener = null;
    if (!opener || !this.matches(":focus-within")) return;
    // The app changes its items in the same turn (a tile ends its selection): their new control gets the focus.
    await (opener as HTMLElement & { updateComplete?: Promise<unknown> }).updateComplete;
    if (this.count <= 0 && opener.isConnected && this.matches(":focus-within")) opener.focus({ preventScroll: true });
  }

  /** An item that gets the keyboard focus under the bar scrolls out from under it. */
  private onAreaFocus = (e: FocusEvent) => {
    const item = e.target;
    if (this.count <= 0 || !(item instanceof Element) || this.contains(item) || !item.matches(":focus-visible, :focus-within")) return;
    const focused = e.composedPath()[0];
    if (!(focused instanceof Element) || !focused.matches(":focus-visible")) return;
    requestAnimationFrame(() => {
      if (this.count <= 0 || !this.isConnected || !item.isConnected) return;
      const bar = this.getBoundingClientRect();
      const box = item.getBoundingClientRect();
      // The focus ring of the item keeps the padding of the bar as its distance.
      const gap = parseFloat(getComputedStyle(this.renderRoot.querySelector(".bar")!).paddingTop) || 0;
      if (box.bottom > bar.top - gap && box.top < bar.bottom) revealAbove(item, bar.top - gap);
    });
  };

  private clear() {
    emitLifecycle(this, "close");
  }

  render() {
    // A sticky bar has its height from the start: its place under the collection does not change.
    if (!this.last && !this.sticky) return nothing;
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

declare global {
  interface HTMLElementTagNameMap { "bk-action-bar": BkActionBar; }
}
