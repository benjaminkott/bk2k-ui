import { l as e } from "./chunks/lit-CWIsG8Ds.js";
import { t } from "./chunks/define-Ds9vvTxJ.js";
import { BkCombobox as n } from "./bk-combobox.js";
// dist/components/bk-input-time-zone.js
var r = /* @__PURE__ */ new WeakMap();
function i() {
	let e = Intl.supportedValuesOf?.("timeZone") ?? ["UTC"];
	return e.includes("UTC") ? e : [...e, "UTC"].sort();
}
var a = () => new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
function o(e, t, n) {
	return e.formatToParts(t).find((e) => e.type === n)?.value ?? "";
}
var s = class extends n {
	static properties = {
		...n.properties,
		locale: {}
	};
	built = "";
	constructor() {
		super(), this.locale = "", this.value = a(), this.filter = (e, t) => {
			let n = r.get(e) ?? "";
			return t.toLowerCase().split(/\s+/).filter(Boolean).every((e) => n.includes(e.replace(/_/g, " ")));
		};
	}
	static styles = [...n.styles, e`
    [role="option"] .meta { color: var(--bk-input-time-zone-offset-color, var(--bk-listbox-option-meta-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  `];
	buildOptions() {
		let e = this.locale || this.i18n.locale, t = /* @__PURE__ */ new Date(), n = new Set(i()), a = this.value;
		return a && n.add(a), [...n].sort().flatMap((n) => {
			try {
				let i = new Intl.DateTimeFormat(e, {
					timeZone: n,
					timeZoneName: "shortOffset"
				}), a = new Intl.DateTimeFormat(e, {
					timeZone: n,
					timeZoneName: "longGeneric"
				}), s = new Intl.DateTimeFormat(e, {
					timeZone: n,
					timeStyle: "short"
				}), c = o(i, t, "timeZoneName").replace(/^GMT/, "UTC") || "UTC", l = o(a, t, "timeZoneName"), u = {
					value: n,
					label: n,
					meta: `${c} · ${s.format(t)}`
				}, d = n.slice(n.lastIndexOf("/") + 1);
				return r.set(u, `${n} ${d} ${l} ${c} ${c.replace("UTC", "")}`.replace(/_/g, " ").toLowerCase()), [u];
			} catch {
				return [];
			}
		});
	}
	willUpdate(e) {
		let t = Math.floor(Date.now() / 6e4), n = `${this.locale || this.i18n.locale}|${t}`;
		(this.options.length === 0 || this.built !== n && (e.has("locale") || e.has("expanded"))) && (this.options = this.buildOptions(), this.built = n), super.willUpdate(e);
	}
};
t("bk-input-time-zone", s);
export { s as BkInputTimeZone };
