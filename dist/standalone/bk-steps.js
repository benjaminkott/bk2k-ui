import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/icons-shared-CPoecUeC.js";
import { K as e, U as t, Y as n, _ as r, ct as i, it as a } from "./chunks/base-BmP-RTiA.js";
import { v as o } from "./chunks/parts-Ck7O1K0a.js";
import "./bk-steps-item.js";
// dist/components/bk-steps.js
var s = class extends n {
	static properties = {
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.orientation = "vertical", this.variant = "default", this.label = "", this.internals.role = "list";
	}
	static styles = [r, i`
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
	children$ = new t(this);
	refreshSteps() {
		let e = 0;
		for (let t of this.children) t.localName === "bk-steps-item" && (e++, t.hasUpdated && t.requestUpdate());
		o(this, { "--_bk-steps-count": String(Math.max(e, 1)) });
	}
	render() {
		return a`<div class="list" part="base"><slot @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot></div>`;
	}
};
e("bk-steps", s);
export { s as BkSteps };
