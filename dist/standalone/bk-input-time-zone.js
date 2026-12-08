import "./chunks/tokens-oFJsUuMP.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-BWELZlCh.js";
import "./chunks/live-CgLyfc6z.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/styles-R5Ao6OjN.js";
import "./chunks/host-vars-DTKbhBPu.js";
import "./chunks/slots-DualW99_.js";
import "./chunks/i18n-C25ICsGB.js";
import "./chunks/hue-vLbNdAEl.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-zb0NIjWy.js";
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
import "./chunks/loading-B37QBUkv.js";
import "./bk-skeleton.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/match-LFjjftW5.js";
import "./chunks/options-Dv2Sld0U.js";
import "./chunks/sheet-BFSt2x3d.js";
import "./chunks/field-DkBkSgJI.js";
import "./chunks/form-control-BDxAaLxz.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/text-field-DoTO2eMl.js";
import "./chunks/scroll-CB6-StUs.js";
import "./chunks/virtual-BnA2BXgu.js";
import "./chunks/choice-field-CTAfw_RN.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/late-BHe9NkKA.js";
import "./chunks/shortcuts-D7-yA44n.js";
import "./chunks/clipboard-kC6D0p-w.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/undo-BqrhmdQf.js";
import "./bk-chip.js";
import "./bk-spinner.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/tags-B1CnFAX-.js";
import "./chunks/add-CUFUzxGc.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/search-Cm9mOqRy.js";
import { u as e } from "./chunks/lit-D8x-qXgH.js";
import { t } from "./chunks/define-CbD8c8_C.js";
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
