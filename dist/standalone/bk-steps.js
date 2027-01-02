import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { W as e, X as t, _ as n, at as r, lt as i, q as a } from "./chunks/base-BHYrK8c5.js";
import { v as o } from "./chunks/parts-wdcVs4U-.js";
import "./bk-steps-item.js";
// dist/components/bk-steps.js
var s = class extends t {
	static properties = {
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		narrow: {
			reflect: !0,
			useDefault: !0
		}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.orientation = "vertical", this.variant = "default", this.label = "", this.narrow = "column", this.internals.role = "list";
	}
	static styles = [n, i`
    /* The steps read these private variables; their own tokens still win. */
    :host {
      display: block;
      --_bk-steps-m: var(--bk-icon-lg); --_bk-steps-icon: var(--bk-icon-sm); --_bk-steps-sp: var(--bk-space-flow);
      --_bk-steps-title: var(--bk-type-body); --_bk-steps-line-min: var(--bk-space-2);
    }
    .list { display: flex; flex-direction: column; }
    :host([orientation="horizontal"]) { container-type: inline-size; }
    @container (min-width: 32rem) { :host([orientation="horizontal"]) .list { flex-direction: row; align-items: flex-start; } }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null;
	}
	updated(e) {
		super.updated(e), this.refreshSteps();
	}
	children$ = new e(this);
	refreshSteps() {
		let e = 0;
		for (let t of this.children) t.localName === "bk-steps-item" && (e++, t.hasUpdated && t.requestUpdate());
		o(this, { "--_bk-steps-count": String(Math.max(e, 1)) });
	}
	render() {
		return r`<div class="list" part="base"><slot @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot></div>`;
	}
};
a("bk-steps", s);
export { s as BkSteps };
