import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/heading-text-BKMzCY5q.js";
import "./chunks/i18n-D71puL-b.js";
import "./chunks/format-Dj4SzErj.js";
import "./chunks/slots-KrBbC9yh.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/info-DxwIeCXS.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BvAAyfAu.js";
import { t as i } from "./chunks/styles-DasXxGNe.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var a = class extends t {
	static properties = { label: {} };
	internals = this.attachInternals();
	constructor() {
		super(), this.label = "", this.internals.role = "list";
	}
	static styles = [i, n`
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
		return e`<div class="list" part="base"><slot></slot></div>`;
	}
};
r("bk-timeline", a);
export { a as BkTimeline };
