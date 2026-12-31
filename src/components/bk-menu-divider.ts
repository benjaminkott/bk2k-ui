import { css } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";

/**
 * A separator line between groups of `<bk-menu-item>`s. Inside a `<bk-menu>` popover, it runs from
 * edge to edge of the panel. In an inline `<bk-menu-list>`, it spans the list.
 *
 * @cssprop --bk-menu-divider-color - Line colour (default --bk-line).
 * @cssprop --bk-menu-divider-margin - Vertical margin (default --bk-space-1).
 *
 * @tag bk-menu-divider
 */
export class BkMenuDivider extends BkElement {
  constructor() {
    super();
    const internals = this.attachInternals();
    internals.role = "separator";
  }

  static styles = [base, css`
    :host {
      display: block; grid-column: 1 / -1; /* spans a grid of tiles */
      height: var(--bk-border-width); margin-block: var(--bk-menu-divider-margin, var(--bk-space-1));
      margin-inline: calc(-1 * var(--_bk-menu-bleed, 0px));
      background: var(--bk-menu-divider-color, var(--bk-line));
    }
    @media (forced-colors: active) { :host { background: CanvasText; } }
  `];
}

define("bk-menu-divider", BkMenuDivider);

declare global {
  interface HTMLElementTagNameMap { "bk-menu-divider": BkMenuDivider; }
}
