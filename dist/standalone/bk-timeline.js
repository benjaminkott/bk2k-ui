import "./chunks/tokens-B-dk20vn.js";
import "./chunks/same-data-Cn9XjJGn.js";
import "./chunks/heading-text-CsP-aKnp.js";
import "./chunks/i18n-CZhU98gG.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/format-CSYS1wNE.js";
import "./chunks/slots-C2tjcZWf.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/info-oLiVyFm8.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as n } from "./chunks/styles-BzahBZEO.js";
import "./bk-timeline-item.js";
// dist/components/bk-timeline.js
var e = class extends i {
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
	willUpdate(a) {
		super.willUpdate(a), this.internals.ariaLabel = this.label || null;
	}
	render() {
		return a`<div class="list" part="base"><slot></slot></div>`;
	}
};
t("bk-timeline", e);
export { e as BkTimeline };
