import "./chunks/tokens-Chigt90c.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-BakTEp2d.js";
import { t as e } from "./chunks/i18n-D3y5_9G0.js";
import { a as l } from "./chunks/delta-Bv5xCJ9e.js";
import { C as s, t as c } from "./chunks/styles-X0gPQvC3.js";
import { o } from "./chunks/format-BNlDjox6.js";
// dist/components/bk-number.js
var r = (a) => a === null || !a.trim() ? void 0 : Number(a), d = class extends t {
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
		let t = this.i18n.locale, u = this.currency ? {
			style: "currency",
			currency: this.currency
		} : this.unit ? {
			style: "unit",
			unit: this.unit
		} : this.percent ? { style: "percent" } : {}, i = n == null ? {} : {
			minimumFractionDigits: n,
			maximumFractionDigits: n
		};
		try {
			return {
				exact: o(a, {
					locale: t,
					...u,
					...i
				}),
				short: !this.percent && l(a, this.notation === "compact") ? o(a, {
					locale: t,
					...u,
					notation: "compact",
					maximumFractionDigits: 1,
					...i
				}) : void 0
			};
		} catch {}
	}
	render() {
		let t = this.formatted();
		return t ? a`<data part="number" dir="auto" value=${String(this.value)} title=${t.short ? t.exact : n}>${t.short ? a`<span aria-hidden="true">${t.short}</span><span class="sr-only">${t.exact}</span>` : t.exact}</data>` : a`<slot></slot>`;
	}
};
i("bk-number", d);
export { d as BkNumber };
