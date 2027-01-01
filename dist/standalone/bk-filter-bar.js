import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Ck7O1K0a.js";
import "./chunks/clipboard-QGrwc8Rf.js";
import "./chunks/icons-shared-CPoecUeC.js";
import "./chunks/scroll-edges-DIdpj1jJ.js";
import { K as e, W as s, Y as n, _ as m, c, ct as u, it as o, t, tt as i } from "./chunks/base-BmP-RTiA.js";
import { t as l } from "./chunks/repeat-YNNYmT_0.js";
import { a, st as d } from "./chunks/common-CB91Ehn2.js";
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
var h = class extends n {
	static properties = {
		items: {
			attribute: !1,
			hasChanged: a
		},
		label: {},
		clearLabel: { attribute: "clear-label" }
	};
	i18n = new t(this);
	slots = new s(this);
	userChange = !1;
	hadFocus = !1;
	constructor() {
		super(), this.items = [];
	}
	static styles = [m, u`
    :host { display: block; min-inline-size: 0; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-filter-bar-gap, var(--bk-space-cluster)); }
    .bar[hidden], [hidden] { display: none; }
  `];
	updated(e) {
		super.updated(e), e.has("items") && this.userChange && (this.userChange = !1, r(this.i18n.t("filtersActive", { count: this.items.length })), this.hadFocus && !this.items.length && !this.matches(":focus-within") && this.querySelector("[slot='start']")?.focus(), this.hadFocus = !1);
	}
	onRemove(e, s) {
		e.stopPropagation(), this.userChange = !0, this.hadFocus = this.matches(":focus-within"), f(this, "remove", { key: s }, !0) || (this.userChange = !1);
	}
	onClear() {
		this.userChange = !0, this.hadFocus = this.matches(":focus-within"), p(this, "clear");
	}
	render() {
		let e = this.items ?? [];
		return o`<div class="bar" part="base" ?hidden=${!e.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${e.length ? o`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${l(e, (e) => e.key, (e) => o`<bk-chip removable value=${e.key} icon=${d(e.icon)} @remove=${(s) => this.onRemove(s, e.key)}>${e.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : i}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
e("bk-filter-bar", h);
export { h as BkFilterBar };
