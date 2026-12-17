import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/heading-text-CEejzHdX.js";
import "./chunks/i18n-BrtEqEf8.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-C0dVUgMG.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/info-DxwIeCXS.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/define-CYsaBO-m.js";
import { t as i } from "./chunks/styles-QZza-cKi.js";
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
