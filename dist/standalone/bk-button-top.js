import { a as e, l as t, t as n } from "./chunks/lit-CWIsG8Ds.js";
import { t as r } from "./chunks/i18n-CEhOMRwM.js";
import { t as i } from "./chunks/define-CPJ_o_GO.js";
import { t as a } from "./chunks/styles-Bz8F79EW.js";
import "./bk-button.js";
import "./chunks/arrow-up-BfHTuP3c.js";
// dist/components/bk-button-top.js
var o = class extends n {
	static properties = {
		htmlFor: { attribute: "for" },
		threshold: { type: Number },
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
	i18n = new r(this);
	target = null;
	source = null;
	frame = 0;
	constructor() {
		super(), this.threshold = 600, this.variant = "outline", this.size = "md", this.shown = !1;
	}
	static styles = [a, t`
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
	connectedCallback() {
		super.connectedCallback(), this.listen();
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
		e !== this.shown && (this.shown = e, e && this.style.setProperty("--_bk-button-top-bar", `${parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0}px`));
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
i("bk-button-top", o);
export { o as BkButtonTop };
