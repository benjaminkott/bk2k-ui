import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-DByvcmBg.js";
import "./chunks/parts-wdcVs4U-.js";
import { B as e, X as s, _ as n, at as r, lt as i, nt as c, q as l, t } from "./chunks/base-BHYrK8c5.js";
import { a } from "./chunks/delta-zr86LN9c.js";
import { o } from "./chunks/format-Hr3ZRHoc.js";
// dist/components/bk-number.js
var u = (e) => e === null || !e.trim() ? void 0 : Number(e), d = class extends s {
	static properties = {
		value: { converter: u },
		percent: {
			type: Boolean,
			reflect: !0
		},
		currency: {},
		unit: {},
		digits: { converter: u },
		notation: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new t(this);
	constructor() {
		super(), this.percent = !1, this.notation = "standard";
	}
	static styles = [
		n,
		e,
		i`
    :host { display: inline; }
    data { font-variant-numeric: tabular-nums; }
  `
	];
	formatted() {
		let { value: e, digits: s } = this;
		if (e == null || !Number.isFinite(e)) return;
		let n = this.i18n.locale, r = this.currency ? {
			style: "currency",
			currency: this.currency
		} : this.unit ? {
			style: "unit",
			unit: this.unit
		} : this.percent ? { style: "percent" } : {}, i = s == null ? {} : {
			minimumFractionDigits: s,
			maximumFractionDigits: s
		};
		try {
			return {
				exact: o(e, {
					locale: n,
					...r,
					...i
				}),
				short: !this.percent && a(e, this.notation === "compact") ? o(e, {
					locale: n,
					...r,
					notation: "compact",
					maximumFractionDigits: 1,
					...i
				}) : void 0
			};
		} catch {}
	}
	render() {
		let e = this.formatted();
		return e ? r`<data part="number" dir="auto" value=${String(this.value)} title=${e.short ? e.exact : c}>${e.short ? r`<span aria-hidden="true">${e.short}</span><span class="sr-only">${e.exact}</span>` : e.exact}</data>` : r`<slot></slot>`;
	}
};
l("bk-number", d);
export { d as BkNumber };
