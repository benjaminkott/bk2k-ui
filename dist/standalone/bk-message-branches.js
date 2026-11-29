import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/i18n-Da_0Hx4k.js";
import { t as o } from "./chunks/events-DQ4e9cPN.js";
import { t as s } from "./chunks/styles-cWiQpthe.js";
import "./bk-button.js";
// dist/components/bk-message-branches.js
var c = class extends e {
	static properties = {
		index: {
			type: Number,
			reflect: !0
		},
		count: {
			type: Number,
			reflect: !0
		},
		label: {}
	};
	i18n = new a(this);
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
		let { count: e, index: t } = this.clamped;
		return i`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${t <= 1 ? this.i18n.t("branchFirst") : n} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", {
			index: t,
			count: e
		})}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${t >= e ? this.i18n.t("branchLast") : n} @click=${() => this.step(1)}></bk-button>`;
	}
};
r("bk-message-branches", c);
export { c as BkMessageBranches };
