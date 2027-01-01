import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/heading-text-R9CDVeNx.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/format-Bv4ecaql.js";
import "./chunks/icons-shared-CPoecUeC.js";
import { K as e, Y as t, _ as n, ct as r, it as i } from "./chunks/base-BmP-RTiA.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var a = class extends t {
	static properties = { label: {} };
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.internals.role = "list";
	}
	static styles = [n, r`
    /* The items read these private variables; their own tokens still win. */
    :host {
      display: block;
      --_bk-tl-m: var(--bk-icon-lg); --_bk-tl-sp: var(--bk-space-flow); --_bk-tl-title: var(--bk-type-body);
      --_bk-tl-line-min: var(--bk-space-2); --_bk-tl-dot: var(--bk-space-2-5); --_bk-tl-wrap: wrap;
    }
    .list { display: flex; flex-direction: column; }
  `];
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null;
	}
	render() {
		return i`<div class="list" part="base"><slot></slot></div>`;
	}
};
e("bk-timeline", a);
export { a as BkTimeline };
