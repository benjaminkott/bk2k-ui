import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { OnlineController } from "../internal/online.js";
import { base } from "../internal/styles.js";
import "./bk-alert.js";
import "../icons/set/check-circle.js";
import "../icons/set/cloud-off.js";
import "../icons/set/warning.js";
import "#bk/i18n/parts/en/components/bk-alert-offline.js";
import "#bk/i18n/parts/de/components/bk-alert-offline.js";
import "#bk/i18n/parts/load/components/bk-alert-offline.js";
class BkAlertOffline extends LitElement {
  static properties = {
    offlineLabel: { attribute: "offline-label" },
    onlineLabel: { attribute: "online-label" },
    back: { state: true }
  };
  i18n = new LocalizeController(this);
  timer = 0;
  connection = new OnlineController(this, (online) => {
    clearTimeout(this.timer);
    this.back = online;
    if (online)
      this.timer = window.setTimeout(() => this.back = false, this.noticeMs());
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
  noticeMs() {
    const probe = document.createElement("span");
    probe.style.cssText = "position: absolute; visibility: hidden";
    this.renderRoot.appendChild(probe);
    probe.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
    const raw = getComputedStyle(probe).transitionDuration;
    probe.remove();
    const n = parseFloat(raw);
    return Number.isFinite(n) && n > 0 ? raw.endsWith("ms") ? n : n * 1e3 : 3e3;
  }
  render() {
    if (this.connection.online && !this.back)
      return nothing;
    const offline = !this.connection.online;
    return html`<bk-alert part="alert" banner live tone=${offline ? "warning" : "success"} icon=${offline ? "cloud-off" : "check-circle"}
      >${offline ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
  }
}
define("bk-alert-offline", BkAlertOffline);
export {
  BkAlertOffline
};
//# sourceMappingURL=bk-alert-offline.js.map
