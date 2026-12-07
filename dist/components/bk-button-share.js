import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { getIcon, registerIcons } from "../icons/registry.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import { mutationObserver, lightDom } from "../internal/server.js";
import "../icons/set/check.js";
import "../icons/set/link.js";
import "#bk/i18n/parts/en/components/bk-button-share.js";
import "#bk/i18n/parts/de/components/bk-button-share.js";
import "#bk/i18n/parts/load/components/bk-button-share.js";
if (!getIcon("share")) {
  registerIcons({
    share: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>'
  });
}
class BkButtonShare extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    heading: {},
    text: {},
    url: {},
    label: {},
    copyLabel: { attribute: "copy-label" },
    copiedLabel: { attribute: "copied-label" },
    variant: { reflect: true },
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
    bk-button.copied { --bk-button-neutral-text: var(--bk-button-share-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-button-share-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `];
  /** The data of the share sheet. */
  get data() {
    const data = { url: this.url || location.href };
    if (this.heading)
      data.title = this.heading;
    if (this.text)
      data.text = this.text;
    return data;
  }
  /** Whether the browser can open its share sheet for this data. */
  get canShare() {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function")
      return false;
    return typeof navigator.canShare === "function" ? navigator.canShare(this.data) : true;
  }
  /** Whether the check shows (the link was copied in the last two seconds). */
  get copied() {
    return this.clip.copied;
  }
  /**
   * Shares the link: the share sheet where the browser has one, else it copies the URL. Resolves
   * `true` when the link was shared or copied, `false` when the user closed the sheet or the copy failed.
   */
  async share() {
    const data = this.data;
    if (this.canShare) {
      try {
        await navigator.share(data);
        emitDetail(this, "share", { method: "native", url: data.url });
        return true;
      } catch (error) {
        if (error?.name === "AbortError")
          return false;
      }
    }
    if (!await this.clip.copy(data.url))
      return false;
    emitDetail(this, "share", { method: "copy", url: data.url });
    return true;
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
      void this.share();
  }
  render() {
    const copied = this.clip.copied;
    const sheet = this.canShare;
    const copiedText = this.copiedLabel || this.i18n.t("linkCopied");
    const copyText = this.copyLabel || this.i18n.t("copyLink");
    const name = sheet ? this.label || this.i18n.t("share") : copyText;
    const icon = copied ? "check" : sheet ? "share" : "link";
    const live = html`<span class="sr-only" aria-live="polite">${copied ? copiedText : ""}</span>`;
    if (this.labelText) {
      return html`<bk-button part="button" class=${copied ? "copied" : ""} variant=${this.variant ?? "outline"} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${icon}></bk-icon>
          ${copied ? copiedText : sheet ? this.labelText : copyText}
        </bk-button>${live}`;
    }
    return html`<bk-button part="button" class=${copied ? "copied" : ""} variant=${this.variant ?? "ghost"} size=${this.size}
        icon=${icon} label=${copied ? copiedText : name} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${live}`;
  }
}
define("bk-button-share", BkButtonShare);
export {
  BkButtonShare
};
//# sourceMappingURL=bk-button-share.js.map
