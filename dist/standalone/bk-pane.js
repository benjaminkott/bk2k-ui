import "./chunks/tokens-B-dk20vn.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/loading-DJ3qrupp.js";
import "./bk-spinner.js";
import { a as e, n as t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, i, o, t as a } from "./chunks/define-DhPnT8na.js";
import { t as s } from "./chunks/layout-C9YVmIWa.js";
import { c as r, t as l } from "./chunks/i18n-CZhU98gG.js";
import { n, t as p } from "./chunks/busy-A_Mne-0x.js";
import { n as f } from "./chunks/slots-C2tjcZWf.js";
import { d, t as m } from "./chunks/styles-BzahBZEO.js";
// dist/i18n/parts/en/components/bk-pane.js
r("en", "components/bk-pane", { content: "Content" });
// dist/components/bk-pane.js
var h = /* @__PURE__ */ new Set([
	"bk-split",
	"bk-columns",
	"bk-pane",
	"bk-split-grid",
	"bk-message-list",
	"bk-stage"
]), g = /* @__PURE__ */ new Set([...h, "bk-tabs"]), _ = class extends i {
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
	edge = !1;
	i18n = new l(this);
	slots = new f(this);
	internals = this.attachInternals();
	busyState = new p(this, this.i18n, this.internals);
	observed = [];
	waiting = /* @__PURE__ */ new Set();
	sizes = c(() => this.measure());
	constructor() {
		super(), this.scrolling = !1, this.busy = !1, this.fills = !1;
	}
	static styles = [
		m,
		d,
		n,
		u`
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
      /* The content scrolls in the pane, over the bars at the bottom of the shell: a sticky bar in it adds no room for them. */
      --bk-shell-app-sticky-bottom: 0px;
      display: flex; flex-direction: column;
    }
    /* Content keeps its height and scrolls; fillers bring their own size (block-size: 100%, or flex: 1 from the page's CSS, which wins). */
    .main::slotted(*) { flex-shrink: 0; }
    /* A split grid and a log scroll inside: they take the rest of the content area. */
    .main::slotted(:is(bk-split-grid, bk-message-list, bk-stage)) { flex: 1 1 auto; min-height: 0; min-width: 0; }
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
	onSlotChange = () => {
		this.observe();
		let { edge: e, height: t } = this.shape();
		(e !== this.edge || t !== this.fills) && this.requestUpdate();
	};
	shape() {
		let e = [...o(this)?.children ?? []].filter((e) => !e.slot), t = this.flexFills || e.some((e) => h.has(e.localName));
		return {
			edge: t,
			height: t || e.some((e) => g.has(e.localName))
		};
	}
	observe() {
		let e = this.renderRoot.querySelector(".body"), t = this.renderRoot.querySelector("slot.main");
		if (!e || !t) return;
		let u = t.assignedElements();
		this.fill.request();
		for (let e of u) {
			let t = e.localName;
			!t.includes("-") || customElements.get(t) || this.waiting.has(t) || (this.waiting.add(t), customElements.whenDefined(t).then(() => {
				this.waiting.delete(t), this.isConnected && this.observe();
			}));
		}
		let c = [e, ...u];
		for (let e of this.observed) c.includes(e) || this.sizes.unobserve(e);
		for (let e of c) this.observed.includes(e) || this.sizes.observe(e);
		this.observed = c;
	}
	fill = new s(this, () => {
		let e = (this.renderRoot.querySelector("slot.main")?.assignedElements() ?? []).some((e) => !h.has(e.localName) && Number.parseFloat(getComputedStyle(e).flexGrow) > 0);
		return () => {
			e !== this.flexFills && (this.flexFills = e, this.requestUpdate());
		};
	});
	measure() {
		let e = this.renderRoot.querySelector(".body"), t = !!e && e.scrollHeight > e.clientHeight + 1;
		t !== this.scrolling && (this.scrolling = t);
	}
	willUpdate(e) {
		super.willUpdate(e);
		let { edge: t, height: u } = this.shape();
		this.edge = t, u !== this.fills && (this.fills = u), t ? this.internals.states.add("fills") : this.internals.states.delete("fills");
	}
	render() {
		let u = this.slots, c = !this.fills, i = e`<div class="region top" part="header" ?inert=${this.busyState.inert} ?hidden=${!u.has("header")}><div class="header"><slot name="header"></slot></div></div>`, o = e`<div class="region bottom" part="footer" ?inert=${this.busyState.inert} ?hidden=${!u.has("footer")}><div class="footer"><slot name="footer"></slot></div></div>`, a = e`<slot class="main" @slotchange=${this.onSlotChange}></slot>`;
		return e`${c ? t : i}
      <section class="body ${c ? "all" : ""}" part="body" ?inert=${this.busyState.inert} tabindex=${this.scrolling ? "0" : t}
        aria-label=${this.scrolling ? this.label || this.i18n.t("content") : t}>${c ? e`${i}<div class="content">${a}</div>${o}` : a}</section>
      ${c ? t : o}
      ${this.busyState.veil()}`;
	}
};
a("bk-pane", _);
export { _ as BkPane };
