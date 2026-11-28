import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { BkButton } from "./bk-button.js";

/**
 * Deprecated: use `<bk-button>`. A button with an icon and no text is a square icon button, and a
 * `<bk-avatar>` alone in its slot makes the avatar trigger: `<bk-button icon="x" label="Close" variant="ghost">`.
 *
 * This element stays for one release so apps can move. It is a `<bk-button>` that is always
 * icon-only and defaults to the `ghost` variant. It logs a warning once.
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
let warned = false;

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
    if (!warned) console.warn('<bk-icon-button> is deprecated: use <bk-button icon="…" label="…" variant="ghost">.', this);
    warned = true;
  }
}

define("bk-icon-button", BkIconButton);

declare global {
  interface HTMLElementTagNameMap { "bk-icon-button": BkIconButton; }
}
