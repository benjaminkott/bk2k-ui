import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/tokens-DG-CTQUZ.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CQXAArPQ.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-CoBb_GtV.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/late-y8aQ8FDH.js";
import "./chunks/clipboard-G9die2d1.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/undo-BqrhmdQf.js";
import "./chunks/form-control-D2cms1F3.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-D8x-qXgH.js";
import { t as i } from "./chunks/repeat-Dxf3qZZl.js";
import { t as a } from "./chunks/define-DLf_4gxE.js";
import { t as o } from "./chunks/announcer-6tMlCOq1.js";
import { n as s, t as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/slots-KIBWtW6G.js";
import { c as u, l as d, t as f } from "./chunks/i18n-C25ICsGB.js";
import { t as p } from "./chunks/styles-R5Ao6OjN.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
// dist/i18n/parts/load/components/bk-filter-bar.js
d("en", "components/bk-filter-bar", {
	clear: "Clear",
	filterBarClear: "Clear all",
	filterBarLabel: "Active filters",
	filtersActive: {
		"=0": "No filters active",
		one: "{count} filter active",
		other: "{count} filters active"
	},
	remove: "Remove"
}), u("components/bk-filter-bar", { de: () => import("./chunks/bk-filter-bar-Chn24Wos.js") });
// dist/components/bk-filter-bar.js
var m = class extends n {
	static properties = {
		items: { attribute: !1 },
		label: {},
		clearLabel: { attribute: "clear-label" }
	};
	i18n = new f(this);
	slots = new l(this);
	userChange = !1;
	hadFocus = !1;
	constructor() {
		super(), this.items = [];
	}
	static styles = [p, r`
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
		let n = this.items ?? [];
		return e`<div class="bar" part="base" ?hidden=${!n.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${n.length ? e`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${i(n, (e) => e.key, (t) => e`<bk-chip removable value=${t.key} @remove=${(e) => this.onRemove(e, t.key)}>${t.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : t}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
a("bk-filter-bar", m);
export { m as BkFilterBar };
