import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { o as i, t as a } from "./chunks/define-BM8h1JiS.js";
import { c as o, l as s, t as c } from "./chunks/i18n-BpRq73k0.js";
import { n as l, t as u } from "./chunks/busy-mLoUyUbR.js";
import { t as d } from "./chunks/slots-BHTtBbPo.js";
import { t as f, u as p } from "./chunks/styles-DasXxGNe.js";
// dist/i18n/parts/load/components/bk-pane.js
s("en", "components/bk-pane", { content: "Content" }), o("components/bk-pane", { de: () => import("./chunks/bk-pane-D5fCe2IT.js") });
// dist/components/bk-pane.js
var m = /* @__PURE__ */ new Set([
	"bk-split",
	"bk-columns",
	"bk-pane",
	"bk-split-grid",
	"bk-message-list"
]), h = class extends n {
	static properties = {
		label: {},
		busy: {
			type: Boolean,
			reflect: !0
		},
		busyLabel: { attribute: "busy-label" },
		scrolling: { state: !0 }
	};
	i18n = new c(this);
	slots = new d(this);
	internals = this.attachInternals();
	busyState = new u(this, this.i18n, this.internals);
	observed = [];
	sizes = i(() => this.measure());
	constructor() {
		super(), this.scrolling = !1, this.busy = !1;
	}
	static styles = [
		f,
		p,
		l,
		r`
    :host {
      display: flex; flex-direction: column; gap: var(--bk-pane-gap, var(--bk-space-flow));
      position: relative; block-size: 100%; min-height: 0; min-width: 0;
      /* A pane's tokens are its own: a pane inside another (a tool view in a page pane) starts from the defaults,
         not from the outer pane's padding, gap, width and regions. Set on the pane itself, they still win. */
      --bk-pane-stack-gap: initial; --bk-pane-padding: initial; --bk-pane-gap: initial; --bk-pane-content-width: initial;
      --bk-pane-region-width: initial; --bk-pane-header-padding: initial; --bk-pane-footer-padding: initial;
      --bk-pane-header-divider: initial; --bk-pane-footer-divider: initial;
    }
    /* A stack in the content is the page of a page pane: its parts get the page gap. */
    .body ::slotted(bk-stack) { gap: var(--bk-pane-stack-gap, var(--bk-stack-gap, var(--bk-space-flow))); }
    /* The padding lies inside each region, not around the pane: the content scrolls to the pane's
       edges, so its scroll bar sits at the edge. Header and footer take the outer sides. */
    .region { flex: none; min-width: 0; }
    .region.top { padding: var(--bk-pane-padding, 0); padding-block-end: 0; }
    .region.bottom { padding: var(--bk-pane-padding, 0); padding-block-start: 0; }
    .body { padding: var(--bk-pane-padding, 0); }
    .region.top:not([hidden]) + .body { padding-block-start: 0; }
    .body:has(+ .region.bottom:not([hidden])) { padding-block-end: 0; }
    .header { min-width: 0; padding: var(--bk-pane-header-padding, 0); }
    /* Region lines run edge to edge: they sit on the region, outside the pane padding and the content width. */
    .region.top { border-block-end: var(--bk-pane-header-divider, none); }
    .region.bottom { border-block-start: var(--bk-pane-footer-divider, none); }
    /* The content width: header, content and footer in the middle; fillers run edge to edge. */
    :host(:not(:state(fills))) .header, :host(:not(:state(fills))) .footer {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* Beside content that fills, header and footer keep their content in the region width (a log that centres its own
       column, and the composer under it in the same column); their padding comes on top. */
    :host(:state(fills)) .header, :host(:state(fills)) .footer {
      box-sizing: content-box; max-inline-size: var(--bk-pane-region-width, none); margin-inline: auto;
    }
    :host(:not(:state(fills))) .body ::slotted(*) {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* A flex column, like a workspace main: a child with flex: 1 takes the rest. Also the containing
       block: absolute content (sr-only text) must not escape it and scroll the page. */
    .body {
      position: relative; flex: 1; min-height: 0; min-width: 0; overflow: auto; overscroll-behavior: contain;
      display: flex; flex-direction: column;
    }
    /* Content keeps its height and scrolls; fillers bring their own size (block-size: 100%, or flex: 1 from the page's CSS, which wins). */
    .body ::slotted(*) { flex-shrink: 0; }
    /* A split grid and a log scroll inside: they take the rest of the content area. */
    .body ::slotted(:is(bk-split-grid, bk-message-list)) { flex: 1; min-height: 0; min-width: 0; }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .footer {
      padding: var(--bk-pane-footer-padding, 0);
      flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-space-cluster); min-width: 0;
    }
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
		let e = this.renderRoot.querySelector(".body"), t = this.renderRoot.querySelector(".body slot");
		if (!e || !t) return;
		let n = t.assignedElements();
		n.some((e) => m.has(e.localName) || Number.parseFloat(getComputedStyle(e).flexGrow) > 0) ? this.internals.states.add("fills") : this.internals.states.delete("fills");
		let r = [e, ...n];
		for (let e of this.observed) r.includes(e) || this.sizes.unobserve(e);
		for (let e of r) this.observed.includes(e) || this.sizes.observe(e);
		this.observed = r;
	}
	measure() {
		let e = this.renderRoot.querySelector(".body"), t = !!e && e.scrollHeight > e.clientHeight + 1;
		t !== this.scrolling && (this.scrolling = t);
	}
	render() {
		let n = this.slots;
		return e`<div class="region top" part="header" ?inert=${this.busyState.inert} ?hidden=${!n.has("header")}><div class="header"><slot name="header"></slot></div></div>
      <section class="body" part="body" ?inert=${this.busyState.inert} tabindex=${this.scrolling ? "0" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}><slot @slotchange=${this.observe}></slot></section>
      <div class="region bottom" part="footer" ?inert=${this.busyState.inert} ?hidden=${!n.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>
      ${this.busyState.veil()}`;
	}
};
a("bk-pane", h);
export { h as BkPane };
