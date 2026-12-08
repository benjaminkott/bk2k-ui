import "./tokens-oFJsUuMP.js";
import "./announcer-6tMlCOq1.js";
import "./events-CslF_ewR.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./registry-BTiSxoP0.js";
import "./error-BWRRZUg8.js";
import "./info-DxwIeCXS.js";
import "./notifications-BeOyqamh.js";
import "./message-T-CB1ZA7.js";
import "./slots-DualW99_.js";
import "./state-D6tbJjnn.js";
import "./bk-icon-CebgjnQr.js";
import "./if-defined-z_20pBRr.js";
import "./link-B4wBIz9J.js";
import "./loading-B37QBUkv.js";
import "./anchor-CNX3nt2F.js";
import "./../bk-spinner.js";
import "./resolve-length-CoBb_GtV.js";
import "./shortcuts-D7-yA44n.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./label-cokyRPHN.js";
import "./../bk-button.js";
import "./own-text-mpZVnMyX.js";
import "./close-CcDDKPf9.js";
import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./define-CbD8c8_C.js";
import { c as a, l as o, t as s } from "./i18n-C25ICsGB.js";
import { t as c } from "./styles-3vLLuSM_.js";
import "../bk-alert.js";
import "./check-circle-DYcaKS5n.js";
import "./cloud-off-BFlzj1wG.js";
import "./warning-BxRrPipZ.js";
// dist/internal/online.js
var l = class {
	host;
	onChange;
	online = typeof navigator?.onLine != "boolean" || navigator.onLine;
	constructor(e, t) {
		this.host = e, this.onChange = t, e.addController(this);
	}
	hostConnected() {
		this.set(navigator.onLine), window.addEventListener("online", this.up), window.addEventListener("offline", this.down);
	}
	hostDisconnected() {
		window.removeEventListener("online", this.up), window.removeEventListener("offline", this.down);
	}
	up = () => this.set(!0);
	down = () => this.set(!1);
	set(e) {
		e !== this.online && (this.online = e, this.onChange?.(e), this.host.requestUpdate());
	}
};
// dist/i18n/parts/load/components/bk-alert-offline.js
o("en", "components/bk-alert-offline", {
	backOnline: "Back online",
	offline: "You are offline. The app saves your changes when the connection is back."
}), a("components/bk-alert-offline", { de: () => import("./bk-alert-offline-himEUPo9.js") });
// dist/components/bk-alert-offline.js
var u = class extends n {
	static properties = {
		offlineLabel: { attribute: "offline-label" },
		onlineLabel: { attribute: "online-label" },
		back: { state: !0 }
	};
	i18n = new s(this);
	timer = 0;
	connection = new l(this, (e) => {
		clearTimeout(this.timer), this.back = e, e && (this.timer = window.setTimeout(() => this.back = !1, this.noticeMs()));
	});
	constructor() {
		super(), this.back = !1;
	}
	static styles = [c, r`:host { display: contents; } :host([hidden]) { display: none; }`];
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer);
	}
	noticeMs() {
		let e = document.createElement("span");
		e.style.cssText = "position: absolute; visibility: hidden", this.renderRoot.appendChild(e), e.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
		let t = getComputedStyle(e).transitionDuration;
		e.remove();
		let n = parseFloat(t);
		return Number.isFinite(n) && n > 0 ? t.endsWith("ms") ? n : n * 1e3 : 3e3;
	}
	render() {
		if (this.connection.online && !this.back) return t;
		let n = !this.connection.online;
		return e`<bk-alert part="alert" banner live tone=${n ? "warning" : "success"} icon=${n ? "cloud-off" : "check-circle"}
      >${n ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
	}
};
i("bk-alert-offline", u);
export { l as n, u as t };
