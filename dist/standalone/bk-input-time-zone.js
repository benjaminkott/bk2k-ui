import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/live-ISisUpQe.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/styles-BFPFCrrC.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/i18n-PfFKELlG.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-skeleton.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/match-BR7lDvXv.js";
import "./chunks/options-DnGTFKH3.js";
import "./chunks/sheet-Cq4aw3kI.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-8bjDarmA.js";
import "./chunks/close-Bk0WdZF6.js";
import "./chunks/text-field-DTflR3o7.js";
import "./chunks/scroll-CM_RS1CY.js";
import "./chunks/virtual-D4NrKrUg.js";
import "./chunks/choice-field-C4TylH9L.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/late-DEhj91CR.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./chunks/clipboard-C1puzBGv.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/undo-sFTjA9Vs.js";
import "./bk-chip.js";
import "./bk-spinner.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/tags-CgAhFNum.js";
import "./chunks/add-Bki_Hz9C.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/search-JvoKTUkt.js";
import { u as e } from "./chunks/lit-CE6ENMV5.js";
import { t } from "./chunks/define-WfZfIn-y.js";
import { BkCombobox as n } from "./bk-combobox.js";
// dist/components/bk-input-time-zone.js
var r = /* @__PURE__ */ new WeakMap();
function i(e, t, n) {
	return e.formatToParts(t).find((e) => e.type === n)?.value ?? "";
}
var a;
function o(e, t) {
	let n = /* @__PURE__ */ new Date();
	return [...e].sort().flatMap((e) => {
		try {
			let a = new Intl.DateTimeFormat(t, {
				timeZone: e,
				timeZoneName: "shortOffset"
			}), o = new Intl.DateTimeFormat(t, {
				timeZone: e,
				timeZoneName: "longGeneric"
			}), s = new Intl.DateTimeFormat(t, {
				timeZone: e,
				timeStyle: "short"
			}), c = i(a, n, "timeZoneName").replace(/^GMT/, "UTC") || "UTC", l = i(o, n, "timeZoneName"), u = {
				value: e,
				label: e,
				meta: `${c} · ${s.format(n)}`
			}, d = e.slice(e.lastIndexOf("/") + 1);
			return r.set(u, `${e} ${d} ${l} ${c} ${c.replace("UTC", "")}`.replace(/_/g, " ").toLowerCase()), [u];
		} catch {
			return [];
		}
	});
}
var s = class extends n {
	static properties = {
		...n.properties,
		locale: {}
	};
	built = "";
	constructor() {
		super(), this.locale = "", this.value = new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", this.filter = (e, t) => {
			let n = r.get(e) ?? "";
			return t.toLowerCase().split(/\s+/).filter(Boolean).every((e) => n.includes(e.replace(/_/g, " ")));
		};
	}
	static styles = [...n.styles, e`
    [role="option"] .meta { color: var(--bk-input-time-zone-offset-color, var(--bk-listbox-option-meta-color, var(--bk-text-muted))); font-variant-numeric: tabular-nums; }
  `];
	buildOptions(e, t) {
		(a?.locale !== e || a.minute !== t) && (a = {
			locale: e,
			minute: t,
			options: o(function() {
				let e = Intl.supportedValuesOf?.("timeZone") ?? ["UTC"];
				return e.includes("UTC") ? e : [...e, "UTC"].sort();
			}(), e)
		});
		let n = this.value;
		return !n || a.options.some((e) => e.value === n) ? a.options : [...a.options, ...o([n], e)].sort((e, t) => e.value < t.value ? -1 : 1);
	}
	willUpdate(e) {
		let t = Math.floor(Date.now() / 6e4), n = `${this.locale || this.i18n.locale}|${t}`;
		(this.options.length === 0 || this.built !== n && (e.has("locale") || e.has("expanded"))) && (this.options = this.buildOptions(this.locale || this.i18n.locale, t), this.built = n), super.willUpdate(e);
	}
};
t("bk-input-time-zone", s);
export { s as BkInputTimeZone };
