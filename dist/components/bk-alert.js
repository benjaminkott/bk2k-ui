import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { dismissMessage, messageHeading, messageIcon, messageStyles, messageTemplate } from "../internal/message.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-icon-button.js";
const TONE_KEYS = { neutral: "alertInfo", accent: "alertInfo", info: "alertInfo", success: "alertSuccess", warning: "alertWarning", danger: "alertDanger", attention: "alertAttention" };
/**
 * An inline message about the page or a section: maintenance notices, quota warnings, errors
 * that need action. For results of a user action use `toast()`; for decisions use `<bk-dialog>`.
 *
 * Static by default (read in document order). Set `live` when the alert is inserted or changed
 * at runtime and should be announced (danger → assertive, others → polite).
 *
 * `variant="soft"` tints the whole box in the tone (background and border), for a message that must
 * stand out from the content around it (an error in a conversation). The default box is the raised
 * layer; there the tone shows in the icon.
 *
 * The heading is plain bold text by default, since most alerts sit inside content whose outline
 * they shouldn't change; set `level` (1-6) to expose it as a heading of that level.
 *
 * i18n keys: dismiss, alertInfo, alertSuccess, alertWarning, alertDanger (screen-reader prefix).
 *
 * @tag bk-alert
 * @slot - Message.
 * @slot heading - Rich heading instead of `heading`.
 * @slot icon - Custom icon.
 * @slot actions - Buttons or links.
 * @csspart base - The box.
 * @csspart icon - The icon.
 * @csspart heading - The heading.
 * @csspart message - The message.
 * @csspart close - The dismiss button.
 * @cssprop --bk-alert-radius - Corner radius (default --bk-radius-lg; banner: 0).
 * @cssprop --bk-alert-padding - Inner padding (default --bk-space-3 --bk-space-4).
 * @cssprop --bk-alert-gap - Gap between icon, content and close button (default --bk-space-3).
 * @cssprop --bk-alert-content-gap - Gap between heading, message and actions (default --bk-space-1).
 * @cssprop --bk-alert-bg - Background (default --bk-layer-raised-bg; the tone shows in the icon; soft: --bk-{tone}-soft).
 * @cssprop --bk-alert-border - Border colour (default --bk-layer-border; soft: the tone's text colour at 30%).
 * @cssprop --bk-alert-fg - Text colour (default --bk-text).
 * @cssprop --bk-alert-icon-color - Icon colour (default --bk-{tone}-text).
 * @fires close - After it was dismissed (the element hides itself). Does not bubble. Cancelable via `cancel`.
 * @fires cancel - Before dismissing; cancelable to keep it. Does not bubble.
 */
export class BkAlert extends LitElement {
    static properties = {
        tone: { reflect: true },
        variant: { reflect: true },
        heading: {},
        level: { type: Number },
        icon: {},
        dismissible: { type: Boolean, reflect: true },
        banner: { type: Boolean, reflect: true },
        live: { type: Boolean, reflect: true },
        dismissLabel: { attribute: "dismiss-label" },
    };
    i18n = new LocalizeController(this);
    slots = new SlotController(this);
    constructor() {
        super();
        this.tone = "info";
        this.variant = "plain";
        this.heading = "";
        this.dismissible = false;
        this.banner = false;
        this.live = false;
        this.dismissLabel = "";
    }
    static styles = [base, srOnly, messageStyles, css `
    :host {
      display: block;
      --_msg-gap: var(--bk-alert-gap, var(--bk-space-3));
      --_msg-content-gap: var(--bk-alert-content-gap, var(--bk-space-1));
      --_msg-icon-color: var(--bk-alert-icon-color, var(--_tone-text));
    }
    .box {
      padding: var(--bk-alert-padding, var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-alert-bg, var(--bk-layer-raised-bg)); color: var(--bk-alert-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-alert-border, var(--bk-layer-border));
      border-radius: var(--bk-alert-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      font-size: var(--bk-type-body); line-height: var(--bk-leading-body);
    }
    :host([variant="soft"]) .box {
      background: var(--bk-alert-bg, var(--_tone-soft));
      border-color: var(--bk-alert-border, color-mix(in oklab, var(--_tone-text) 30%, transparent));
    }
    :host([banner]) .box { border-radius: var(--bk-alert-radius, 0); border-inline: 0; }
    .actions { margin-top: var(--bk-space-1); }
    .close { margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-1)) 0; }
    @media (forced-colors: active) { .box { border: var(--bk-border-width) solid CanvasText; } }
  `];
    willUpdate(changed) {
        if (changed.has("live") || changed.has("tone")) {
            if (this.live)
                this.setAttribute("role", this.tone === "danger" ? "alert" : "status");
            else
                this.removeAttribute("role");
        }
    }
    /** Dismisses like the close button: `cancel` (cancelable), then hides and fires `close`. */
    dismiss() {
        dismissMessage(this);
    }
    render() {
        return messageTemplate({
            icon: messageIcon(this.tone, this.icon),
            heading: messageHeading(this.heading, this.level),
            prefix: this.i18n.t(TONE_KEYS[this.tone]),
            actions: "below",
            hasActions: this.slots.has("actions"),
            close: this.dismissible ? html `<bk-icon-button class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-icon-button>` : nothing,
        });
    }
}
define("bk-alert", BkAlert);
//# sourceMappingURL=bk-alert.js.map