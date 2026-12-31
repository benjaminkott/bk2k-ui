import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { OnlineController } from "../internal/online.js";
import { base } from "../internal/styles.js";
import "./bk-alert.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check-circle.js";
import "../icons/set/cloud-off.js";
import "../icons/set/warning.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-alert-offline.js";
import "#bk/i18n/parts/de/components/bk-alert-offline.js";
import "#bk/i18n/parts/load/components/bk-alert-offline.js";
// end of texts

/**
 * The band that says the connection is gone, and that it is back. Put it in the `banner` slot of the app shell, or at
 * the top of a page. It shows nothing while the browser is online.
 *
 * ```html
 * <bk-alert-offline slot="banner"></bk-alert-offline>
 * ```
 *
 * It is a `<bk-alert banner>`. While offline, it shows a warning. Then it shows a short "Back online" notice in the success tone for 3 seconds.
 * A screen reader announces both politely (a live alert). The focus does not move.
 * The band follows `navigator.onLine` through the `online` and `offline` events (`OnlineController`, also exported for your own components).
 * The band says "no network". A failed save still needs its own error.
 *
 * i18n keys: `offline`, `backOnline` (`offline-label` and `online-label` override them).
 *
 * @csspart alert - The `<bk-alert>`.
 * @cssprop --bk-alert-* - The tokens of `<bk-alert>`.
 * @cssprop --bk-alert-offline-notice - How long the "Back online" notice shows (default 3s; a time).
 *
 * @tag bk-alert-offline
 * @a11y A live alert: a screen reader announces the change of the connection politely. The focus does not move.
 */
export class BkAlertOffline extends BkElement {
  static properties = {
    offlineLabel: { attribute: "offline-label" },
    onlineLabel: { attribute: "online-label" },
    back: { state: true },
  };

  /** Text while offline (default: i18n `offline`). */
  declare offlineLabel: string | undefined;
  /** Text of the notice when the connection is back (default: i18n `backOnline`). */
  declare onlineLabel: string | undefined;
  private declare back: boolean;

  private i18n = new LocalizeController(this);
  private timer = 0;
  private connection = new OnlineController(this, (online) => {
    clearTimeout(this.timer);
    this.back = online;
    if (online) this.timer = window.setTimeout(() => (this.back = false), this.noticeMs());
  });

  constructor() {
    super();
    this.back = false;
  }

  static styles = [base, css`:host { display: contents; } :host([hidden]) { display: none; }`];

  disconnectedCallback() {
    super.disconnectedCallback();
    clearTimeout(this.timer);
  }

  /** How long the notice shows: `--bk-alert-offline-notice`, read through a probe (a custom property is always a string). */
  private noticeMs() {
    const probe = document.createElement("span");
    probe.style.cssText = "position: absolute; visibility: hidden";
    this.renderRoot.appendChild(probe);
    probe.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
    const raw = getComputedStyle(probe).transitionDuration;
    probe.remove();
    const n = parseFloat(raw);
    return Number.isFinite(n) && n > 0 ? (raw.endsWith("ms") ? n : n * 1000) : 3000;
  }

  render() {
    if (this.connection.online && !this.back) return nothing;
    const offline = !this.connection.online;
    return html`<bk-alert part="alert" banner live tone=${offline ? "warning" : "success"} icon=${offline ? "cloud-off" : "check-circle"}
      >${offline ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
  }
}

define("bk-alert-offline", BkAlertOffline);

declare global {
  interface HTMLElementTagNameMap { "bk-alert-offline": BkAlertOffline; }
}
