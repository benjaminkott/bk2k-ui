import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { dismissMessage, messageHeading, messageIcon, messageStyles, messageTemplate, type MessageTone } from "../internal/message.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-button.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/close.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-toast.js";
import "#bk/i18n/parts/de/components/bk-toast.js";
import "#bk/i18n/parts/load/components/bk-toast.js";
// end of texts

export type ToastTone = MessageTone;

/**
 * One notification: icon, optional heading, message, actions and a dismiss button.
 *
 * Content, not a container: it draws no surface, so the element that contains it supplies the frame. `<bk-toast-group>` (and so
 * `toast()`) shows each toast on an overlay surface in the corner of the screen. Inline it can be in
 * a `<bk-surface>`, a notification list or a side panel.
 *
 * ```html
 * <bk-surface layer="overlay" padding="sm">
 *   <bk-toast tone="success" heading="Published" dismissible>
 *     The project is live.
 *     <bk-button slot="actions" size="sm" variant="ghost">View</bk-button>
 *   </bk-toast>
 * </bk-surface>
 * ```
 *
 * The heading is plain bold text by default; set `level` (1-6) to expose it as a heading of that
 * level, for example in a notification list.
 *
 * The toast itself is static (not a live region): `<bk-toast-group>` announces its toasts through its
 * own live regions. Dismissing fires a cancelable `cancel`, then hides the element and fires
 * `close` (like `<bk-alert>`). A host can cancel `cancel` to run its own exit animation.
 *
 * i18n keys: `dismiss` (name of the dismiss button; `dismiss-label` overrides it).
 *
 * @tag bk-toast
 * @slot - The message.
 * @slot heading - Rich heading instead of `heading`.
 * @slot icon - Custom icon instead of the tone's.
 * @slot actions - Actions, for example a small ghost `<bk-button>` (Undo, Retry, View). They are at the end of the row,
 *   and below the text when the text does not fit on one line beside them. Actions that do not fit on one line wrap;
 *   each line ends at the end of the toast.
 * @csspart base - The row of icon, text and actions.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart message - The message.
 * @csspart close - The dismiss button.
 * @cssprop --bk-toast-fg - Text colour (default --bk-text).
 * @cssprop --bk-toast-message-color - Message colour under a heading (default --bk-text-muted).
 * @cssprop --bk-toast-icon-color - Icon colour (default --bk-{tone}-text; neutral --bk-text-muted).
 * @cssprop --bk-toast-gap - Space between icon, text and actions (default --bk-space-3).
 * @cssprop --bk-toast-content-gap - Space between heading and message (default --bk-space-0).
 * @fires {Event} cancel - Before the toast is dismissed. Cancel it to keep the toast (or to animate it out yourself). Does not bubble.
 * @fires {Event} close - After the toast hides. Does not bubble.
 * @a11y Static content, not a live region: the `<bk-toast-group>` announces its toasts. `heading` is a heading of `level`. The dismiss button has a name.
 */
export class BkToast extends BkElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    icon: {},
    dismissible: { type: Boolean, reflect: true },
    dismissLabel: { attribute: "dismiss-label" },
  };

  /** `neutral` (default), `accent`, `info`, `success`, `warning`, `danger`, `attention`: icon and its colour. */
  declare tone: ToastTone;
  /** Bold first line; use the `heading` slot for rich markup. */
  declare heading: string;
  /** Exposes `heading` as a heading of this level (1-6). Unset (default): plain bold text. */
  declare level: 1 | 2 | 3 | 4 | 5 | 6 | undefined;
  /** Icon name; `none` hides the icon. Default per tone. */
  declare icon: string | undefined;
  /** Shows a dismiss button. */
  declare dismissible: boolean;
  /** Accessible name of the dismiss button (default: i18n `dismiss`). */
  declare dismissLabel: string;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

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
      boxClass: this.heading || this.slots.has("heading") ? "has-heading" : "",
    });
  }
}

define("bk-toast", BkToast);

declare global {
  interface HTMLElementTagNameMap { "bk-toast": BkToast; }
}
