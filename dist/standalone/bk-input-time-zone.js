import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/live-Cp7PpI3U.js";
import "./chunks/anchor-CTm-xIGo.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/style-map-B97Ikipr.js";
import "./chunks/styles-QZza-cKi.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/i18n-Bkei1H2i.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-DxwIeCXS.js";
import "./chunks/warning-BxRrPipZ.js";
import "./bk-status-dot.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/image-t401521J.js";
import "./chunks/person-DE-elrsL.js";
import "./chunks/remove-3A4Fpn3J.js";
import "./chunks/schedule-DyvwyPft.js";
import "./bk-avatar.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./bk-skeleton.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-DliN-hWf.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-rKa7kgH3.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-Bjo2tmCx.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./chunks/virtual-CbbY8if5.js";
import "./chunks/choice-field-Dvw7pJ4_.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-B4xWBulv.js";
import "./chunks/shortcuts-B2KKCykT.js";
import "./chunks/clipboard-Cf56qEy3.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/undo-BqrhmdQf.js";
import "./bk-chip.js";
import "./bk-spinner.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/tags-BitDZegW.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/search-Cm9mOqRy.js";
import { u as e } from "./chunks/lit-DhzMfPbw.js";
import { t } from "./chunks/define-CYsaBO-m.js";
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
