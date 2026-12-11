import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { c as r, l as i, t as a } from "./chunks/i18n-C25ICsGB.js";
import { t as o } from "./chunks/define-DLf_4gxE.js";
import { i as s } from "./chunks/resolve-length-CoBb_GtV.js";
import { t as c } from "./chunks/host-vars-DTKbhBPu.js";
import { t as l } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
import "./chunks/arrow-up-BfHTuP3c.js";
// dist/i18n/parts/load/components/bk-button-top.js
i("en", "components/bk-button-top", { backToTop: "Back to top" }), r("components/bk-button-top", { de: () => import("./chunks/bk-button-top-7Ar2y29N.js") });
// dist/components/bk-button-top.js
var u = class extends t {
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
	i18n = new a(this);
	target = null;
	source = null;
	frame = 0;
	constructor() {
		super(), this.variant = "outline", this.size = "md", this.shown = !1;
	}
	static styles = [l, n`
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
	connectedCallback() {
		super.connectedCallback(), this.threshold = s(this, "var(--bk-button-top-threshold, 600px)", 600), this.listen();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unlisten();
	}
	willUpdate(e) {
		e.has("htmlFor") && this.hasUpdated && this.listen();
	}
	firstUpdated() {
		this.measure();
	}
	resolve() {
		let e = this.getRootNode();
		return this.htmlFor ? e.getElementById?.(this.htmlFor) ?? null : null;
	}
	listen() {
		this.unlisten(), this.target = this.resolve(), this.source = this.target ?? window, this.source.addEventListener("scroll", this.onScroll, { passive: !0 }), this.measure();
	}
	unlisten() {
		this.source?.removeEventListener("scroll", this.onScroll), this.source = null, cancelAnimationFrame(this.frame), this.frame = 0;
	}
	onScroll = () => {
		this.frame ||= requestAnimationFrame(() => {
			this.frame = 0, this.measure();
		});
	};
	measure() {
		let e = (this.target ? this.target.scrollTop : window.scrollY) > this.threshold;
		e !== this.shown && (this.shown = e, e && c(this, { "--_bk-button-top-bar": `${parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0}px` }));
	}
	toTop() {
		let e = matchMedia("(prefers-reduced-motion: reduce)").matches;
		(this.target ?? document.body).querySelector("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])")?.focus({ preventScroll: !0 }), (this.target ?? window).scrollTo({
			top: 0,
			behavior: e ? "instant" : "smooth"
		});
	}
	render() {
		return e`<bk-button part="button" floating variant=${this.variant} size=${this.size} icon="arrow-up"
      label=${this.label || this.i18n.t("backToTop")} @click=${() => this.toTop()}></bk-button>`;
	}
};
o("bk-button-top", u);
export { u as BkButtonTop };
