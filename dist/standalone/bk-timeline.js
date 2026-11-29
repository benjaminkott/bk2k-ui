import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/styles-BOJehZUz.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var a = class extends e {
	static properties = {
		label: {},
		density: { reflect: !0 }
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.density = "default", this.internals.role = "list";
	}
	static styles = [i, t`
    /* Density reaches the items through private variables: their own tokens still win. Every timeline sets all of
       them, so a timeline inside an item does not take the density of the outer one. */
    :host {
      display: block;
      --_bk-tl-m: var(--bk-icon-lg); --_bk-tl-sp: var(--bk-space-flow); --_bk-tl-title: var(--bk-type-body);
      --_bk-tl-line-min: var(--bk-space-2); --_bk-tl-dot: var(--bk-space-2-5); --_bk-tl-wrap: wrap;
    }
    :host([density="compact"]) {
      --_bk-tl-m: var(--bk-icon-md); --_bk-tl-sp: var(--bk-row-pad-compact); --_bk-tl-title: var(--bk-type-small);
      --_bk-tl-line-min: 0px; --_bk-tl-dot: var(--bk-space-2); --_bk-tl-wrap: nowrap;
    }
    :host([density="comfortable"]) { --_bk-tl-sp: var(--bk-space-components); }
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
