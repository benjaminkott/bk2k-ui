import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/clipboard-CZ3R4Kgl.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./chunks/scroll-edges-CynFWf01.js";
import { G as e, X as i, _ as n, at as m, c, lt as u, nt as o, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { t as l } from "./chunks/repeat-DW1Vh5Je.js";
import { a, st as d } from "./chunks/common-DByvcmBg.js";
import { _ as f, g as p, r } from "./chunks/state-C5jUTwtS.js";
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
			hasChanged: a
		},
		label: {},
		clearLabel: { attribute: "clear-label" }
	};
	i18n = new t(this);
	slots = new e(this);
	userChange = !1;
	hadFocus = !1;
	constructor() {
		super(), this.items = [];
	}
	static styles = [n, u`
    :host { display: block; min-inline-size: 0; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-filter-bar-gap, var(--bk-space-cluster)); }
    .bar[hidden], [hidden] { display: none; }
  `];
	updated(e) {
		super.updated(e), e.has("items") && this.userChange && (this.userChange = !1, r(this.i18n.t("filtersActive", { count: this.items.length })), this.hadFocus && !this.items.length && !this.matches(":focus-within") && this.querySelector("[slot='start']")?.focus(), this.hadFocus = !1);
	}
	onRemove(e, i) {
		e.stopPropagation(), this.userChange = !0, this.hadFocus = this.matches(":focus-within"), f(this, "remove", { key: i }, !0) || (this.userChange = !1);
	}
	onClear() {
		this.userChange = !0, this.hadFocus = this.matches(":focus-within"), p(this, "clear");
	}
	render() {
		let e = this.items ?? [];
		return m`<div class="bar" part="base" ?hidden=${!e.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${e.length ? m`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${l(e, (e) => e.key, (e) => m`<bk-chip removable value=${e.key} icon=${d(e.icon)} @remove=${(i) => this.onRemove(i, e.key)}>${e.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : o}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
s("bk-filter-bar", h);
export { h as BkFilterBar };
