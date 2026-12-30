import "./chunks/tokens-B-dk20vn.js";
import "./chunks/scroll-BpNiWY0n.js";
import { a as e, t, u } from "./chunks/lit-CE6ENMV5.js";
import { b as r } from "./chunks/styles-BzahBZEO.js";
import { a, o, t as i } from "./chunks/define-Bsyxro1s.js";
import { t as s } from "./chunks/focus-clear-mgLfNIXq.js";
import { t as c } from "./chunks/viewport-Bv__tJQx.js";
import { t as l } from "./chunks/slots-Czs52KPS.js";
// dist/components/bk-bar.js
var n = class i extends t {
	static properties = { sticky: {
		type: Boolean,
		reflect: !0
	} };
	slots = new l(this);
	clearFocus = new s(() => ({
		element: this,
		edge: "bottom",
		gap: parseFloat(getComputedStyle(this).paddingTop) || 0
	}));
	untrack;
	gaveWay = /* @__PURE__ */ new Set();
	sizes = o(() => this.scheduleFit());
	observed = /* @__PURE__ */ new Set();
	fitComplete;
	finishFit;
	content = a((e) => {
		let t = !1;
		for (let u of e) (u.target.nodeType === 1 ? u.target : u.target.parentElement)?.closest("bk-bar") === this && (u.type === "attributes" && u.attributeName === "hidden" && this.gaveWay.delete(u.target), t = !0);
		t && this.scheduleFit();
	});
	onFonts = () => this.scheduleFit();
	scheduleFit = () => {
		!this.finishFit && this.isConnected && (this.fitComplete = new Promise((e) => {
			this.finishFit = e;
		}), i.queue.size || requestAnimationFrame(i.fitAll), i.queue.add(this));
	};
	static queue = /* @__PURE__ */ new Set();
	static fitAll = () => {
		let e = [...i.queue];
		i.queue.clear();
		try {
			let t = e.map((e) => ({
				bar: e,
				items: e.showAll()
			})).filter(({ items: e }) => e.length);
			for (; t.length;) {
				t = t.filter(({ bar: e }) => e.wrapped());
				for (let { bar: e, items: u } of t) e.giveWay(u.shift());
				t = t.filter(({ items: e }) => e.length);
			}
		} finally {
			for (let t of e) t.endFit();
		}
	};
	endFit() {
		this.content.takeRecords(), this.finishFit?.(), this.finishFit = void 0, this.fitComplete = void 0;
	}
	constructor() {
		super(), this.sticky = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.stick(), this.sizes.observe(this), this.content.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0,
			attributes: !0,
			attributeFilter: [
				"data-bar-priority",
				"data-bar-uncut",
				"slot",
				"hidden"
			]
		}), document.fonts?.addEventListener("loadingdone", this.onFonts), this.scheduleFit();
	}
	updated(e) {
		super.updated(e), e.has("sticky") && this.stick();
	}
	stick() {
		let e = this.sticky && this.isConnected;
		e ? this.untrack ??= c() : (this.untrack?.(), this.untrack = void 0), this.clearFocus.observe(e ? this.parentElement : null);
	}
	firstUpdated() {
		this.scheduleFit();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.stick(), this.sizes.disconnect(), this.observed.clear(), this.content.disconnect(), i.queue.delete(this), this.finishFit?.(), this.finishFit = void 0, this.fitComplete = void 0, document.fonts?.removeEventListener("loadingdone", this.onFonts);
		for (let e of this.gaveWay) e.hidden = !1;
		this.gaveWay.clear();
	}
	get priorityItems() {
		return [...this.querySelectorAll("[data-bar-priority]")].filter((e) => e.parentElement?.closest("bk-bar") === this).map((e, t) => ({
			el: e,
			i: t,
			p: Number(e.dataset.barPriority) || 1
		})).sort((e, t) => e.p - t.p || t.i - e.i).map((e) => e.el);
	}
	wrapped() {
		if (this.cut()) return !0;
		let e = [...this.renderRoot.querySelectorAll("slot")].flatMap((e) => e.assignedElements()).filter((e) => getComputedStyle(e).position !== "absolute").map((e) => e.getBoundingClientRect()).filter((e) => e.height > 0);
		if (e.length < 2) return !1;
		let t = Math.min(...e.map((e) => e.bottom));
		return e.some((e) => e.top >= t);
	}
	cut() {
		return [...this.querySelectorAll("[data-bar-uncut]")].some((e) => e.parentElement?.closest("bk-bar") === this && e.offsetParent !== null && e.scrollWidth > e.clientWidth + 1);
	}
	showAll() {
		let e = this.priorityItems;
		if (!this.gaveWay.size && !e.length) {
			for (let e of this.observed) this.sizes.unobserve(e);
			return this.observed.clear(), [];
		}
		let t = new Set([...[...this.renderRoot.querySelectorAll("slot")].flatMap((e) => e.assignedElements()), ...this.querySelectorAll("[data-bar-uncut], [data-bar-priority]")].filter((e) => e.parentElement?.closest("bk-bar") === this));
		for (let e of this.observed) t.has(e) || this.sizes.unobserve(e);
		for (let e of t) this.observed.has(e) || this.sizes.observe(e);
		this.observed = t;
		for (let e of this.gaveWay) e.hidden = !1;
		return this.gaveWay.clear(), e.filter((e) => !e.hidden);
	}
	giveWay(e) {
		e.hidden = !0, this.gaveWay.add(e);
	}
	async getUpdateComplete() {
		let e;
		do
			e = await super.getUpdateComplete(), await this.fitComplete;
		while (this.isUpdatePending);
		return e;
	}
	static styles = [r, u`
    :host {
      display: flex; flex-wrap: wrap; align-items: center; flex: 1 1 auto; min-width: 0;
      gap: var(--bk-bar-gap, var(--bk-space-cluster));
      /* In a row the bar takes the rest of the line. In a column it keeps the height of its content. */
      max-block-size: max-content;
    }
    :host([hidden]) { display: none; }
    /* The safe area is inside the bar: its background goes to the edge of the screen. Above the bars of the shell, they have it. */
    :host([sticky]) {
      --_bk-bar-pad: var(--bk-bar-sticky-padding, var(--bk-space-3));
      position: sticky; z-index: calc(var(--bk-z-sticky) - 1);
      inset-block-end: calc(var(--bk-keyboard-inset) + var(--bk-shell-app-sticky-bottom, 0px));
      padding-block: var(--_bk-bar-pad) max(var(--_bk-bar-pad), calc(var(--_bk-bar-pad) + var(--bk-safe-bottom) - var(--bk-shell-app-sticky-bottom, 0px)));
      background: var(--bk-bar-sticky-bg, var(--bk-ground)); /* The shadow of a card reaches over the edge of the column: a shadow in the colour of the ground covers it and takes no space. */
      --_bk-bar-side: var(--bk-bar-sticky-bg, var(--bk-ground));
      box-shadow: calc(-1 * var(--bk-space-1)) 0 var(--_bk-bar-side), var(--bk-space-1) 0 var(--_bk-bar-side);
      border-block-start: var(--bk-bar-sticky-border, var(--bk-border-width) solid var(--bk-line));
    }
    @media (forced-colors: active) { :host([sticky]) { border-block-start-color: CanvasText; } }
    .lead { display: flex; flex: none; flex-wrap: wrap; align-items: center; gap: inherit; min-width: 0; }
    .lead[hidden] { display: none; }
    .start, .end { display: flex; flex-wrap: wrap; align-items: center; gap: inherit; min-width: 0; }
    /* The start shrinks (its text wraps) down to its content or the minimum, whichever is smaller,
       before the end moves to its own line. Without calc-size() it wraps by content width. */
    .start { flex: 1 1 auto; }
    @supports (flex-basis: calc-size(max-content, size)) {
      .start { flex-basis: calc-size(max-content, min(size, var(--bk-bar-start-min, var(--bk-measure-min)))); }
    }
    /* With a start slot the default content fills the space between start and end. */
    .start.filled ::slotted(*) { flex: 1 1 auto; min-width: 0; }
    .end { margin-inline-start: auto; }
  `];
	render() {
		return e`<div class="lead" part="start-slot" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.scheduleFit}></slot></div>
      <div class=${this.slots.has("start") ? "start filled" : "start"} part="start" ?hidden=${!this.slots.has("")}><slot @slotchange=${this.scheduleFit}></slot></div>
      <div class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end" @slotchange=${this.scheduleFit}></slot></div>`;
	}
};
i("bk-bar", n);
export { n as BkBar };
