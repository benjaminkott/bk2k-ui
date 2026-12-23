import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/define-C0eNrWwq.js";
import { t as a } from "./chunks/i18n-Bmm0-lrE.js";
import { a as o } from "./chunks/delta-DahK3Uq9.js";
import { C as s, t as c } from "./chunks/styles-QZza-cKi.js";
import { o as l } from "./chunks/format-C0dVUgMG.js";
// dist/components/bk-number.js
var u = (e) => e === null || !e.trim() ? void 0 : Number(e), d = class extends n {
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
	i18n = new a(this);
	constructor() {
		super(), this.percent = !1, this.notation = "standard";
	}
	static styles = [
		c,
		s,
		r`
    :host { display: inline; }
    data { font-variant-numeric: tabular-nums; }
  `
	];
	formatted() {
		let { value: e, digits: t } = this;
		if (e == null || !Number.isFinite(e)) return;
		let n = this.i18n.locale, r = this.currency ? {
			style: "currency",
			currency: this.currency
		} : this.unit ? {
			style: "unit",
			unit: this.unit
		} : this.percent ? { style: "percent" } : {}, i = t == null ? {} : {
			minimumFractionDigits: t,
			maximumFractionDigits: t
		};
		try {
			return {
				exact: l(e, {
					locale: n,
					...r,
					...i
				}),
				short: !this.percent && o(e, this.notation === "compact") ? l(e, {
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
		let n = this.formatted();
		return n ? e`<data part="number" dir="auto" value=${String(this.value)} title=${n.short ? n.exact : t}>${n.short ? e`<span aria-hidden="true">${n.short}</span><span class="sr-only">${n.exact}</span>` : n.exact}</data>` : e`<slot></slot>`;
	}
};
i("bk-number", d);
export { d as BkNumber };
