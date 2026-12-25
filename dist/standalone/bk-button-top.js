import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as e } from "./chunks/i18n-PfFKELlG.js";
import { t as o } from "./chunks/define-WfZfIn-y.js";
import { t as s } from "./chunks/layout-DFw2MQFo.js";
import { a as r } from "./chunks/resolve-length-HQYLQhYW.js";
import { t as i } from "./chunks/host-vars-DdccxEVF.js";
import { t as n } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import "./chunks/arrow-up-BebhA1Kr.js";
// dist/i18n/parts/load/components/bk-button-top.js
l("en", "components/bk-button-top", { backToTop: "Back to top" }), c("components/bk-button-top", { de: () => import("./chunks/bk-button-top-CeQpIZPQ.js") });
// dist/components/bk-button-top.js
var d = class extends t {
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
	static styles = [n, u`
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
	layout = new s(this, () => {
		this.thresholdRead ||= (this.threshold = r(this, "var(--bk-button-top-threshold, 600px)", 600), !0);
		let a = (this.target ? this.target.scrollTop : window.scrollY) > this.threshold;
		if (a === this.shown) return () => {};
		let t = a && parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0;
		return () => {
			this.shown = a, a && i(this, { "--_bk-button-top-bar": `${t}px` });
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
o("bk-button-top", d);
export { d as BkButtonTop };
