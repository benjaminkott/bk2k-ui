import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/i18n-C25ICsGB.js";
import "./chunks/slots-KIBWtW6G.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-4h4PQF9W.js";
import "./bk-spinner.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/block-BnkC6tdx.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/link-CIun9N24.js";
import "./chunks/remove-3A4Fpn3J.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-DLf_4gxE.js";
import { t as i } from "./chunks/host-vars-DTKbhBPu.js";
import { t as a } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-steps-item.js";
// dist/components/bk-steps.js
var o = class extends t {
	static properties = {
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	internals = this.attachInternals();
	constructor() {
		super(), this.orientation = "vertical", this.label = "", this.internals.role = "list";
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
		super.updated(e), e.has("orientation") && this.refreshSteps();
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
