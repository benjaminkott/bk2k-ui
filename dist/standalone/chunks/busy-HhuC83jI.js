import { g as e, p as t, u as n } from "./define-ck1XlDEh.js";
import { t as r } from "./announcer-haFcvqbe.js";
import { t as i } from "./loading-BNXbube-.js";
import "../bk-spinner.js";
// dist/internal/busy.js
var a = class {
	host;
	i18n;
	loader;
	wasVisible = !1;
	ownTabindex = !1;
	constructor(e, t) {
		this.host = e, this.i18n = t, this.loader = new i(e), e.addController(this);
	}
	get inert() {
		return this.loader.visible;
	}
	hostUpdate() {
		let { host: e } = this;
		this.loader.set(e.busy), e.busy ? e.setAttribute("aria-busy", "true") : e.getAttribute("aria-busy") === "true" && e.removeAttribute("aria-busy");
		let t = this.loader.visible;
		t && !this.wasVisible && (e.matches(":focus-within") && (e.hasAttribute("tabindex") || (e.setAttribute("tabindex", "-1"), this.ownTabindex = !0, e.addEventListener("blur", this.release, { once: !0 })), e.focus({ preventScroll: !0 })), r(e.busyLabel || this.i18n.t("loading"))), this.wasVisible = t;
	}
	hostDisconnected() {
		this.release();
	}
	release = () => {
		this.ownTabindex && (this.ownTabindex = !1, this.host.removeAttribute("tabindex"));
	};
	veil() {
		return this.loader.visible ? t`<div class="busy" part="busy" aria-hidden="true"><bk-spinner size="lg"></bk-spinner></div>` : n;
	}
}, o = e`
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
export { o as n, a as t };
