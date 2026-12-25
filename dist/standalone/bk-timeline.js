import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/heading-text-C4Xoz-tt.js";
import "./chunks/i18n-D3y5_9G0.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-BNlDjox6.js";
import "./chunks/slots-DwXlEYGR.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/info-oLiVyFm8.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-bCbYtSG7.js";
import { t as i } from "./chunks/styles-X0gPQvC3.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var e = class extends t {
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
	willUpdate(a) {
		super.willUpdate(a), this.internals.ariaLabel = this.label || null;
	}
	render() {
		return a`<div class="list" part="base"><slot></slot></div>`;
	}
};
r("bk-timeline", e);
export { e as BkTimeline };
