import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/layout-C9YVmIWa.js";
import "./chunks/loading-DJ3qrupp.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/anchor-D-2u6MTc.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CJ2S_vwM.js";
import "./bk-spinner.js";
import "./chunks/shortcuts-CDgliryp.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BFiXnMTZ.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/late-Czs2vxvw.js";
import "./chunks/clipboard-9veLlMDp.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/undo-sFTjA9Vs.js";
import "./chunks/form-control-6Z_JN_KC.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as e } from "./chunks/repeat-DbhVnEkP.js";
import { t as o } from "./chunks/same-data-Cn9XjJGn.js";
import { t as s } from "./chunks/announcer-ChnNRclB.js";
import { n as d, t as l } from "./chunks/events-CslF_ewR.js";
import { n as r } from "./chunks/slots-BPZzc_Aq.js";
import { c, t as f } from "./chunks/i18n-B_REup1t.js";
import { t as p } from "./chunks/styles-BzahBZEO.js";
import "./bk-button.js";
import { t as m } from "./chunks/if-defined-Jy3ojgpy.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
// dist/i18n/parts/en/components/bk-filter-bar.js
c("en", "components/bk-filter-bar", {
	clear: "Clear",
	filterBarClear: "Clear all",
	filterBarLabel: "Active filters",
	filtersActive: {
		"=0": "No filters active",
		one: "{count} filter active",
		other: "{count} filters active"
	},
	remove: "Remove"
});
// dist/components/bk-filter-bar.js
var h = class extends i {
	static properties = {
		items: {
			attribute: !1,
			hasChanged: o
		},
		label: {},
		clearLabel: { attribute: "clear-label" }
	};
	i18n = new f(this);
	slots = new r(this);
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
		super.updated(a), a.has("items") && this.userChange && (this.userChange = !1, s(this.i18n.t("filtersActive", { count: this.items.length })), this.hadFocus && !this.items.length && !this.matches(":focus-within") && this.querySelector("[slot='start']")?.focus(), this.hadFocus = !1);
	}
	onRemove(a, n) {
		a.stopPropagation(), this.userChange = !0, this.hadFocus = this.matches(":focus-within"), d(this, "remove", { key: n }, !0) || (this.userChange = !1);
	}
	onClear() {
		this.userChange = !0, this.hadFocus = this.matches(":focus-within"), l(this, "clear");
	}
	render() {
		let u = this.items ?? [];
		return a`<div class="bar" part="base" ?hidden=${!u.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${u.length ? a`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${e(u, (a) => a.key, (n) => a`<bk-chip removable value=${n.key} icon=${m(n.icon)} @remove=${(a) => this.onRemove(a, n.key)}>${n.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : n}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
t("bk-filter-bar", h);
export { h as BkFilterBar };
