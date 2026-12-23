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
import "./chunks/slots-BtFY2vtW.js";
import "./chunks/i18n-Bmm0-lrE.js";
import "./chunks/hue-Di9wAlus.js";
import "./chunks/registry-CABGb7ur.js";
import "./chunks/bk-icon-S07KCBiH.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-Cb2yzy2W.js";
import "./chunks/warning-Bdzw586k.js";
import "./bk-status-dot.js";
import "./chunks/check-Bjv5OWln.js";
import "./chunks/image-DcNEJc8Y.js";
import "./chunks/person-CMs4L3gV.js";
import "./chunks/remove-BfjZtp2L.js";
import "./chunks/schedule-D9xA-iaL.js";
import "./bk-avatar.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./bk-skeleton.js";
import "./chunks/description-D14tq06x.js";
import "./chunks/label-Cuj7cYQj.js";
import "./chunks/match-DAlKN8fk.js";
import "./chunks/options-CC4ffUE9.js";
import "./chunks/sheet-Bmfw20qP.js";
import "./chunks/field-Dju4ZVjT.js";
import "./chunks/form-control-DprpWYED.js";
import "./chunks/close-ARPw07wz.js";
import "./chunks/text-field-CKVEMEuH.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./chunks/virtual-7hZu_TX-.js";
import "./chunks/choice-field-YOLLsY9l.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-DPCOhvZi.js";
import "./chunks/shortcuts-B95c3xJg.js";
import "./chunks/clipboard-CIIiI2y1.js";
import "./chunks/error-VFmU_dyR.js";
import "./chunks/undo-CtWJZ_3L.js";
import "./bk-chip.js";
import "./bk-spinner.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/tags-BitDZegW.js";
import "./chunks/add-BTJFC3om.js";
import "./chunks/chevron-down-BFe97OTE.js";
import "./chunks/search-Chl_61WE.js";
import { u as e } from "./chunks/lit-DhzMfPbw.js";
import { t } from "./chunks/define-C0eNrWwq.js";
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
