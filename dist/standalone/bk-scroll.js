import "./chunks/look-DOEVNJBy.js";
import { $ as e, K as s, Y as l, _ as r, c, ct as a, it as o, t, tt as i } from "./chunks/base-BmP-RTiA.js";
import { n, t as u } from "./chunks/scroll-edges-DIdpj1jJ.js";
// dist/i18n/parts/en/components/bk-scroll.js
c("en", "components/bk-scroll", { content: "Content" });
// dist/components/bk-scroll.js
var d = class extends l {
	static properties = {
		axis: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		scrolling: { state: !0 }
	};
	i18n = new t(this);
	sizes = e(() => this.measure());
	observed = [];
	constructor() {
		super(), this.axis = "block", this.scrolling = !1;
	}
	static styles = [
		r,
		u,
		a`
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
		let e = this.renderRoot.querySelector(".viewport"), s = this.renderRoot.querySelector("slot");
		if (!e || !s) return;
		let l = [e, ...s.assignedElements()];
		for (let e of this.observed) l.includes(e) || this.sizes.unobserve(e);
		for (let e of l) this.observed.includes(e) || this.sizes.observe(e);
		this.observed = l;
	}
	measure() {
		let e = this.renderRoot.querySelector(".viewport"), s = !!e && (e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
		s !== this.scrolling && (this.scrolling = s);
	}
	render() {
		let e = this.axis;
		return o`<div class="frame bk-edges"><div class="viewport bk-edges-viewport" part="viewport" tabindex=${this.scrolling ? "0" : i} role=${this.scrolling ? "region" : i}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : i}><slot @slotchange=${this.observe}></slot></div>
      ${e === "inline" ? i : n("block")}${e === "block" ? i : n("inline")}</div>`;
	}
};
s("bk-scroll", d);
export { d as BkScroll };
