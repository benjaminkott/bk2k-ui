import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/late-DddvZkiF.js";
import "./chunks/clipboard-CcAHCFMh.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/undo-sFTjA9Vs.js";
import "./chunks/form-control-Br-yW5kK.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/repeat-DbhVnEkP.js";
import { t as e } from "./chunks/define-C1_30Ewy.js";
import { t as o } from "./chunks/announcer-ChnNRclB.js";
import { n as s, t as r } from "./chunks/events-CslF_ewR.js";
import { t as d } from "./chunks/slots-Cd1uug7b.js";
import { c, l, t as f } from "./chunks/i18n-PfFKELlG.js";
import { t as p } from "./chunks/styles-BFPFCrrC.js";
import "./bk-button.js";
import { t as m } from "./chunks/if-defined-Jy3ojgpy.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
// dist/i18n/parts/load/components/bk-filter-bar.js
l("en", "components/bk-filter-bar", {
	clear: "Clear",
	filterBarClear: "Clear all",
	filterBarLabel: "Active filters",
	filtersActive: {
		"=0": "No filters active",
		one: "{count} filter active",
		other: "{count} filters active"
	},
	remove: "Remove"
}), c("components/bk-filter-bar", { de: () => import("./chunks/bk-filter-bar-Lpq1yXEC.js") });
// dist/components/bk-filter-bar.js
var h = class extends t {
	static properties = {
		items: { attribute: !1 },
		label: {},
		clearLabel: { attribute: "clear-label" }
	};
	i18n = new f(this);
	slots = new d(this);
	userChange = !1;
	hadFocus = !1;
	constructor() {
		super(), this.items = [];
	}
	static styles = [p, u`
    :host { display: block; min-inline-size: 0; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-filter-bar-gap, var(--bk-space-cluster)); }
    .bar[hidden], [hidden] { display: none; }
  `];
	updated(a) {
		super.updated(a), a.has("items") && this.userChange && (this.userChange = !1, o(this.i18n.t("filtersActive", { count: this.items.length })), this.hadFocus && !this.items.length && !this.matches(":focus-within") && this.querySelector("[slot='start']")?.focus(), this.hadFocus = !1);
	}
	onRemove(a, n) {
		a.stopPropagation(), this.userChange = !0, this.hadFocus = this.matches(":focus-within"), s(this, "remove", { key: n }, !0) || (this.userChange = !1);
	}
	onClear() {
		this.userChange = !0, this.hadFocus = this.matches(":focus-within"), r(this, "clear");
	}
	render() {
		let t = this.items ?? [];
		return a`<div class="bar" part="base" ?hidden=${!t.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${t.length ? a`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${i(t, (a) => a.key, (n) => a`<bk-chip removable value=${n.key} icon=${m(n.icon)} @remove=${(a) => this.onRemove(a, n.key)}>${n.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : n}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
e("bk-filter-bar", h);
export { h as BkFilterBar };
