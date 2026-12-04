import { g as e, l as t, p as n, t as r, u as i } from "./define-ck1XlDEh.js";
import { t as a } from "./i18n-CW5us3ys.js";
import { t as o } from "./styles-BeN4emrq.js";
import "../bk-alert.js";
// dist/internal/online.js
var s = class {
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
}, c = class extends t {
	static properties = {
		offlineLabel: { attribute: "offline-label" },
		onlineLabel: { attribute: "online-label" },
		back: { state: !0 }
	};
	i18n = new a(this);
	timer = 0;
	connection = new s(this, (e) => {
		clearTimeout(this.timer), this.back = e, e && (this.timer = window.setTimeout(() => this.back = !1, this.noticeMs()));
	});
	constructor() {
		super(), this.back = !1;
	}
	static styles = [o, e`:host { display: contents; } :host([hidden]) { display: none; }`];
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
		if (this.connection.online && !this.back) return i;
		let e = !this.connection.online;
		return n`<bk-alert part="alert" banner live tone=${e ? "warning" : "success"} icon=${e ? "cloud-off" : "check-circle"}
      >${e ? this.offlineLabel || this.i18n.t("offline") : this.onlineLabel || this.i18n.t("backOnline")}</bk-alert>`;
	}
};
r("bk-alert-offline", c);
export { s as n, c as t };
