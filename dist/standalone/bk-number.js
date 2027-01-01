import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-CB91Ehn2.js";
import "./chunks/parts-Ck7O1K0a.js";
import { K as e, Y as c, _ as n, ct as r, it as i, t, tt as l, z as s } from "./chunks/base-BmP-RTiA.js";
import { a } from "./chunks/delta-Bvc381Zl.js";
import { o } from "./chunks/format-Bv4ecaql.js";
// dist/components/bk-number.js
var u = (e) => e === null || !e.trim() ? void 0 : Number(e), d = class extends c {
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
		s,
		r`
    :host { display: inline; }
    data { font-variant-numeric: tabular-nums; }
  `
	];
	formatted() {
		let { value: e, digits: c } = this;
		if (e == null || !Number.isFinite(e)) return;
		let n = this.i18n.locale, r = this.currency ? {
			style: "currency",
			currency: this.currency
		} : this.unit ? {
			style: "unit",
			unit: this.unit
		} : this.percent ? { style: "percent" } : {}, i = c == null ? {} : {
			minimumFractionDigits: c,
			maximumFractionDigits: c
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
		return e ? i`<data part="number" dir="auto" value=${String(this.value)} title=${e.short ? e.exact : l}>${e.short ? i`<span aria-hidden="true">${e.short}</span><span class="sr-only">${e.exact}</span>` : e.exact}</data>` : i`<slot></slot>`;
	}
};
e("bk-number", d);
export { d as BkNumber };
