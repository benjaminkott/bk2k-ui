import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { X as e, _ as t, at as n, et as r, lt as i, q as a } from "./chunks/base-BHYrK8c5.js";
import { v as o } from "./chunks/parts-wdcVs4U-.js";
import { ct as s, nt as c } from "./chunks/common-DByvcmBg.js";
// dist/components/bk-stat-group.js
var l = class extends e {
	static properties = {
		divided: {
			type: Boolean,
			reflect: !0
		},
		min: { reflect: !0 }
	};
	constructor() {
		super(), this.divided = !1;
	}
	static styles = [t, i`
    :host {
      display: block; min-width: 0;
      --_bk-stat-group-py: var(--bk-stat-group-padding-block, var(--bk-space-3));
      --_bk-stat-group-px: var(--bk-stat-group-padding-inline, var(--bk-space-4));
      --_bk-stat-group-line: var(--bk-border-width);
      --_bk-stat-group-gap: var(--bk-stat-group-gap, var(--bk-space-components));
    }
    :host([divided]) { --_bk-stat-group-gap: 0px; }
    /* The row is the containing block of the probe: a percentage minimum is the same length in both. */
    .row { position: relative; display: flex; flex-wrap: wrap; gap: var(--_bk-stat-group-gap); }
    /* A stat is never narrower than its value: a large value moves to the next row instead of running over the line. */
    ::slotted(*) { flex: 1 1 var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); min-width: min-content; }
    /*
     * Balanced rows: the basis lets exactly n stats share a row (n stats and their gaps fit, n + 1 do not),
     * and the stats grow to fill it. The measurement sets n.
     */
    :host(:state(balanced)) ::slotted(*) {
      flex-basis: calc((100% - var(--_bk-stat-group-cols) * var(--_bk-stat-group-gap)) / (var(--_bk-stat-group-cols) + 0.5));
    }
    .probe { position: absolute; inline-size: var(--_bk-stat-group-min, var(--bk-stat-group-min, 150px)); block-size: 0; visibility: hidden; pointer-events: none; }
    /*
     * Divided: every stat draws a line on its start and top edge. The row reaches out by the
     * padding and the line on the start and top sides, and a box around it clips it, so the lines of the
     * first column and the first row fall outside: only the lines between stats stay. The box is as tall as the row,
     * also when the app makes the host taller or centres its content.
     * flow-root: the negative margins of the row stay inside (clip alone does not stop them collapsing).
     */
    :host([divided]) .clip { display: flow-root; overflow: clip; }
    :host([divided]) .row {
      margin-block: calc(-1 * (var(--_bk-stat-group-py) + var(--_bk-stat-group-line))) calc(-1 * var(--_bk-stat-group-py));
      margin-inline: calc(-1 * (var(--_bk-stat-group-px) + var(--_bk-stat-group-line))) calc(-1 * var(--_bk-stat-group-px));
    }
    :host([divided]) ::slotted(*) {
      box-sizing: border-box; padding: var(--_bk-stat-group-py) var(--_bk-stat-group-px);
      border-block-start: var(--_bk-stat-group-line) solid var(--bk-stat-group-divider, var(--bk-line));
      border-inline-start: var(--_bk-stat-group-line) solid var(--bk-stat-group-divider, var(--bk-line));
    }
    @media (forced-colors: active) { :host([divided]) ::slotted(*) { border-color: CanvasText; } }
  `];
	internals = this.attachInternals();
	layout = new s(this, () => this.measureColumns());
	sizes = r(this.layout.request);
	observed = /* @__PURE__ */ new Set();
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this), this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), this.observed.clear();
	}
	measureColumns() {
		let e = this.renderRoot.querySelector(".row"), t = this.renderRoot.querySelector(".probe"), n = this.renderRoot.querySelector("slot");
		if (!e || !t || !n) return () => {};
		let r = n.assignedElements().filter((e) => e.getClientRects().length > 0), i = parseFloat(getComputedStyle(e).columnGap) || 0, a = t.getBoundingClientRect().width, s = Math.max(1, Math.floor((e.clientWidth + i) / (a + i))), c = r.length > s ? Math.ceil(r.length / Math.ceil(r.length / s)) : 0;
		return () => {
			o(this, { "--_bk-stat-group-cols": c ? String(c) : "" }), c ? this.internals.states.add("balanced") : this.internals.states.delete("balanced");
		};
	}
	willUpdate(e) {
		e.has("min") && o(this, { "--_bk-stat-group-min": c(this.min) ? `var(--bk-width-${this.min})` : "" });
	}
	updated() {
		this.watch();
	}
	watch = () => {
		let e = new Set(this.renderRoot.querySelector("slot")?.assignedElements() ?? []), t = this.renderRoot.querySelector(".probe");
		t && e.add(t);
		for (let t of this.observed) e.has(t) || this.sizes.unobserve(t);
		for (let t of e) this.observed.has(t) || this.sizes.observe(t);
		this.observed = e, this.layout.request();
	};
	async settling() {
		await this.layout.done;
	}
	render() {
		return n`<div class="clip"><div class="row" part="row"><slot @slotchange=${this.watch}></slot><span class="probe" aria-hidden="true"></span></div></div>`;
	}
};
a("bk-stat-group", l);
export { l as BkStatGroup };
