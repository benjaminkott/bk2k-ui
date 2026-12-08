import "./chunks/tokens-BXQvk0pX.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { o as i, t as a } from "./chunks/define-BZgD7KXX.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BcvrIcOe.js";
import { t as l } from "./chunks/styles-DzVYD2W_.js";
// dist/i18n/parts/load/components/bk-scroll.js
s("en", "components/bk-scroll", { content: "Content" }), o("components/bk-scroll", { de: () => import("./chunks/bk-scroll-BwCskGey.js") });
// dist/components/bk-scroll.js
var u = class extends n {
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
	static styles = [l, r`
    :host { display: block; min-width: 0; min-height: 0; --_bk-scroll-size: var(--bk-scroll-shadow-size, var(--bk-space-4)); }
    /* The frame is the scope of the two timelines the viewport names: the edges lie beside the viewport, not in it. */
    .frame { position: relative; block-size: inherit; max-block-size: inherit; min-height: 0; timeline-scope: --bk-scroll-block, --bk-scroll-inline; }
    .viewport {
      block-size: inherit; max-block-size: inherit; min-block-size: 0; overscroll-behavior: contain;
      scroll-timeline: --bk-scroll-block block, --bk-scroll-inline inline;
    }
    :host(:is([axis="block"], :not([axis]))) .viewport { overflow-block: auto; overflow-inline: hidden; }
    :host([axis="inline"]) .viewport { overflow-inline: auto; overflow-block: hidden; }
    /* Content that runs sideways keeps its natural width: it does not shrink to the width of the area (a row of columns). */
    :host([axis="inline"]) ::slotted(*) { min-inline-size: max-content; }
    :host([axis="both"]) .viewport { overflow: auto; }
    .viewport:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* The shadows: lie over the edges, never catch the pointer; shown by the scroll position (scroll-driven animation). */
    .edge { position: absolute; pointer-events: none; opacity: 0; z-index: 1; display: none; }
    :host(:is([axis="block"], [axis="both"], :not([axis]))) .edge.b { display: block; inset-inline: 0; block-size: var(--_bk-scroll-size); }
    :host(:is([axis="inline"], [axis="both"])) .edge.i { display: block; inset-block: 0; inline-size: var(--_bk-scroll-size); }
    .edge.b.start { inset-block-start: 0; background: linear-gradient(to bottom, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    .edge.b.end { inset-block-end: 0; background: linear-gradient(to top, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    .edge.i.start { inset-inline-start: 0; background: linear-gradient(to right, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    .edge.i.end { inset-inline-end: 0; background: linear-gradient(to left, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    :host(:dir(rtl)) .edge.i.start { background: linear-gradient(to left, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    :host(:dir(rtl)) .edge.i.end { background: linear-gradient(to right, var(--bk-scroll-shadow-color, var(--bk-shadow-edge)), transparent); }
    @keyframes bk-scroll-show { to { opacity: 1; } }
    @keyframes bk-scroll-hide { from { opacity: 1; } to { opacity: 0; } }
    @supports (animation-timeline: scroll()) {
      .edge.start { animation: bk-scroll-show linear both; animation-range: 0px var(--_bk-scroll-size); }
      .edge.end { animation: bk-scroll-hide linear both; animation-range: calc(100% - var(--_bk-scroll-size)) 100%; }
      .edge.b { animation-timeline: --bk-scroll-block; }
      .edge.i { animation-timeline: --bk-scroll-inline; }
    }
    @media (forced-colors: active) {
      .edge { background: none !important; }
      .edge.b.start { border-block-start: var(--bk-border-width) solid CanvasText; block-size: 0; }
      .edge.b.end { border-block-end: var(--bk-border-width) solid CanvasText; block-size: 0; }
      .edge.i.start { border-inline-start: var(--bk-border-width) solid CanvasText; inline-size: 0; }
      .edge.i.end { border-inline-end: var(--bk-border-width) solid CanvasText; inline-size: 0; }
    }
  `];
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
		return e`<div class="frame"><div class="viewport" part="viewport" tabindex=${this.scrolling ? "0" : t} role=${this.scrolling ? "region" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}><slot @slotchange=${this.observe}></slot></div>
      <span class="edge b start"></span><span class="edge b end"></span><span class="edge i start"></span><span class="edge i end"></span></div>`;
	}
};
a("bk-scroll", u);
export { u as BkScroll };
