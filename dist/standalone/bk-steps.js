import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/i18n-Bmm0-lrE.js";
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./bk-spinner.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/block-Bs9HUlzu.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/chevron-down-BFe97OTE.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/error-VFmU_dyR.js";
import "./chunks/link-D-snaeBO.js";
import "./chunks/remove-BfjZtp2L.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/define-C0eNrWwq.js";
import { t as i } from "./chunks/host-vars-B8vg3QrR.js";
import { t as a } from "./chunks/styles-QZza-cKi.js";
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
	static styles = [a, n`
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
	willUpdate(e) {
		super.willUpdate(e), this.internals.ariaLabel = this.label || null;
	}
	updated(e) {
		super.updated(e), (e.has("orientation") || e.has("variant")) && this.refreshSteps();
	}
	refreshSteps() {
		let e = 0;
		for (let t of this.children) t.localName === "bk-steps-item" && (e++, t.requestUpdate());
		i(this, { "--_bk-steps-count": String(Math.max(e, 1)) });
	}
	render() {
		return e`<div class="list" part="base"><slot @slotchange=${this.refreshSteps}></slot></div>`;
	}
};
r("bk-steps", o);
export { o as BkSteps };
