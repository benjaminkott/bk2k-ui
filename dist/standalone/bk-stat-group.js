import "./chunks/tokens-Chigt90c.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { o, t as i } from "./chunks/define-BakTEp2d.js";
import { t as e } from "./chunks/host-vars-DdccxEVF.js";
import { t as s } from "./chunks/layout-CfNTt1jz.js";
import { r } from "./chunks/resolve-length-3aSRGntl.js";
import { t as c } from "./chunks/styles-X0gPQvC3.js";
// dist/components/bk-stat-group.js
var l = class extends t {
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
	static styles = [c, n`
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
	sizes = o(this.layout.request);
	observed = /* @__PURE__ */ new Set();
	connectedCallback() {
		super.connectedCallback(), this.sizes.observe(this), this.watch();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizes.disconnect(), this.observed.clear();
	}
	measureColumns() {
		let a = this.renderRoot.querySelector(".row"), t = this.renderRoot.querySelector(".probe"), n = this.renderRoot.querySelector("slot");
		if (!a || !t || !n) return () => {};
		let o = n.assignedElements().filter((a) => a.getClientRects().length > 0), i = parseFloat(getComputedStyle(a).columnGap) || 0, s = t.getBoundingClientRect().width, r = Math.max(1, Math.floor((a.clientWidth + i) / (s + i))), c = o.length > r ? Math.ceil(o.length / Math.ceil(o.length / r)) : 0;
		return () => {
			e(this, { "--_bk-stat-group-cols": c ? String(c) : "" }), c ? this.internals.states.add("balanced") : this.internals.states.delete("balanced");
		};
	}
	willUpdate(a) {
		a.has("min") && e(this, { "--_bk-stat-group-min": r(this.min) ? `var(--bk-width-${this.min})` : "" });
	}
	updated() {
		this.watch();
	}
	watch = () => {
		let a = new Set(this.renderRoot.querySelector("slot")?.assignedElements() ?? []), t = this.renderRoot.querySelector(".probe");
		t && a.add(t);
		for (let t of this.observed) a.has(t) || this.sizes.unobserve(t);
		for (let t of a) this.observed.has(t) || this.sizes.observe(t);
		this.observed = a, this.layout.request();
	};
	async getUpdateComplete() {
		let a;
		do
			a = await super.getUpdateComplete(), await this.layout.done;
		while (this.isUpdatePending);
		return a;
	}
	render() {
		return a`<div class="clip"><div class="row" part="row"><slot @slotchange=${this.watch}></slot><span class="probe" aria-hidden="true"></span></div></div>`;
	}
};
i("bk-stat-group", l);
export { l as BkStatGroup };
