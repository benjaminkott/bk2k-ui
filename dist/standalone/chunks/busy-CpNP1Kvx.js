import "./tokens-yUStV4Ic.js";
import "./define-bCbYtSG7.js";
import "./styles-X0gPQvC3.js";
import { a, n, u as r } from "./lit-CE6ENMV5.js";
import { t } from "./announcer-ChnNRclB.js";
import { t as i } from "./loading-Dq5VQUWD.js";
import "../bk-spinner.js";
import { c, l as o } from "./i18n-D3y5_9G0.js";
// dist/i18n/parts/load/internal/busy.js
o("en", "internal/busy", { loading: "Loading…" }), c("internal/busy", { de: () => import("./busy-BwH8GSs-.js") });
// dist/internal/busy.js
var s = class {
	host;
	i18n;
	internals;
	loader;
	wasVisible = !1;
	ownTabindex = !1;
	constructor(a, n, r) {
		this.host = a, this.i18n = n, this.internals = r, this.loader = new i(a), a.addController(this);
	}
	get inert() {
		return this.loader.visible;
	}
	hostUpdate() {
		let { host: a } = this;
		this.loader.set(a.busy), this.internals.ariaBusy = a.busy ? "true" : null;
		let n = this.loader.visible;
		n && !this.wasVisible && (a.matches(":focus-within") && (a.hasAttribute("tabindex") || (a.setAttribute("tabindex", "-1"), this.ownTabindex = !0, a.addEventListener("blur", this.release, { once: !0 })), a.focus({ preventScroll: !0 })), t(a.busyLabel || this.i18n.t("loading"))), this.wasVisible = n;
	}
	hostDisconnected() {
		this.release();
	}
	release = () => {
		this.ownTabindex && (this.ownTabindex = !1, this.host.removeAttribute("tabindex"));
	};
	veil() {
		return this.loader.visible ? a`<div class="busy" part="busy" aria-hidden="true"><bk-spinner size="lg"></bk-spinner></div>` : n;
	}
}, e = r`
  .busy {
    position: absolute; inset: 0; z-index: 3; display: grid; place-items: center; border-radius: inherit;
    background: var(--bk-busy-bg, color-mix(in oklab, var(--bk-layer-base-bg) 60%, transparent)); color: var(--bk-busy-fg, var(--bk-text-muted));
    --bk-spinner-color: var(--bk-busy-fg, var(--bk-text-muted));
    cursor: progress; animation: bk-busy-in var(--bk-duration) var(--bk-ease);
  }
  @keyframes bk-busy-in { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .busy { animation: none; } }
  @media (forced-colors: active) { .busy { background: Canvas; color: CanvasText; --bk-spinner-color: CanvasText; opacity: 0.8; } }
  :host([aria-busy="true"]:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
`;
export { e as n, s as t };
