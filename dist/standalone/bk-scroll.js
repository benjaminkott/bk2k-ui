import "./chunks/tokens-yUStV4Ic.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { o, t as e } from "./chunks/define-C1_30Ewy.js";
import { c, l, t as i } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/styles-BFPFCrrC.js";
import { n as r, t as d } from "./chunks/scroll-edges-Dpcgj097.js";
// dist/i18n/parts/load/components/bk-scroll.js
l("en", "components/bk-scroll", { content: "Content" }), c("components/bk-scroll", { de: () => import("./chunks/bk-scroll-UKg7Cbat.js") });
// dist/components/bk-scroll.js
var f = class extends t {
	static properties = {
		axis: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		scrolling: { state: !0 }
	};
	i18n = new i(this);
	sizes = o(() => this.measure());
	observed = [];
	constructor() {
		super(), this.axis = "block", this.scrolling = !1;
	}
	static styles = [
		s,
		d,
		u`
    :host {
      display: block; min-width: 0; min-height: 0;
      --_bk-scroll-edges-size: var(--bk-scroll-fade-size, var(--bk-space-8));
    }
    /* The frame is the scope of the two timelines the viewport names: the edges lie beside the viewport, not in it. */
    .frame { position: relative; block-size: inherit; max-block-size: inherit; min-height: 0; }
    .viewport { block-size: inherit; max-block-size: inherit; min-block-size: 0; overscroll-behavior: contain; }
    :host(:is([axis="block"], :not([axis]))) .viewport { overflow-block: auto; overflow-inline: hidden; --_bk-scroll-edges-inline: 0; --_bk-scroll-edges-block: 1; }
    :host([axis="both"]) .viewport { --_bk-scroll-edges-block: 1; }
    :host([axis="inline"]) .viewport { overflow-inline: auto; overflow-block: hidden; }
    /* Content that runs sideways keeps its natural width: it does not shrink to the width of the area (a row of columns). */
    :host([axis="inline"]) ::slotted(*) { min-inline-size: max-content; }
    :host([axis="both"]) .viewport { overflow: auto; }
    .viewport:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
  `
	];
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), this.observed = [];
	}
	firstUpdated() {
		this.observe();
	}
	updated(a) {
		super.updated(a), this.isConnected && !this.observed.length && this.observe();
	}
	observe() {
		let a = this.renderRoot.querySelector(".viewport"), n = this.renderRoot.querySelector("slot");
		if (!a || !n) return;
		let t = [a, ...n.assignedElements()];
		for (let a of this.observed) t.includes(a) || this.sizes.unobserve(a);
		for (let a of t) this.observed.includes(a) || this.sizes.observe(a);
		this.observed = t;
	}
	measure() {
		let a = this.renderRoot.querySelector(".viewport"), n = !!a && (a.scrollHeight > a.clientHeight + 1 || a.scrollWidth > a.clientWidth + 1);
		n !== this.scrolling && (this.scrolling = n);
	}
	render() {
		let t = this.axis;
		return a`<div class="frame bk-edges"><div class="viewport bk-edges-viewport" part="viewport" tabindex=${this.scrolling ? "0" : n} role=${this.scrolling ? "region" : n}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : n}><slot @slotchange=${this.observe}></slot></div>
      ${t === "inline" ? n : r("block")}${t === "block" ? n : r("inline")}</div>`;
	}
};
e("bk-scroll", f);
export { f as BkScroll };
