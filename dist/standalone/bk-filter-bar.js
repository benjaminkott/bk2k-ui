import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-D5nfJz_H.js";
import { t as a } from "./chunks/repeat-BYCV8B00.js";
import { t as o } from "./chunks/announcer-haFcvqbe.js";
import { n as s, t as c } from "./chunks/events-DQ4e9cPN.js";
import { t as l } from "./chunks/slots-CS9tU4ID.js";
import { t as u } from "./chunks/i18n-CzvfUhTl.js";
import { t as d } from "./chunks/styles-D8KtnTo9.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
// dist/components/bk-filter-bar.js
var f = class extends e {
	static properties = {
		items: { attribute: !1 },
		label: {},
		clearLabel: { attribute: "clear-label" }
	};
	i18n = new u(this);
	slots = new l(this);
	userChange = !1;
	hadFocus = !1;
	constructor() {
		super(), this.items = [];
	}
	static styles = [d, t`
    :host { display: block; min-inline-size: 0; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-filter-bar-gap, var(--bk-space-cluster)); }
    .bar[hidden], [hidden] { display: none; }
  `];
	updated(e) {
		super.updated(e), e.has("items") && this.userChange && (this.userChange = !1, o(this.i18n.t("filtersActive", { count: this.items.length })), this.hadFocus && !this.items.length && !this.matches(":focus-within") && this.querySelector("[slot='start']")?.focus(), this.hadFocus = !1);
	}
	onRemove(e, t) {
		e.stopPropagation(), this.userChange = !0, this.hadFocus = this.matches(":focus-within"), s(this, "remove", { key: t }, !0) || (this.userChange = !1);
	}
	onClear() {
		this.userChange = !0, this.hadFocus = this.matches(":focus-within"), c(this, "clear");
	}
	render() {
		let e = this.items ?? [];
		return i`<div class="bar" part="base" ?hidden=${!e.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${e.length ? i`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${a(e, (e) => e.key, (e) => i`<bk-chip removable value=${e.key} @remove=${(t) => this.onRemove(t, e.key)}>${e.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : n}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
r("bk-filter-bar", f);
export { f as BkFilterBar };
