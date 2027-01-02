import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/heading-text-C8iPG7uX.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/format-Hr3ZRHoc.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import { X as e, _ as t, at as n, lt as r, q as i } from "./chunks/base-BHYrK8c5.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var a = class extends e {
	static properties = { label: {} };
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.internals.role = "list";
	}
	static styles = [t, r`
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
		return n`<div class="list" part="base"><slot></slot></div>`;
	}
};
i("bk-timeline", a);
export { a as BkTimeline };
