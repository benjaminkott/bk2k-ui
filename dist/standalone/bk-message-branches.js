import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/i18n-CEhOMRwM.js";
import { t as a } from "./chunks/define-CPJ_o_GO.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/styles-Bz8F79EW.js";
import "./bk-button.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
// dist/components/bk-message-branches.js
var c = class extends r {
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
	i18n = new i(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.index = 1, this.count = 1, this.internals.role = "group";
	}
	static styles = [s, t`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-0); }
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
		r !== n && (this.index = r, o(this, "change"));
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("branchesLabel"), this.hidden = this.clamped.count < 2;
	}
	render() {
		let { count: t, index: r } = this.clamped;
		return e`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${r <= 1 ? this.i18n.t("branchFirst") : n} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", {
			index: r,
			count: t
		})}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${r >= t ? this.i18n.t("branchLast") : n} @click=${() => this.step(1)}></bk-button>`;
	}
};
a("bk-message-branches", c);
export { c as BkMessageBranches };
