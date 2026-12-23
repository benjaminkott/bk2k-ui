import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/clipboard-CIIiI2y1.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/error-VFmU_dyR.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/undo-CtWJZ_3L.js";
import "./chunks/form-control-DprpWYED.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/repeat-uattpm7y.js";
import { t as a } from "./chunks/define-C0eNrWwq.js";
import { t as o } from "./chunks/announcer-6tMlCOq1.js";
import { n as s, t as c } from "./chunks/events-CslF_ewR.js";
import { t as l } from "./chunks/slots-BtFY2vtW.js";
import { c as u, l as d, t as f } from "./chunks/i18n-Bmm0-lrE.js";
import { t as p } from "./chunks/styles-QZza-cKi.js";
import "./bk-button.js";
import { t as m } from "./chunks/if-defined-Cl56BkEC.js";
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
}), u("components/bk-filter-bar", { de: () => import("./chunks/bk-filter-bar-79UpfvUV.js") });
// dist/components/bk-filter-bar.js
var h = class extends n {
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
      ${n.length ? e`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${i(n, (e) => e.key, (t) => e`<bk-chip removable value=${t.key} icon=${m(t.icon)} @remove=${(e) => this.onRemove(e, t.key)}>${t.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : t}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
	}
};
a("bk-filter-bar", h);
export { h as BkFilterBar };
