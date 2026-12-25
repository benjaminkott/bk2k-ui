import "./tokens-yUStV4Ic.js";
import "./announcer-ChnNRclB.js";
import "./events-CslF_ewR.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BWY8tU_Q.js";
import "./error-CTe8j4Kh.js";
import "./info-oLiVyFm8.js";
import "./notifications-CWHZqF6N.js";
import "./message-BTPzY4sh.js";
import "./slots-Cd1uug7b.js";
import "./state-CaskPMOf.js";
import "./bk-icon-C2e-ppTw.js";
import "./if-defined-Jy3ojgpy.js";
import "./link--LWXu_Hm.js";
import "./loading-Dq5VQUWD.js";
import "./anchor-C2IuVVOp.js";
import "./../bk-spinner.js";
import "./resolve-length-HQYLQhYW.js";
import "./shortcuts-YgZS8YMW.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./label-DmUQDmlB.js";
import "./../bk-button.js";
import "./own-text-mpZVnMyX.js";
import "./close-Bk0WdZF6.js";
import { a, n, t, u } from "./lit-CE6ENMV5.js";
import { t as i } from "./define-C1_30Ewy.js";
import { c, l, t as s } from "./i18n-PfFKELlG.js";
import { t as e } from "./styles-BFPFCrrC.js";
import "../bk-alert.js";
import "./check-circle-BkiyQkao.js";
import "./cloud-off-D9NA1vkR.js";
import "./warning-BcdURHAe.js";
// dist/internal/online.js
var o = class {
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
// dist/i18n/parts/load/components/bk-alert-offline.js
l("en", "components/bk-alert-offline", {
	backOnline: "Back online",
	offline: "You are offline. The app saves your changes when the connection is back."
}), c("components/bk-alert-offline", { de: () => import("./bk-alert-offline-vuCHWQgz.js") });
// dist/components/bk-alert-offline.js
var r = class extends t {
	static properties = {
		offlineLabel: { attribute: "offline-label" },
		onlineLabel: { attribute: "online-label" },
		back: { state: !0 }
	};
	i18n = new s(this);
	timer = 0;
	connection = new o(this, (a) => {
		clearTimeout(this.timer), this.back = a, a && (this.timer = window.setTimeout(() => this.back = !1, this.noticeMs()));
	});
	constructor() {
		super(), this.back = !1;
	}
	static styles = [e, u`:host { display: contents; } :host([hidden]) { display: none; }`];
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer);
	}
	noticeMs() {
		let a = document.createElement("span");
		a.style.cssText = "position: absolute; visibility: hidden", this.renderRoot.appendChild(a), a.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
		let n = getComputedStyle(a).transitionDuration;
		a.remove();
		let t = parseFloat(n);
		return Number.isFinite(t) && t > 0 ? n.endsWith("ms") ? t : t * 1e3 : 3e3;
	}
	render() {
		if (this.connection.online && !this.back) return n;
		let t = !this.connection.online;
		return a`<bk-alert part="alert" banner live tone=${t ? "warning" : "success"} icon=${t ? "cloud-off" : "check-circle"}
      >${t ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
	}
};
i("bk-alert-offline", r);
export { o as n, r as t };
