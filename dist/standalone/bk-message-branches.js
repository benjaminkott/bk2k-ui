import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-CLabnPBi.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { c as i, l as a, t as o } from "./chunks/i18n-BrtEqEf8.js";
import { t as s } from "./chunks/define-CYsaBO-m.js";
import { t as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/i18n/parts/load/components/bk-message-branches.js
a("en", "components/bk-message-branches", {
	branchFirst: "This is the first version",
	branchLast: "This is the last version",
	branchNext: "Next version",
	branchPosition: "{index} of {count}",
	branchPrevious: "Previous version",
	branchesLabel: "Versions"
}), i("components/bk-message-branches", { de: () => import("./chunks/bk-message-branches-D7Z43jxE.js") });
// dist/components/bk-message-branches.js
var u = class extends n {
	static properties = {
		index: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		count: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		label: {}
	};
	i18n = new o(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.index = 1, this.count = 1, this.internals.role = "group";
	}
	static styles = [l, r`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-0); }
    :host(:state(single)) { display: none; }
    .position {
      min-inline-size: 3ch; text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap;
      font-size: var(--bk-message-branches-font-size, var(--bk-text-xs)); color: var(--bk-message-branches-fg, var(--bk-text-muted));
    }
  `];
	get clamped() {
		let e = Math.max(0, Math.floor(this.count || 0));
		return {
			count: e,
			index: Math.min(Math.max(1, Math.floor(this.index || 1)), Math.max(1, e))
		};
	}
	step(e) {
		let { count: t, index: n } = this.clamped, r = Math.min(Math.max(1, n + e), Math.max(1, t));
		r !== n && (this.index = r, c(this, "change"));
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("branchesLabel"), this.clamped.count < 2 ? this.internals.states.add("single") : this.internals.states.delete("single");
	}
	render() {
		let { count: n, index: r } = this.clamped;
		return e`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${r <= 1 ? this.i18n.t("branchFirst") : t} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", {
			index: r,
			count: n
		})}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${r >= n ? this.i18n.t("branchLast") : t} @click=${() => this.step(1)}></bk-button>`;
	}
};
s("bk-message-branches", u);
export { u as BkMessageBranches };
