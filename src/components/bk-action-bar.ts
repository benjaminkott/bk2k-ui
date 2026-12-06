import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { emitLifecycle } from "../internal/events.js";
import { LocalizeController } from "../i18n.js";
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
 * collection (a table, a list) and has no container. It draws its own small surface on the
 * overlay layer (--bk-layer-overlay-*). Place it with the layout of the app (a positioned stage, a
 * sticky footer). The bar does not position itself. The app manages the selection: it sets `count`
 * and listens for `close`.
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
 * @cssprop --bk-action-bar-offset - Distance the bar travels while it enters and exits (default --bk-space-2).
 * @fires {Event} close - The user presses the clear button. Does not bubble. The app clears its selection and sets `count` to 0.
 *
 * @tag bk-action-bar
 * @a11y A `group` with a name (`label`, else the text of the library). It shows the number of selected items as text. The clear button is an icon button with a name.
 */
export class BkActionBar extends LitElement {
  static properties = {
    count: { type: Number, reflect: true, useDefault: true },
    clearLabel: { attribute: "clear-label" },
    label: {},
  };

  /** Number of selected items. The bar shows while it is above 0. */
  declare count: number;
  /** Name of the clear button (default i18n `clearSelection`). */
  declare clearLabel: string | undefined;
  /** Name of the group of actions (default i18n `selectionActions`). */
  declare label: string | undefined;

  private i18n = new LocalizeController(this);
  private internals = this.attachInternals();
  /** The last count above 0. The bar shows this text while it fades out. */
  private last = 0;

  constructor() {
    super();
    this.count = 0;
  }

  static styles = [base, css`
    :host {
      display: none; max-inline-size: 100%; vertical-align: middle;
      opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2));
      transition: opacity var(--bk-duration-fast), translate var(--bk-duration-fast), display var(--bk-duration-fast) allow-discrete;
    }
    :host(:state(shown)) { display: inline-block; opacity: 1; translate: 0 0; }
    @starting-style { :host(:state(shown)) { opacity: 0; translate: 0 var(--bk-action-bar-offset, var(--bk-space-2)); } }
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

  private clear() {
    emitLifecycle(this, "close");
  }

  render() {
    if (!this.last) return nothing;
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
