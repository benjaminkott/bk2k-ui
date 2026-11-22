import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { BkButton } from "./bk-button.js";

/**
 * A square button that shows only an icon. `label` is required: it is the accessible name and the
 * tooltip. The exception is a button with an avatar (see below). Everything else (variants, sizes, href, pressed, loading, form submit) works as on
 * `<bk-button>`, and so do all --bk-button-* tokens.
 *
 * Defaults to the `ghost` variant, the usual look for toolbars and card actions where only icons
 * sit. In a row with labelled buttons (page header actions, a dialog footer) give it the variant
 * of its neighbours, usually `outline`: a frameless square next to framed buttons reads as smaller
 * and out of line.
 *
 * A `<bk-avatar>` in the slot makes it the trigger of an account menu: the avatar fills the button,
 * and the button takes its round shape, so hover and the focus ring follow the avatar. The avatar
 * names the button ("Alex Rivera"): leave `label` out and do not make the avatar `decorative`. A
 * label must hold the text that the button shows, and the initials are not in "Account".
 *
 * ```html
 * <bk-menu placement="bottom-end">
 *   <bk-icon-button slot="trigger"><bk-avatar name="Alex Rivera"></bk-avatar></bk-icon-button>
 *   <bk-menu-item icon="logout">Sign out</bk-menu-item>
 * </bk-menu>
 * ```
 *
 * @slot - Optional custom icon content instead of `icon`, or a `<bk-avatar>`.
 * @csspart control - The native `<button>` or `<a>`.
 * @cssprop --bk-icon-button-radius - Corner radius (default --bk-button-radius).
 * @cssprop --bk-icon-button-focus-offset - Offset of the keyboard focus ring (default --bk-button-focus-offset, else --bk-focus-offset).
 * @cssprop --bk-icon-button-icon-size - Icon size (default from `size`: --bk-control-icon-sm|md|lg).
 * @cssprop --bk-icon-button-avatar-inset - Space between the edge of the button and an avatar in it (default --bk-space-0).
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
    /* An avatar is the face of the button: it fills the button, whatever its own size says, and a round one makes the button round. */
    :host { --_bk-icon-button-avatar: calc(var(--_h) - 2 * var(--bk-icon-button-avatar-inset, var(--bk-space-0))); }
    ::slotted(bk-avatar) { --bk-avatar-size: var(--_bk-icon-button-avatar); }
    :host(:state(round)) .control { border-radius: var(--bk-icon-button-radius, var(--bk-radius-full)); }
  `];

  protected get iconOnly() {
    return true;
  }

  /** A round avatar in the slot makes the button round. */
  private onSlot(e: Event) {
    const avatar = (e.target as HTMLSlotElement).assignedElements().find((el) => el.localName === "bk-avatar");
    this.internals.states[avatar && avatar.getAttribute("shape") !== "square" ? "add" : "delete"]("round");
  }

  protected renderContent() {
    return html`<slot @slotchange=${this.onSlot}>${this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>`;
  }

  connectedCallback() {
    super.connectedCallback();
    // An avatar with a name names the button.
    if (!this.label && !this.querySelector(":scope > bk-avatar[name]:not([decorative])")) console.warn("<bk-icon-button> needs a label: it is the accessible name and tooltip.", this);
  }
}

define("bk-icon-button", BkIconButton);

declare global {
  interface HTMLElementTagNameMap { "bk-icon-button": BkIconButton; }
}
