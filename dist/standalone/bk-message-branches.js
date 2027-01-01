import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { K as e, Y as o, _ as n, c, ct as i, it as a, t, tt as s } from "./chunks/base-BmP-RTiA.js";
import { g as r } from "./chunks/state-C5jUTwtS.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/icons-shared-CPoecUeC.js";
// dist/i18n/parts/en/components/bk-message-branches.js
c("en", "components/bk-message-branches", {
	branchFirst: "This is the first version",
	branchLast: "This is the last version",
	branchNext: "Next version",
	branchPosition: "{index} of {count}",
	branchPrevious: "Previous version",
	branchesLabel: "Versions"
});
// dist/components/bk-message-branches.js
var l = class extends o {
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
	i18n = new t(this);
	internals = this.attachInternals();
	constructor() {
		super(), this.index = 1, this.count = 1, this.internals.role = "group";
	}
	static styles = [n, i`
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
		let { count: o, index: n } = this.clamped, c = Math.min(Math.max(1, n + e), Math.max(1, o));
		c !== n && (this.index = c, r(this, "change"));
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("branchesLabel"), this.clamped.count < 2 ? this.internals.states.add("single") : this.internals.states.delete("single");
	}
	render() {
		let { count: e, index: o } = this.clamped;
		return a`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${o <= 1 ? this.i18n.t("branchFirst") : s} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", {
			index: o,
			count: e
		})}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${o >= e ? this.i18n.t("branchLast") : s} @click=${() => this.step(1)}></bk-button>`;
	}
};
e("bk-message-branches", l);
export { l as BkMessageBranches };
