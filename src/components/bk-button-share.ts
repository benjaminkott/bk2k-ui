import { LitElement, css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria, type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import type { CopyFailedDetail } from "../clipboard.js";
export type { CopyFailedDetail } from "../clipboard.js";
import { getIcon, registerIcons } from "../icons/registry.js";
import { base, srOnly } from "../internal/styles.js";
import type { ButtonSize, ButtonVariant } from "./bk-button.js";
import "./bk-button.js";
import "./bk-icon.js";
import { mutationObserver, lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/link.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-button-share.js";
import "#bk/i18n/parts/de/components/bk-button-share.js";
import "#bk/i18n/parts/load/components/bk-button-share.js";
// end of texts

if (!getIcon("share")) {
  registerIcons({
    share: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/></svg>',
  });
}

/** Detail of the `share` event. */
export interface ShareDetail {
  /** `native` when the button used the system share sheet, `copy` when it copied the link. */
  method: "native" | "copy";
  url: string;
}

/**
 * A button that shares a link: with the system share sheet where the browser has the Web Share API,
 * else by copying the link. One button, one icon and one label in every app.
 *
 * ```html
 * <bk-button-share heading="Report" url="https://example.com/reports/42"></bk-button-share>
 * <bk-button-share url="https://example.com/reports/42">Share</bk-button-share>
 * ```
 *
 * `heading` is the title and `text` is the description for the share sheet. `url` is the link (default:
 * the address of the page). Where `navigator.share()` is missing or refuses the data, the button
 * copies the URL like `<bk-button-copy>`. Its icon and name change to "Copy link", and after the copy
 * to "Link copied". Screen readers announce this text. If the user closes the share sheet, nothing happens and
 * no event fires. Any other failure of the sheet makes the button copy the link.
 *
 * By default it is an icon button (`variant="ghost"`) with the name from `label`. With text in the default
 * slot it is a labelled button (`variant="outline"`); the button replaces the text with "Copy link" where the
 * browser cannot share. `variant` and `size` work as on `<bk-button>`.
 *
 * i18n keys: `share`, `copyLink`, `linkCopied`. `label`, `copy-label` and `copied-label` override them.
 *
 * @slot - Optional label text; makes it a labelled button.
 * @csspart button - The inner `<bk-button>`.
 * @cssprop --bk-button-share-copied-color - Colour of the check after a copy (default --bk-success-text).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy of the link failed. Bubbles, composed, cancelable. Unless a listener cancels it, a dialog shows the link for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the link.
 * @fires {CustomEvent<ShareDetail>} share - The link is shared or copied; `detail` is `{ method, url }`. Bubbles, composed.
 *
 * @tag bk-button-share
 * @a11y A `<bk-button>` with its keyboard. An icon button uses `label` as its name. Where the button copies the link, a polite live region announces the new state ("Link copied").
 */
export class BkButtonShare extends BkElement implements AriaForwarding {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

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
    labelText: { state: true },
  };

  /** Title for the share sheet. */
  declare heading: string | undefined;
  /** Description for the share sheet. */
  declare text: string | undefined;
  /** The link to share (default: the address of the page). */
  declare url: string | undefined;
  /** Accessible name of the icon button when sharing (default: i18n `share`). */
  declare label: string | undefined;
  /** Name and text where the button copies the link (default: i18n `copyLink`). */
  declare copyLabel: string | undefined;
  /** Name and announcement after the copy (default: i18n `linkCopied`). */
  declare copiedLabel: string | undefined;
  /** Visual weight as on `<bk-button>` (default `ghost` for the icon button, `outline` with a label). */
  declare variant: ButtonVariant | undefined;
  /** Height: `sm`, `md` (default), `lg`. */
  declare size: ButtonSize;
  /** Disables the button. */
  declare disabled: boolean;

  private readonly i18n = new LocalizeController(this);
  private declare labelText: string;
  private observer = mutationObserver(() => this.readLabel());
  private readonly clip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));
  private forwarded: TriggerAria = {};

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

  private readLabel() {
    const text = (lightDom(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
    if (text !== this.labelText) this.labelText = text;
  }

  static styles = [base, srOnly, css`
    :host { display: inline-flex; vertical-align: middle; }
    bk-button.copied { --bk-button-neutral-text: var(--bk-button-share-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-button-share-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `];

  /** The data of the share sheet. */
  private get data(): ShareData {
    const data: ShareData = { url: this.url || location.href };
    if (this.heading) data.title = this.heading;
    if (this.text) data.text = this.text;
    return data;
  }

  /** Whether the browser can open its share sheet for this data. */
  get canShare() {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return false;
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
        emitDetail<ShareDetail>(this, "share", { method: "native", url: data.url! });
        return true;
      } catch (error) {
        // The user closed the sheet: not an error.
        if ((error as DOMException)?.name === "AbortError") return false;
      }
    }
    if (!(await this.clip.copy(data.url!))) return false;
    emitDetail<ShareDetail>(this, "share", { method: "copy", url: data.url! });
    return true;
  }

  /** Used by `<bk-tooltip>`, `<bk-popover>` and `<bk-menu>` (see setTriggerAria). */
  forwardAria(aria: TriggerAria) {
    this.forwarded = { ...this.forwarded, ...aria };
    this.updateComplete.then(() => {
      const b = this.button;
      if (b) setTriggerAria(b, aria);
    });
  }

  private get button() {
    return this.renderRoot?.querySelector<HTMLElement>("[part=button]") ?? null;
  }

  protected updated() {
    const b = this.button;
    if (b && Object.keys(this.forwarded).length) setTriggerAria(b, this.forwarded);
  }

  private onClick() {
    if (!this.disabled) void this.share();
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

declare global {
  interface HTMLElementTagNameMap { "bk-button-share": BkButtonShare; }
}
