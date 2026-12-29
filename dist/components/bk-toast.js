import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { dismissMessage, messageHeading, messageIcon, messageStyles, messageTemplate } from "../internal/message.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-button.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-toast.js";
import "#bk/i18n/parts/de/components/bk-toast.js";
import "#bk/i18n/parts/load/components/bk-toast.js";
class BkToast extends LitElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    icon: {},
    dismissible: { type: Boolean, reflect: true },
    dismissLabel: { attribute: "dismiss-label" }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    this.tone = "neutral";
    this.heading = "";
    this.dismissible = false;
    this.dismissLabel = "";
  }
  static styles = [base, messageStyles, css`
    :host {
      display: block; color: var(--bk-toast-fg, var(--bk-text));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-tight);
      --_bk-msg-gap: var(--bk-toast-gap, var(--bk-space-3));
      --_bk-msg-content-gap: var(--bk-toast-content-gap, var(--bk-space-0));
      --_bk-msg-icon-color: var(--bk-toast-icon-color, var(--_bk-message-tone-text));
    }
    /* A toast is neutral by default (the shared message styles start with info). */
    :host(:not([tone])) { --_bk-message-tone-soft: var(--bk-surface-2); --_bk-message-tone-text: var(--bk-text-muted); }
    /* The text starts a little lower to line up with the actions; the icon follows it. */
    .content { padding-block-start: var(--bk-space-0); }
    .icon, ::slotted([slot="icon"]) { margin-block-start: calc(var(--bk-space-0) + (1lh - var(--bk-icon-md)) / 2); }
    .box:has(.heading) .icon { margin-block-start: round(calc(var(--bk-space-0) + (var(--bk-line-height-heading) - var(--bk-icon-md)) / 2), 1px); }
    .has-heading .message { font-size: var(--bk-type-small); color: var(--bk-toast-message-color, var(--bk-text-muted)); }
    /* The actions are beside a text that fits on one line. A longer text gets the full width, and the actions go below it. */
    .content { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-3) var(--_bk-msg-gap); }
    .text { flex: 1 1 auto; }
    .actions { flex: none; max-inline-size: 100%; justify-content: flex-end; gap: var(--bk-space-1); margin-block: calc(-1 * var(--bk-space-1)); }
    .actions:not([hidden]) { margin-inline-end: calc(var(--bk-space-1) - var(--_bk-msg-gap)); }
    /* Without a close button, the actions have the same distance from the side as from the bottom. */
    :host(:not([dismissible])) .actions:not([hidden]) { margin-inline-end: calc(-1 * var(--bk-space-1)); }
    .close { flex: none; margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1)) 0; }
  `];
  /** Dismisses like the dismiss button: `cancel` (cancelable), then hides and fires `close`. */
  dismiss() {
    dismissMessage(this);
  }
  render() {
    return messageTemplate({
      icon: messageIcon(this.tone, this.icon),
      heading: messageHeading(this.heading, this.level),
      actions: "end",
      hasActions: this.slots.has("actions"),
      close: this.dismissible ? html`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : nothing,
      boxClass: this.heading || this.slots.has("heading") ? "has-heading" : ""
    });
  }
}
define("bk-toast", BkToast);
export {
  BkToast
};
//# sourceMappingURL=bk-toast.js.map
