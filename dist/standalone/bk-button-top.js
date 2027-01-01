import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t } from "./chunks/base-DaKMC_vQ.js";
import { ct as s, it as r } from "./chunks/common-YuB8hGS8.js";
import { v as l } from "./chunks/parts-QQiPdDw7.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-button-top.js
c("en", "components/bk-button-top", { backToTop: "Back to top" });
// dist/components/bk-button-top.js
var u = class extends o {
	static properties = {
		htmlFor: { attribute: "for" },
		label: {},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		shown: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new t(this);
	target = null;
	source = null;
	constructor() {
		super(), this.variant = "outline", this.size = "md", this.shown = !1;
	}
	static styles = [n, i`
    :host {
      --_bk-button-top-offset: var(--bk-button-top-offset, var(--bk-space-4));
      position: fixed; z-index: var(--bk-z-dropdown);
      inset-inline-end: calc(var(--_bk-button-top-offset) + var(--bk-safe-end));
      inset-block-end: calc(var(--_bk-button-top-offset) + var(--bk-safe-bottom) + var(--bk-keyboard-inset, 0px) + var(--_bk-button-top-bar, 0px));
      opacity: 1; translate: 0 0;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), visibility var(--bk-duration) allow-discrete;
    }
    :host(:not([shown])) { opacity: 0; translate: 0 var(--bk-space-2); visibility: hidden; pointer-events: none; }
    @media (prefers-reduced-motion: reduce) { :host, :host(:not([shown])) { translate: 0 0; transition: opacity var(--bk-duration) var(--bk-ease), visibility var(--bk-duration) allow-discrete; } }
    bk-button {
      --bk-button-floating-bg: var(--bk-button-top-bg, var(--bk-layer-overlay-bg));
      --bk-button-floating-shadow: var(--bk-button-top-shadow, var(--bk-layer-overlay-shadow));
    }
  `];
	threshold = 600;
	thresholdRead = !1;
	connectedCallback() {
		super.connectedCallback(), this.thresholdRead = !1, this.listen();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unlisten();
	}
	willUpdate(e) {
		e.has("htmlFor") && this.hasUpdated && this.listen();
	}
	resolve() {
		let e = this.getRootNode();
		return this.htmlFor ? e.getElementById?.(this.htmlFor) ?? null : null;
	}
	listen() {
		this.unlisten(), this.target = this.resolve(), this.source = this.target ?? window, this.source.addEventListener("scroll", this.onScroll, { passive: !0 }), this.layout.request();
	}
	unlisten() {
		this.source?.removeEventListener("scroll", this.onScroll), this.source = null;
	}
	onScroll = () => this.layout.request();
	layout = new s(this, () => {
		this.thresholdRead ||= (this.threshold = r(this, "var(--bk-button-top-threshold, 600px)", 600), !0);
		let e = (this.target ? this.target.scrollTop : window.scrollY) > this.threshold;
		if (e === this.shown) return () => {};
		let o = e && parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
		return () => {
			this.shown = e, e && l(this, { "--_bk-button-top-bar": `${o}px` });
		};
	});
	toTop() {
		let e = matchMedia("(prefers-reduced-motion: reduce)").matches;
		(this.target ?? document.body).querySelector("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])")?.focus({ preventScroll: !0 }), (this.target ?? window).scrollTo({
			top: 0,
			behavior: e ? "instant" : "smooth"
		});
	}
	render() {
		return a`<bk-button part="button" floating variant=${this.variant} size=${this.size} icon="arrow-up"
      label=${this.label || this.i18n.t("backToTop")} @click=${() => this.toTop()}></bk-button>`;
	}
};
e("bk-button-top", u);
export { u as BkButtonTop };
