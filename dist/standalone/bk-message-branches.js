import "./chunks/tokens-Chigt90c.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/slots-BZFhndBA.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-oxJRSr-w.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-3aSRGntl.js";
import "./chunks/shortcuts-CE-5UvY5.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { c, l, t as o } from "./chunks/i18n-D3y5_9G0.js";
import { t as s } from "./chunks/define-BakTEp2d.js";
import { t as i } from "./chunks/events-CslF_ewR.js";
import { t as e } from "./chunks/styles-X0gPQvC3.js";
import "./bk-button.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
// dist/i18n/parts/load/components/bk-message-branches.js
l("en", "components/bk-message-branches", {
	branchFirst: "This is the first version",
	branchLast: "This is the last version",
	branchNext: "Next version",
	branchPosition: "{index} of {count}",
	branchPrevious: "Previous version",
	branchesLabel: "Versions"
}), c("components/bk-message-branches", { de: () => import("./chunks/bk-message-branches-CSS3gQ8x.js") });
// dist/components/bk-message-branches.js
var r = class extends t {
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
	static styles = [e, u`
    :host { display: inline-flex; align-items: center; gap: var(--bk-space-0); }
    :host(:state(single)) { display: none; }
    .position {
      min-inline-size: 3ch; text-align: center; font-variant-numeric: tabular-nums; white-space: nowrap;
      font-size: var(--bk-message-branches-font-size, var(--bk-text-xs)); color: var(--bk-message-branches-fg, var(--bk-text-muted));
    }
  `];
	get clamped() {
		let a = Math.max(0, Math.floor(this.count || 0));
		return {
			count: a,
			index: Math.min(Math.max(1, Math.floor(this.index || 1)), Math.max(1, a))
		};
	}
	step(a) {
		let { count: n, index: t } = this.clamped, u = Math.min(Math.max(1, t + a), Math.max(1, n));
		u !== t && (this.index = u, i(this, "change"));
	}
	willUpdate() {
		this.internals.ariaLabel = this.label || this.i18n.t("branchesLabel"), this.clamped.count < 2 ? this.internals.states.add("single") : this.internals.states.delete("single");
	}
	render() {
		let { count: t, index: u } = this.clamped;
		return a`<bk-button part="previous" variant="ghost" size="sm" icon="chevron-left" label=${this.i18n.t("branchPrevious")}
        disabled-reason=${u <= 1 ? this.i18n.t("branchFirst") : n} @click=${() => this.step(-1)}></bk-button>
      <span class="position" part="position" role="status">${this.i18n.t("branchPosition", {
			index: u,
			count: t
		})}</span>
      <bk-button part="next" variant="ghost" size="sm" icon="chevron-right" label=${this.i18n.t("branchNext")}
        disabled-reason=${u >= t ? this.i18n.t("branchLast") : n} @click=${() => this.step(1)}></bk-button>`;
	}
};
s("bk-message-branches", r);
export { r as BkMessageBranches };
