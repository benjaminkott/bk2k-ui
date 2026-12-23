import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./bk-spinner.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { i, o as a, t as o } from "./chunks/define-C0eNrWwq.js";
import { c as s, l as c, t as l } from "./chunks/i18n-Bmm0-lrE.js";
import { n as u, t as d } from "./chunks/busy-D9eQcV2M.js";
import { t as f } from "./chunks/slots-BtFY2vtW.js";
import { d as p, t as m } from "./chunks/styles-QZza-cKi.js";
// dist/i18n/parts/load/components/bk-pane.js
c("en", "components/bk-pane", { content: "Content" }), s("components/bk-pane", { de: () => import("./chunks/bk-pane-DYgtAMhz.js") });
// dist/components/bk-pane.js
var h = /* @__PURE__ */ new Set([
	"bk-split",
	"bk-columns",
	"bk-pane",
	"bk-split-grid",
	"bk-message-list"
]), g = /* @__PURE__ */ new Set([...h, "bk-tabs"]), _ = class extends n {
	static properties = {
		label: {},
		busy: {
			type: Boolean,
			reflect: !0
		},
		busyLabel: { attribute: "busy-label" },
		fills: { state: !0 },
		scrolling: { state: !0 }
	};
	flexFills = !1;
	i18n = new l(this);
	slots = new f(this);
	internals = this.attachInternals();
	busyState = new d(this, this.i18n, this.internals);
	observed = [];
	waiting = /* @__PURE__ */ new Set();
	sizes = a(() => this.measure());
	constructor() {
		super(), this.scrolling = !1, this.busy = !1, this.fills = !1;
	}
	static styles = [
		m,
		p,
		u,
		r`
    :host {
      --_bk-table-container-edge: initial;
      display: flex; flex-direction: column; gap: var(--bk-pane-gap, var(--bk-space-flow));
      position: relative; block-size: 100%; min-height: 0; min-width: 0;
      /* A pane's tokens are its own: a pane inside another (a tool view in a page pane) starts from the defaults,
         not from the outer pane's padding, gap, width and regions. Set on the pane itself, they still win. */
      --bk-pane-stack-gap: initial; --bk-pane-padding: initial; --bk-pane-gap: initial; --bk-pane-content-width: initial;
      --bk-pane-region-width: initial; --bk-pane-header-padding: initial; --bk-pane-footer-padding: initial;
      --bk-pane-header-divider: initial; --bk-pane-footer-divider: initial;
    }
    /* A stack in the content is the page of a page pane: its parts get the page gap. */
    .main::slotted(bk-stack) { gap: var(--bk-pane-stack-gap, var(--bk-stack-gap, var(--bk-space-flow))); }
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
    :host(:not(:state(fills))) .main::slotted(*) {
      box-sizing: border-box; inline-size: 100%; max-inline-size: var(--bk-pane-content-width, none); margin-inline: auto;
    }
    /* A flex column, like a workspace main: a child with flex: 1 takes the rest. Also the containing
       block: absolute content (sr-only text) must not escape it and scroll the page. The basis auto keeps the height of
       the content in a popover or a dialog: there WebKit 26.0 resolves the basis 0% to 0. */
    .body {
      position: relative; flex: 1 1 auto; min-height: 0; min-width: 0; overflow: auto; overscroll-behavior: contain;
      display: flex; flex-direction: column;
    }
    /* Content keeps its height and scrolls; fillers bring their own size (block-size: 100%, or flex: 1 from the page's CSS, which wins). */
    .main::slotted(*) { flex-shrink: 0; }
    /* A split grid and a log scroll inside: they take the rest of the content area. */
    .main::slotted(:is(bk-split-grid, bk-message-list)) { flex: 1 1 auto; min-height: 0; min-width: 0; }
    .body:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Content that scrolls: the regions are in the scroll area, sticky at its edges; the content has the pane padding. */
    .body.all { padding: 0; gap: var(--bk-pane-gap, var(--bk-space-flow)); }
    /* The background of a sticky region reaches over the gap to the content: content that scrolls under the header
       goes out of view a gap below its text, not at the text. The background is on a layer behind the region, so it
       takes no space. */
    .body.all > .region { position: sticky; z-index: 1; }
    .body.all > .region::before {
      content: ""; position: absolute; z-index: -1; inset: 0; pointer-events: none;
      background: var(--bk-pane-header-bg, var(--bk-ground));
    }
    .body.all > .region.top::before { inset-block-end: calc(-1 * var(--bk-pane-gap, var(--bk-space-flow))); }
    .body.all > .region.bottom::before { inset-block-start: calc(-1 * var(--bk-pane-gap, var(--bk-space-flow))); }
    .body.all > .region.top { inset-block-start: 0; }
    .body.all > .region.bottom { inset-block-end: 0; }
    .body.all > .content { flex: 1 0 auto; display: flex; flex-direction: column; padding: var(--bk-pane-padding, 0); }
    .body.all > .region.top:not([hidden]) + .content { padding-block-start: 0; }
    .body.all > .content:has(+ .region.bottom:not([hidden])) { padding-block-end: 0; }
    .footer {
      padding: var(--bk-pane-footer-padding, 0);
      flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: flex-end;
      gap: var(--bk-space-cluster); min-width: 0;
    }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.requestUpdate();
	}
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
		let e = this.renderRoot.querySelector(".body"), t = this.renderRoot.querySelector("slot.main");
		if (!e || !t) return;
		let n = t.assignedElements();
		this.flexFills = n.some((e) => !h.has(e.localName) && Number.parseFloat(getComputedStyle(e).flexGrow) > 0), this.requestUpdate();
		for (let e of n) {
			let t = e.localName;
			!t.includes("-") || customElements.get(t) || this.waiting.has(t) || (this.waiting.add(t), customElements.whenDefined(t).then(() => {
				this.waiting.delete(t), this.isConnected && this.observe();
			}));
		}
		let r = [e, ...n];
		for (let e of this.observed) r.includes(e) || this.sizes.unobserve(e);
		for (let e of r) this.observed.includes(e) || this.sizes.observe(e);
		this.observed = r;
	}
	measure() {
		let e = this.renderRoot.querySelector(".body"), t = !!e && e.scrollHeight > e.clientHeight + 1;
		t !== this.scrolling && (this.scrolling = t);
	}
	willUpdate(e) {
		super.willUpdate(e);
		let t = [...i(this)?.children ?? []].filter((e) => !e.slot), n = this.flexFills || t.some((e) => h.has(e.localName)), r = n || t.some((e) => g.has(e.localName));
		r !== this.fills && (this.fills = r), n ? this.internals.states.add("fills") : this.internals.states.delete("fills");
	}
	render() {
		let n = this.slots, r = !this.fills, i = e`<div class="region top" part="header" ?inert=${this.busyState.inert} ?hidden=${!n.has("header")}><div class="header"><slot name="header"></slot></div></div>`, a = e`<div class="region bottom" part="footer" ?inert=${this.busyState.inert} ?hidden=${!n.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>`, o = e`<slot class="main" @slotchange=${this.observe}></slot>`;
		return e`${r ? t : i}
      <section class="body ${r ? "all" : ""}" part="body" ?inert=${this.busyState.inert} tabindex=${this.scrolling ? "0" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}>${r ? e`${i}<div class="content">${o}</div>${a}` : o}</section>
      ${r ? t : a}
      ${this.busyState.veil()}`;
	}
};
o("bk-pane", _);
export { _ as BkPane };
