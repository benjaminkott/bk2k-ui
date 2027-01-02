import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/parts-wdcVs4U-.js";
import "./chunks/hue-B9O5xeaz.js";
import "./chunks/icons-shared-D12Y9uf9.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import "./chunks/match-BtieAuj3.js";
import "./chunks/options-BABcvuou.js";
import "./chunks/sheet-CE9Rpu9q.js";
import "./chunks/virtual-A2noZjyY.js";
import "./chunks/choice-field-CnAhBV7a.js";
import "./chunks/tags-Cu8_s_4_.js";
import { lt as e, q as n } from "./chunks/base-BHYrK8c5.js";
import { t } from "./chunks/bk-combobox-DiumIWYq.js";
// dist/components/bk-input-time-zone.js
var r = /* @__PURE__ */ new WeakMap();
function i(e, n, t) {
	return e.formatToParts(n).find((e) => e.type === t)?.value ?? "";
}
var a;
function o(e, n) {
	let t = /* @__PURE__ */ new Date();
	return [...e].sort().flatMap((e) => {
		try {
			let a = new Intl.DateTimeFormat(n, {
				timeZone: e,
				timeZoneName: "shortOffset"
			}), o = new Intl.DateTimeFormat(n, {
				timeZone: e,
				timeZoneName: "longGeneric"
			}), s = new Intl.DateTimeFormat(n, {
				timeZone: e,
				timeStyle: "short"
			}), c = i(a, t, "timeZoneName").replace(/^GMT/, "UTC") || "UTC", l = i(o, t, "timeZoneName"), u = {
				value: e,
				label: e,
				meta: `${c} · ${s.format(t)}`
			}, d = e.slice(e.lastIndexOf("/") + 1);
			return r.set(u, `${e} ${d} ${l} ${c} ${c.replace("UTC", "")}`.replace(/_/g, " ").toLowerCase()), [u];
		} catch {
			return [];
		}
	});
}
var s = class extends t {
	static properties = {
		...t.properties,
		locale: {}
	};
	built = "";
	constructor() {
		super(), this.locale = "", this.value = new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", this.filter = (e, n) => {
			let t = r.get(e) ?? "";
			return n.toLowerCase().split(/\s+/).filter(Boolean).every((e) => t.includes(e.replace(/_/g, " ")));
		};
	}
	static styles = [...t.styles, e`
    [role="option"] .meta { color: var(--bk-input-time-zone-offset-color, var(--bk-listbox-option-meta-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  `];
	buildOptions(e, n) {
		(a?.locale !== e || a.minute !== n) && (a = {
			locale: e,
			minute: n,
			options: o(function() {
				let e = Intl.supportedValuesOf?.("timeZone") ?? ["UTC"];
				return e.includes("UTC") ? e : [...e, "UTC"].sort();
			}(), e)
		});
		let t = this.value;
		return !t || a.options.some((e) => e.value === t) ? a.options : [...a.options, ...o([t], e)].sort((e, n) => e.value < n.value ? -1 : 1);
	}
	willUpdate(e) {
		let n = Math.floor(Date.now() / 6e4), t = `${this.locale || this.i18n.locale}|${n}`;
		(this.options.length === 0 || this.built !== t && (e.has("locale") || e.has("expanded"))) && (this.options = this.buildOptions(this.locale || this.i18n.locale, n), this.built = t), super.willUpdate(e);
	}
};
n("bk-input-time-zone", s);
export { s as BkInputTimeZone };
