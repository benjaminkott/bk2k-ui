import { css, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A hairline between zones of a `<bk-nav>`, for example between the main pages and the tools.
 *
 * ```html
 * <bk-nav orientation="horizontal">
 *   <bk-nav-item href="/">Overview</bk-nav-item>
 *   <bk-nav-divider></bk-nav-divider>
 *   <bk-nav-item href="/tools">Tools</bk-nav-item>
 * </bk-nav>
 * ```
 *
 * The nav is a list of links, and a list can only contain list items. So the divider is only
 * decoration. It has no role (`role="none"`) and is hidden from assistive technology. When screen
 * reader users also need names for the zones, use `<bk-nav-group>` with a `label`.
 *
 * In a vertical nav and in the rail the line is horizontal. In a horizontal nav it is upright
 * between the items. Put it directly inside `<bk-nav>`.
 *
 * @cssprop --bk-nav-divider-color - Line colour (default --bk-nav-group-guide, then --bk-line).
 * @cssprop --bk-nav-divider-spacing - Space before and after the line along the nav (default --bk-space-2).
 * @cssprop --bk-nav-divider-inset - Distance of the line ends from the nav edges in a vertical nav (default --bk-space-1).
 * @cssprop --bk-nav-divider-length - Height of the upright line in a horizontal nav (default --bk-icon-md).
 *
 * @tag bk-nav-divider
 */
export class BkNavDivider extends BkElement {
  static properties = {
    horizontal: { type: Boolean },
  };

  /** Upright line in a horizontal nav. Set by `<bk-nav>`; do not set it yourself. */
  declare horizontal: boolean;

  /** The role, the hidden state and the state `horizontal`: the host has only the attributes of the app. */
  private internals = this.attachInternals();

  constructor() {
    super();
    // Decoration only: a role="list" can own list items, nothing else.
    this.internals.role = "none";
    this.internals.ariaHidden = "true";
    this.horizontal = false;
  }

  connectedCallback() {
    super.connectedCallback();
    const nav = this.closest("bk-nav") as (HTMLElement & { horizontal?: boolean }) | null;
    this.horizontal = !!nav?.horizontal;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (this.horizontal) this.internals.states.add("horizontal");
    else this.internals.states.delete("horizontal");
  }

  static styles = [base, css`
    :host {
      display: block; flex: none; align-self: stretch; block-size: var(--bk-border-width);
      margin-block: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-gap, var(--bk-row-spacing)));
      margin-inline: var(--bk-nav-divider-inset, var(--bk-space-1));
      background: var(--bk-nav-divider-color, var(--bk-nav-group-guide, var(--bk-line)));
    }
    :host(:state(horizontal)) {
      inline-size: var(--bk-border-width); block-size: var(--bk-nav-divider-length, var(--bk-icon-md)); align-self: center;
      margin-block: 0;
      margin-inline: calc(var(--bk-nav-divider-spacing, var(--bk-space-2)) - var(--bk-nav-horizontal-gap, var(--bk-space-1)));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
}

define("bk-nav-divider", BkNavDivider);

declare global {
  interface HTMLElementTagNameMap { "bk-nav-divider": BkNavDivider; }
}
