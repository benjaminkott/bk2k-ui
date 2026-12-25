import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/i18n-PfFKELlG.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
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
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-C1_30Ewy.js";
import { t as i } from "./chunks/host-vars-DdccxEVF.js";
import { t as e } from "./chunks/styles-BFPFCrrC.js";
import "./bk-steps-item.js";
// dist/components/bk-steps.js
var o = class extends t {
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
	static styles = [e, n`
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
		super.updated(a), (a.has("orientation") || a.has("variant")) && this.refreshSteps();
	}
	refreshSteps() {
		let a = 0;
		for (let t of this.children) t.localName === "bk-steps-item" && (a++, t.requestUpdate());
		i(this, { "--_bk-steps-count": String(Math.max(a, 1)) });
	}
	render() {
		return a`<div class="list" part="base"><slot @slotchange=${this.refreshSteps}></slot></div>`;
	}
};
r("bk-steps", o);
export { o as BkSteps };
