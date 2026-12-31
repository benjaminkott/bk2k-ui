import "./chunks/tokens-B-dk20vn.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/slots-BPZzc_Aq.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { c, t as e } from "./chunks/i18n-B_REup1t.js";
import { t as o } from "./chunks/layout-C9YVmIWa.js";
import { s } from "./chunks/resolve-length-CwcuUiH_.js";
import { t as n } from "./chunks/host-vars-DdccxEVF.js";
import { t as l } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import "./chunks/arrow-up-BebhA1Kr.js";
// dist/i18n/parts/en/components/bk-button-top.js
c("en", "components/bk-button-top", { backToTop: "Back to top" });
// dist/components/bk-button-top.js
var r = class extends i {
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
	i18n = new e(this);
	target = null;
	source = null;
	constructor() {
		super(), this.variant = "outline", this.size = "md", this.shown = !1;
	}
	static styles = [l, u`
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
	willUpdate(a) {
		a.has("htmlFor") && this.hasUpdated && this.listen();
	}
	resolve() {
		let a = this.getRootNode();
		return this.htmlFor ? a.getElementById?.(this.htmlFor) ?? null : null;
	}
	listen() {
		this.unlisten(), this.target = this.resolve(), this.source = this.target ?? window, this.source.addEventListener("scroll", this.onScroll, { passive: !0 }), this.layout.request();
	}
	unlisten() {
		this.source?.removeEventListener("scroll", this.onScroll), this.source = null;
	}
	onScroll = () => this.layout.request();
	layout = new o(this, () => {
		this.thresholdRead ||= (this.threshold = s(this, "var(--bk-button-top-threshold, 600px)", 600), !0);
		let a = (this.target ? this.target.scrollTop : window.scrollY) > this.threshold;
		if (a === this.shown) return () => {};
		let u = a && parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
		return () => {
			this.shown = a, a && n(this, { "--_bk-button-top-bar": `${u}px` });
		};
	});
	toTop() {
		let a = matchMedia("(prefers-reduced-motion: reduce)").matches;
		(this.target ?? document.body).querySelector("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])")?.focus({ preventScroll: !0 }), (this.target ?? window).scrollTo({
			top: 0,
			behavior: a ? "instant" : "smooth"
		});
	}
	render() {
		return a`<bk-button part="button" floating variant=${this.variant} size=${this.size} icon="arrow-up"
      label=${this.label || this.i18n.t("backToTop")} @click=${() => this.toTop()}></bk-button>`;
	}
};
t("bk-button-top", r);
export { r as BkButtonTop };
