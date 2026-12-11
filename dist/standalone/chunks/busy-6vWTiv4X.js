import "./tokens-DG-CTQUZ.js";
import "./define-DLf_4gxE.js";
import "./styles-R5Ao6OjN.js";
import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./announcer-6tMlCOq1.js";
import { t as i } from "./loading-B37QBUkv.js";
import "../bk-spinner.js";
import { c as a, l as o } from "./i18n-C25ICsGB.js";
// dist/i18n/parts/load/internal/busy.js
o("en", "internal/busy", { loading: "Loading…" }), a("internal/busy", { de: () => import("./busy-CnHgGiAw.js") });
// dist/internal/busy.js
var s = class {
	host;
	i18n;
	internals;
	loader;
	wasVisible = !1;
	ownTabindex = !1;
	constructor(e, t, n) {
		this.host = e, this.i18n = t, this.internals = n, this.loader = new i(e), e.addController(this);
	}
	get inert() {
		return this.loader.visible;
	}
	hostUpdate() {
		let { host: e } = this;
		this.loader.set(e.busy), this.internals.ariaBusy = e.busy ? "true" : null;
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
		return this.loader.visible ? e`<div class="busy" part="busy" aria-hidden="true"><bk-spinner size="lg"></bk-spinner></div>` : t;
	}
}, c = n`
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
export { c as n, s as t };
