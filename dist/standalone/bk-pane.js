import { a as e, f as t, l as n, o as r, t as i } from "./chunks/define-DuHOzgPA.js";
import { t as a } from "./chunks/i18n-1ETkcsDi.js";
import { t as o } from "./chunks/slots-CS9tU4ID.js";
import { c as s, t as c } from "./chunks/styles-DGcyDZbc.js";
// dist/components/bk-pane.js
var l = /* @__PURE__ */ new Set([
	"bk-split",
	"bk-columns",
	"bk-pane"
]), u = class extends e {
	static properties = {
		label: {},
		scrolling: { state: !0 }
	};
	i18n = new a(this);
	slots = new o(this);
	observed = [];
	sizes = new ResizeObserver(() => this.measure());
	constructor() {
		super(), this.scrolling = !1;
	}
	static styles = [
		c,
		s,
		t`
    :host {
      display: flex; flex-direction: column; gap: var(--bk-pane-gap, var(--bk-space-flow));
      block-size: 100%; min-height: 0; min-width: 0;
      --bk-pane-stack-gap: initial; /* not inherited from an outer page pane */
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
    :host(:not([data-fills])) .header, :host(:not([data-fills])) .footer {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* Beside content that fills, header and footer keep their content in the region width (a log that centres its own
       column, and the composer under it in the same column); their padding comes on top. */
    :host([data-fills]) .header, :host([data-fills]) .footer {
      box-sizing: content-box; max-inline-size: var(--bk-pane-region-width, none); margin-inline: auto;
    }
    :host(:not([data-fills])) .body ::slotted(*) {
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
		this.toggleAttribute("data-fills", n.some((e) => l.has(e.localName) || Number.parseFloat(getComputedStyle(e).flexGrow) > 0));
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
		let e = this.slots;
		return n`<div class="region top" part="header" ?hidden=${!e.has("header")}><div class="header"><slot name="header"></slot></div></div>
      <section class="body" part="body" tabindex=${this.scrolling ? "0" : r}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : r}><slot @slotchange=${this.observe}></slot></section>
      <div class="region bottom" part="footer" ?hidden=${!e.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>`;
	}
};
i("bk-pane", u);
export { u as BkPane };
