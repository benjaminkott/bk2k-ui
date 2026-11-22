import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { BkButton } from "./bk-button.js";

/**
 * A square button that shows only an icon. `label` is required: it is the accessible name and the
 * tooltip. Everything else (variants, sizes, href, pressed, loading, form submit) works as on
 * `<bk-button>`, and so do all --bk-button-* tokens.
 *
 * Defaults to the `ghost` variant, the usual look for toolbars and card actions where only icons
 * sit. In a row with labelled buttons (page header actions, a dialog footer) give it the variant
 * of its neighbours, usually `outline`: a frameless square next to framed buttons reads as smaller
 * and out of line.
 *
 * @slot - Optional custom icon content instead of `icon`.
 * @csspart control - The native `<button>` or `<a>`.
 * @cssprop --bk-icon-button-radius - Corner radius (default --bk-button-radius).
 * @cssprop --bk-icon-button-focus-offset - Offset of the keyboard focus ring (default --bk-button-focus-offset, else --bk-focus-offset).
 * @cssprop --bk-icon-button-icon-size - Icon size (default from `size`: --bk-control-icon-sm|md|lg).
 *
 * @tag bk-icon-button
 */
export class BkIconButton extends BkButton {
  constructor() {
    super();
    this.variant = "ghost";
  }

  static styles = [...BkButton.styles, css`
    .control { border-radius: var(--bk-icon-button-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md)))); }
    .control:focus-visible { outline-offset: var(--bk-icon-button-focus-offset, var(--bk-button-focus-offset, var(--bk-focus-offset))); }
    bk-icon, ::slotted(*) { --bk-icon-size: var(--bk-icon-button-icon-size, var(--_icon)); }
  `];

  protected get iconOnly() {
    return true;
  }

  protected renderContent() {
    return html`<slot>${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>`;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.label) console.warn("<bk-icon-button> needs a label: it is the accessible name and tooltip.", this);
  }
}

define("bk-icon-button", BkIconButton);

declare global {
  interface HTMLElementTagNameMap { "bk-icon-button": BkIconButton; }
}
