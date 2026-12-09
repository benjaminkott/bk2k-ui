import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import { mutationObserver, lightDom } from "../internal/server.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
import "#bk/i18n/parts/en/components/bk-button-copy.js";
import "#bk/i18n/parts/de/components/bk-button-copy.js";
import "#bk/i18n/parts/load/components/bk-button-copy.js";
class BkButtonCopy extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    value: {},
    htmlFor: { attribute: "for" },
    label: {},
    copiedLabel: { attribute: "copied-label" },
    failedLabel: { attribute: "failed-label" },
    variant: { reflect: true },
    tone: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    labelText: { state: true }
  };
  i18n = new LocalizeController(this);
  observer = mutationObserver(() => this.readLabel());
  clip = new CopyController(this, void 0, (error, text) => emitDetail(this, "copyfailed", { error, text }, true));
  forwarded = {};
  constructor() {
    super();
    this.size = "md";
    this.tone = "neutral";
    this.disabled = false;
    this.labelText = "";
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.readLabel();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  readLabel() {
    const text = (lightDom(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text !== this.labelText)
      this.labelText = text;
  }
  static styles = [base, srOnly, css`
    :host { display: inline-flex; vertical-align: middle; }
    /* After a copy the check (and only the check) takes the success colour. */
    bk-button.copied { --bk-button-neutral-text: var(--bk-button-copy-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-button-copy-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `];
  /** Whether the check shows (a copy succeeded in the last two seconds). */
  get copied() {
    return this.clip.copied;
  }
  /** Whether the error mark shows (a copy failed in the last two seconds). */
  get failed() {
    return this.clip.failed;
  }
  /** The text a click copies now. */
  get text() {
    if (this.value != null)
      return this.value;
    const valueOf = (el) => {
      if (!el)
        return void 0;
      const v = el.value;
      return typeof v === "string" ? v : void 0;
    };
    if (this.htmlFor) {
      const root = this.getRootNode();
      const el = root.getElementById?.(this.htmlFor) ?? null;
      return el ? valueOf(el) ?? (el.textContent ?? "").trim() : "";
    }
    return valueOf(this.parentElement) ?? "";
  }
  /**
   * Copies `text` (or the text a click copies), after a cancelable `copy` event. Resolves `true`
   * when something was copied.
   */
  async copy(text = this.text) {
    const data = new DataTransfer();
    const event = new ClipboardEvent("copy", { bubbles: true, composed: true, cancelable: true, clipboardData: data });
    if (!this.dispatchEvent(event)) {
      text = (event.clipboardData ?? data).getData("text/plain");
      if (!text)
        return false;
    }
    return this.clip.copy(text);
  }
  /** Used by `<bk-tooltip>`, `<bk-popover>` and `<bk-menu>` (see setTriggerAria). */
  forwardAria(aria) {
    this.forwarded = { ...this.forwarded, ...aria };
    this.updateComplete.then(() => {
      const b = this.button;
      if (b)
        setTriggerAria(b, aria);
    });
  }
  get button() {
    return this.renderRoot?.querySelector("[part=button]") ?? null;
  }
  updated() {
    const b = this.button;
    if (b && Object.keys(this.forwarded).length)
      setTriggerAria(b, this.forwarded);
  }
  onClick() {
    if (!this.disabled)
      this.copy();
  }
  render() {
    const copied = this.clip.copied;
    const failed = this.clip.failed;
    const copiedText = this.copiedLabel || this.i18n.t("copied");
    const failedText = this.failedLabel || this.i18n.t("copyFailed");
    const icon = failed ? "error" : copied ? "check" : "copy";
    const tone = failed ? "danger" : this.tone;
    const cls = failed ? "failed" : copied ? "copied" : "";
    const live = html`<span class="sr-only" aria-live="polite">${failed ? failedText : copied ? copiedText : ""}</span>`;
    if (this.labelText) {
      return html`<bk-button part="button" class=${cls} variant=${this.variant ?? "outline"} tone=${tone} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${icon}></bk-icon>
          ${failed ? failedText : copied ? copiedText : this.labelText}
        </bk-button>${live}`;
    }
    return html`<bk-button part="button" class=${cls} variant=${this.variant ?? "ghost"} tone=${tone} size=${this.size}
        icon=${icon} label=${failed ? failedText : copied ? copiedText : this.label || this.i18n.t("copy")} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${live}`;
  }
}
define("bk-button-copy", BkButtonCopy);
export {
  BkButtonCopy
};
//# sourceMappingURL=bk-button-copy.js.map
