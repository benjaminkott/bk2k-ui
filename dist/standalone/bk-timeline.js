import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/styles-DK6FAWjz.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var a = class extends e {
	static properties = { label: {} };
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.internals.role = "list";
	}
	static styles = [i, t`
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
		return r`<div class="list" part="base"><slot></slot></div>`;
	}
};
n("bk-timeline", a);
export { a as BkTimeline };
