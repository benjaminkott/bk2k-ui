import "./chunks/tokens-DG-CTQUZ.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { o as i, t as a } from "./chunks/define-DLf_4gxE.js";
import { c as o, l as s, t as c } from "./chunks/i18n-C25ICsGB.js";
import { t as l } from "./chunks/styles-R5Ao6OjN.js";
import { n as u, t as d } from "./chunks/scroll-edges-D9rrQ8CO.js";
// dist/i18n/parts/load/components/bk-scroll.js
s("en", "components/bk-scroll", { content: "Content" }), o("components/bk-scroll", { de: () => import("./chunks/bk-scroll-C4ZXY-rr.js") });
// dist/components/bk-scroll.js
var f = class extends n {
	static properties = {
		axis: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		scrolling: { state: !0 }
	};
	i18n = new c(this);
	sizes = i(() => this.measure());
	observed = [];
	constructor() {
		super(), this.axis = "block", this.scrolling = !1;
	}
	static styles = [
		l,
		d,
		r`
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
	updated(e) {
		super.updated(e), this.isConnected && !this.observed.length && this.observe();
	}
	observe() {
		let e = this.renderRoot.querySelector(".viewport"), t = this.renderRoot.querySelector("slot");
		if (!e || !t) return;
		let n = [e, ...t.assignedElements()];
		for (let e of this.observed) n.includes(e) || this.sizes.unobserve(e);
		for (let e of n) this.observed.includes(e) || this.sizes.observe(e);
		this.observed = n;
	}
	measure() {
		let e = this.renderRoot.querySelector(".viewport"), t = !!e && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
		t !== this.scrolling && (this.scrolling = t);
	}
	render() {
		let n = this.axis;
		return e`<div class="frame bk-edges"><div class="viewport bk-edges-viewport" part="viewport" tabindex=${this.scrolling ? "0" : t} role=${this.scrolling ? "region" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}><slot @slotchange=${this.observe}></slot></div>
      ${n === "inline" ? t : u("block")}${n === "block" ? t : u("inline")}</div>`;
	}
};
a("bk-scroll", f);
export { f as BkScroll };
