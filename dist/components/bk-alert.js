import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { mutationObserver } from "../internal/server.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { dismissMessage, messageHeading, messageIcon, messageStyles, messageTemplate } from "../internal/message.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-button.js";
import { ownText } from "../internal/own-text.js";
import "../icons/set/close.js";
import "#bk/i18n/parts/en/components/bk-alert.js";
import "#bk/i18n/parts/de/components/bk-alert.js";
const TONE_KEYS = { neutral: "alertInfo", accent: "alertInfo", info: "alertInfo", success: "alertSuccess", warning: "alertWarning", danger: "alertDanger", attention: "alertAttention" };
class BkAlert extends BkElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    icon: {},
    dismissible: { type: Boolean, reflect: true },
    banner: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
    dismissLabel: { attribute: "dismiss-label" },
    persistKey: { attribute: "persist-key" }
  };
  i18n = new LocalizeController(this);
  internals = this.attachInternals();
  slots = new SlotController(this);
  dismissed = new StateController(this, () => this.persistKey && `alert:${this.persistKey}`, {
    onChange: (v) => {
      if (v)
        this.hidden = true;
    }
  });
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
  static styles = [base, srOnly, messageStyles, css`
    :host {
      display: block;
      --_bk-msg-gap: var(--bk-alert-gap, var(--bk-space-3));
      --_bk-msg-content-gap: var(--bk-alert-content-gap, var(--bk-space-1));
      --_bk-msg-icon-color: var(--bk-alert-icon-color, var(--_bk-message-tone-text));
    }
    .box {
      padding: var(--bk-alert-padding, var(--bk-space-3) var(--bk-space-4));
      background: var(--bk-alert-bg, var(--bk-layer-raised-bg)); color: var(--bk-alert-fg, var(--bk-text));
      border: var(--bk-border-width) solid var(--bk-alert-border, var(--bk-layer-border));
      border-radius: var(--bk-alert-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    :host([variant="soft"]) .box {
      background: var(--bk-alert-bg, var(--_bk-message-tone-soft));
      border-color: var(--bk-alert-border, color-mix(in oklab, var(--_bk-message-tone-text) 30%, transparent));
    }
    /* A status in the line: no box, the text in the tone. The tokens of the box still apply. */
    :host([variant="inline"]) { display: inline-block; vertical-align: top; --_bk-msg-gap: var(--bk-alert-gap, var(--bk-space-1-5)); }
    :host([variant="inline"]) .box {
      padding: var(--bk-alert-padding, 0); background: var(--bk-alert-bg, none); border: 0; border-radius: 0;
      color: var(--bk-alert-fg, var(--_bk-message-tone-text));
    }
    :host([banner]) .box { border-radius: var(--bk-alert-radius, 0); border-inline: 0; }
    :host(:focus) { outline: none; }
    :host(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The actions are at the end of the text while both fit on one line, else below it. A small button there is centred on
       the first line and does not make the box higher: it is taller than the line by --_bk-alert-rise on each side. */
    .content {
      --_bk-alert-rise: max(0px, calc((var(--bk-control-sm) - 1lh) / 2));
      display: flex; flex-wrap: wrap; align-items: flex-start; column-gap: var(--bk-space-4);
      row-gap: calc(var(--_bk-msg-content-gap) + var(--bk-space-1) + var(--_bk-alert-rise));
    }
    .text { flex: 1 1 auto; }
    .actions { margin-block: calc(-1 * var(--_bk-alert-rise)); }
    .close { margin: calc(-1 * var(--bk-space-1)) calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-1)) 0; }
    @media (forced-colors: active) { :host(:not([variant="inline"])) .box { border: var(--bk-border-width) solid CanvasText; } }
  `];
  mutations;
  announceTimer = 0;
  lastText = "";
  connectedCallback() {
    super.connectedCallback();
    this.mutations = mutationObserver(() => this.queueAnnounce());
    this.mutations.observe(this, { childList: true, characterData: true, subtree: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.mutations?.disconnect();
    clearTimeout(this.announceTimer);
  }
  /** One announcement for a burst of changes (the text of a message often changes in several steps). */
  queueAnnounce() {
    if (!this.live)
      return;
    clearTimeout(this.announceTimer);
    this.announceTimer = window.setTimeout(() => {
      const body = (this.querySelector("[slot=heading]")?.textContent ?? "") + " " + ownText(this, " ");
      const parts = [this.heading, body.replace(/\s+/g, " ").trim()].filter(Boolean);
      const text = parts.length ? [this.i18n.t(TONE_KEYS[this.tone]), ...parts].join(": ") : "";
      if (!text)
        this.lastText = "";
      if (text === this.lastText)
        return;
      this.lastText = text;
      announce(text, { assertive: this.tone === "danger", source: this });
    }, 100);
  }
  firstUpdated() {
    if (this.autofocus)
      this.takeFocus();
  }
  /** Focus once: a named region with a temporary tab index; both go when the focus leaves. */
  takeFocus() {
    if (this.hasAttribute("tabindex"))
      return;
    const heading = this.heading || this.querySelector("[slot=heading]")?.textContent?.replace(/\s+/g, " ").trim();
    this.internals.role = "region";
    this.internals.ariaLabel = heading || this.i18n.t(TONE_KEYS[this.tone]);
    this.setAttribute("tabindex", "-1");
    this.addEventListener("blur", () => {
      this.removeAttribute("tabindex");
      this.internals.role = null;
      this.internals.ariaLabel = null;
    }, { once: true });
    this.focus({ preventScroll: true });
    this.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("persistKey") && this.dismissed.value)
      this.hidden = true;
  }
  updated(changed) {
    super.updated(changed);
    if (this.live && (changed.has("live") || changed.has("heading") || changed.has("tone")))
      this.queueAnnounce();
  }
  /** Dismisses the alert like the close button: fires `cancel` (cancelable), then hides the alert and fires `close`. */
  dismiss() {
    dismissMessage(this);
    if (this.hidden && this.persistKey)
      this.dismissed.set(true);
  }
  render() {
    return messageTemplate({
      icon: messageIcon(this.tone, this.icon),
      heading: messageHeading(this.heading, this.level),
      prefix: this.i18n.t(TONE_KEYS[this.tone]),
      actions: "below",
      hasActions: this.slots.has("actions"),
      close: this.dismissible ? html`<bk-button variant="ghost" class="close" part="close" icon="close" size="sm"
        label=${this.dismissLabel || this.i18n.t("dismiss")} @click=${() => this.dismiss()}></bk-button>` : nothing
    });
  }
}
define("bk-alert", BkAlert);
export {
  BkAlert
};
//# sourceMappingURL=bk-alert.js.map
