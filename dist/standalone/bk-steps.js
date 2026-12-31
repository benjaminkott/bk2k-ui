import "./chunks/tokens-B-dk20vn.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/i18n-B_REup1t.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/block-pepxl00k.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/link-BZjnN06h.js";
import "./chunks/remove-DYF_4AwL.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as n } from "./chunks/slots-BPZzc_Aq.js";
import { t as e } from "./chunks/host-vars-DdccxEVF.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import "./bk-steps-item.js";
// dist/components/bk-steps.js
var s = class extends i {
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
	static styles = [o, r`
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
	willUpdate(a) {
		super.willUpdate(a), this.internals.ariaLabel = this.label || null;
	}
	updated(a) {
		super.updated(a), this.refreshSteps();
	}
	children$ = new n(this);
	refreshSteps() {
		let a = 0;
		for (let r of this.children) r.localName === "bk-steps-item" && (a++, r.hasUpdated && r.requestUpdate());
		e(this, { "--_bk-steps-count": String(Math.max(a, 1)) });
	}
	render() {
		return a`<div class="list" part="base"><slot @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot></div>`;
	}
};
t("bk-steps", s);
export { s as BkSteps };
