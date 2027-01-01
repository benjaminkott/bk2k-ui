import "./look-DOEVNJBy.js";
import "./state-C5jUTwtS.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./message-BYFkEB6T.js";
import "./common-B4VP6NqQ.js";
import "./parts-BT-EPJbj.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t, tt as s } from "./base-DaKMC_vQ.js";
import "../bk-alert.js";
import "./icons-shared-BTLH2kHh.js";
import "./cloud-off-8UZi3XcK.js";
// dist/internal/online.js
var r = class {
	host;
	onChange;
	online = typeof navigator?.onLine != "boolean" || navigator.onLine;
	constructor(e, o) {
		this.host = e, this.onChange = o, e.addController(this);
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
var l = class extends o {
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
	static styles = [n, i`:host { display: contents; } :host([hidden]) { display: none; }`];
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer);
	}
	noticeMs() {
		let e = document.createElement("span");
		e.style.cssText = "position: absolute; visibility: hidden", this.renderRoot.appendChild(e), e.style.transitionDuration = "var(--bk-alert-offline-notice, 3s)";
		let o = getComputedStyle(e).transitionDuration;
		e.remove();
		let n = parseFloat(o);
		return Number.isFinite(n) && n > 0 ? o.endsWith("ms") ? n : n * 1e3 : 3e3;
	}
	render() {
		if (this.connection.online && !this.back) return s;
		let e = !this.connection.online;
		return a`<bk-alert part="alert" banner live tone=${e ? "warning" : "success"} icon=${e ? "cloud-off" : "check-circle"}
      >${e ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
	}
};
e("bk-alert-offline", l);
export { r as n, l as t };
