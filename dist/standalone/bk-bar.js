import "./chunks/tokens-BXQvk0pX.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { o as r, t as i } from "./chunks/define-BZgD7KXX.js";
import { t as a } from "./chunks/slots-C1eSMgXG.js";
// dist/components/bk-bar.js
var o = class extends t {
	slots = new a(this);
	gaveWay = /* @__PURE__ */ new Set();
	sizes = r(() => this.fit());
	onFonts = () => this.fit();
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this), document.fonts?.addEventListener("loadingdone", this.onFonts);
	}
	firstUpdated() {
		requestAnimationFrame(() => this.fit());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), document.fonts?.removeEventListener("loadingdone", this.onFonts);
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
	fit() {
		if (this.gaveWay.size || this.querySelector("[data-bar-priority]")) {
			for (let e of this.querySelectorAll("[data-bar-uncut]")) this.sizes.observe(e);
			for (let e of this.gaveWay) e.hidden = !1;
			this.gaveWay.clear();
			for (let e of this.priorityItems.filter((e) => !e.hidden)) {
				if (!this.wrapped()) break;
				e.hidden = !0, this.gaveWay.add(e);
			}
		}
	}
	static styles = n`
    :host {
      display: flex; flex-wrap: wrap; align-items: center; flex: 1 1 auto; min-width: 0;
      gap: var(--bk-bar-gap, var(--bk-space-cluster));
      /* In a row the bar takes the rest of the line. In a column it keeps the height of its content. */
      max-block-size: max-content;
    }
    :host([hidden]) { display: none; }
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
  `;
	render() {
		return e`<div class="lead" part="start-slot" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.fit}></slot></div>
      <div class=${this.slots.has("start") ? "start filled" : "start"} part="start" ?hidden=${!this.slots.has("")}><slot @slotchange=${this.fit}></slot></div>
      <div class="end" part="end" ?hidden=${!this.slots.has("end")}><slot name="end" @slotchange=${this.fit}></slot></div>`;
	}
};
i("bk-bar", o);
export { o as BkBar };
