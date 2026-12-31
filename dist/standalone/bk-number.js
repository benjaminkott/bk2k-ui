import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a, n, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DhPnT8na.js";
import { t as e } from "./chunks/i18n-CZhU98gG.js";
import { a as l } from "./chunks/delta-Bv5xCJ9e.js";
import { C as s, t as c } from "./chunks/styles-BzahBZEO.js";
import { o } from "./chunks/format-CSYS1wNE.js";
// dist/components/bk-number.js
var r = (a) => a === null || !a.trim() ? void 0 : Number(a), d = class extends i {
	static properties = {
		value: { converter: r },
		percent: {
			type: Boolean,
			reflect: !0
		},
		currency: {},
		unit: {},
		digits: { converter: r },
		notation: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new e(this);
	constructor() {
		super(), this.percent = !1, this.notation = "standard";
	}
	static styles = [
		c,
		s,
		u`
    :host { display: inline; }
    data { font-variant-numeric: tabular-nums; }
  `
	];
	formatted() {
		let { value: a, digits: n } = this;
		if (a == null || !Number.isFinite(a)) return;
		let u = this.i18n.locale, i = this.currency ? {
			style: "currency",
			currency: this.currency
		} : this.unit ? {
			style: "unit",
			unit: this.unit
		} : this.percent ? { style: "percent" } : {}, t = n == null ? {} : {
			minimumFractionDigits: n,
			maximumFractionDigits: n
		};
		try {
			return {
				exact: o(a, {
					locale: u,
					...i,
					...t
				}),
				short: !this.percent && l(a, this.notation === "compact") ? o(a, {
					locale: u,
					...i,
					notation: "compact",
					maximumFractionDigits: 1,
					...t
				}) : void 0
			};
		} catch {}
	}
	render() {
		let u = this.formatted();
		return u ? a`<data part="number" dir="auto" value=${String(this.value)} title=${u.short ? u.exact : n}>${u.short ? a`<span aria-hidden="true">${u.short}</span><span class="sr-only">${u.exact}</span>` : u.exact}</data>` : a`<slot></slot>`;
	}
};
t("bk-number", d);
export { d as BkNumber };
