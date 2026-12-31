import "./tokens-B-dk20vn.js";
import "./announcer-ChnNRclB.js";
import "./events-CslF_ewR.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BWY8tU_Q.js";
import "./error-CTe8j4Kh.js";
import "./info-oLiVyFm8.js";
import "./notifications-CWHZqF6N.js";
import "./message-CcHFTzYm.js";
import "./slots-BPZzc_Aq.js";
import "./state-C-udOcvX.js";
import "./bk-icon-CJ2S_vwM.js";
import "./if-defined-Jy3ojgpy.js";
import "./link--LWXu_Hm.js";
import "./layout-C9YVmIWa.js";
import "./loading-DJ3qrupp.js";
import "./resolve-length-CwcuUiH_.js";
import "./anchor-D-2u6MTc.js";
import "./../bk-spinner.js";
import "./shortcuts-CDgliryp.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BFiXnMTZ.js";
import "./label-DmUQDmlB.js";
import "./../bk-button.js";
import "./own-text-mpZVnMyX.js";
import "./close-Bk0WdZF6.js";
import { a, n, u as r } from "./lit-CE6ENMV5.js";
import { i, t } from "./define-DGRS8iyw.js";
import { c, t as o } from "./i18n-B_REup1t.js";
import { t as s } from "./styles-BzahBZEO.js";
import "../bk-alert.js";
import "./check-circle-BkiyQkao.js";
import "./cloud-off-D9NA1vkR.js";
import "./warning-BcdURHAe.js";
// dist/internal/online.js
var e = class {
	host;
	onChange;
	online = typeof navigator?.onLine != "boolean" || navigator.onLine;
	constructor(a, n) {
		this.host = a, this.onChange = n, a.addController(this);
	}
	hostConnected() {
		this.set(navigator.onLine), window.addEventListener("online", this.up), window.addEventListener("offline", this.down);
	}
	hostDisconnected() {
		window.removeEventListener("online", this.up), window.removeEventListener("offline", this.down);
	}
	up = () => this.set(!0);
	down = () => this.set(!1);
	set(a) {
		a !== this.online && (this.online = a, this.onChange?.(a), this.host.requestUpdate());
	}
};
// dist/i18n/parts/en/components/bk-alert-offline.js
c("en", "components/bk-alert-offline", {
	backOnline: "Back online",
	offline: "You are offline. The app saves your changes when the connection is back."
});
// dist/components/bk-alert-offline.js
var l = class extends i {
	static properties = {
		offlineLabel: { attribute: "offline-label" },
		onlineLabel: { attribute: "online-label" },
		back: { state: !0 }
	};
	i18n = new o(this);
	timer = 0;
	connection = new e(this, (a) => {
		clearTimeout(this.timer), this.back = a, a && (this.timer = window.setTimeout(() => this.back = !1, this.noticeMs()));
	});
	constructor() {
		super(), this.back = !1;
	}
	static styles = [s, r`:host { display: contents; } :host([hidden]) { display: none; }`];
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer);
	}
	noticeMs() {
		let a = document.createElement("span");
		a.style.cssText = "position: absolute; visibility: hidden", this.renderRoot.appendChild(a), a.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
		let n = getComputedStyle(a).transitionDuration;
		a.remove();
		let r = parseFloat(n);
		return Number.isFinite(r) && r > 0 ? n.endsWith("ms") ? r : r * 1e3 : 3e3;
	}
	render() {
		if (this.connection.online && !this.back) return n;
		let r = !this.connection.online;
		return a`<bk-alert part="alert" banner live tone=${r ? "warning" : "success"} icon=${r ? "cloud-off" : "check-circle"}
      >${r ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
	}
};
t("bk-alert-offline", l);
export { e as n, l as t };
