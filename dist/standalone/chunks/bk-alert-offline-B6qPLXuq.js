import "./look-DOEVNJBy.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./message-BldIWeul.js";
import "./common-DByvcmBg.js";
import "./parts-wdcVs4U-.js";
import { X as e, _ as s, at as n, c, lt as i, nt as a, q as o, t } from "./base-BHYrK8c5.js";
import "../bk-alert.js";
import "./icons-shared-D12Y9uf9.js";
import "./cloud-off-hsOVZ-wI.js";
// dist/internal/online.js
var r = class {
	host;
	onChange;
	online = typeof navigator?.onLine != "boolean" || navigator.onLine;
	constructor(e, s) {
		this.host = e, this.onChange = s, e.addController(this);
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
// dist/i18n/parts/en/components/bk-alert-offline.js
c("en", "components/bk-alert-offline", {
	backOnline: "Back online",
	offline: "You are offline. The app saves your changes when the connection is back."
});
// dist/components/bk-alert-offline.js
var l = class extends e {
	static properties = {
		offlineLabel: { attribute: "offline-label" },
		onlineLabel: { attribute: "online-label" },
		back: { state: !0 }
	};
	i18n = new t(this);
	timer = 0;
	connection = new r(this, (e) => {
		clearTimeout(this.timer), this.back = e, e && (this.timer = window.setTimeout(() => this.back = !1, this.noticeMs()));
	});
	constructor() {
		super(), this.back = !1;
	}
	static styles = [s, i`:host { display: contents; } :host([hidden]) { display: none; }`];
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer);
	}
	noticeMs() {
		let e = document.createElement("span");
		e.style.cssText = "position: absolute; visibility: hidden", this.renderRoot.appendChild(e), e.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
		let s = getComputedStyle(e).transitionDuration;
		e.remove();
		let n = parseFloat(s);
		return Number.isFinite(n) && n > 0 ? s.endsWith("ms") ? n : n * 1e3 : 3e3;
	}
	render() {
		if (this.connection.online && !this.back) return a;
		let e = !this.connection.online;
		return n`<bk-alert part="alert" banner live tone=${e ? "warning" : "success"} icon=${e ? "cloud-off" : "check-circle"}
      >${e ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
	}
};
o("bk-alert-offline", l);
export { r as n, l as t };
