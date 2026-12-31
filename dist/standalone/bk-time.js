import "./chunks/tokens-B-dk20vn.js";
import { a, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as n } from "./chunks/i18n-B_REup1t.js";
import { t as e } from "./chunks/intl-B_XMJ9rF.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { i as s, u as c } from "./chunks/format-CSYS1wNE.js";
// dist/components/bk-time.js
var l = class extends i {
	static properties = {
		datetime: {},
		dateStyle: { attribute: "date-style" },
		timeStyle: { attribute: "time-style" },
		timeZone: { attribute: "time-zone" },
		zoned: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new n(this);
	constructor() {
		super(), this.zoned = !1;
	}
	static styles = [o, r`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	formatted() {
		let { datetime: a } = this, r = c(a);
		if (!r) return;
		let i = this.i18n.locale, t = this.dateStyle || void 0, n = this.timeStyle || void 0;
		try {
			if (typeof a == "string" && e.test(a)) return {
				iso: a,
				title: s(r, {
					locale: i,
					dateStyle: "full",
					timeZone: "UTC"
				}),
				text: s(r, {
					locale: i,
					dateStyle: t ?? "medium",
					timeZone: "UTC"
				})
			};
			let o = this.timeZone || void 0, c = n === "long" || n === "full";
			return {
				iso: r.toISOString(),
				title: s(r, {
					locale: i,
					dateStyle: "full",
					timeStyle: "long",
					timeZone: o
				}),
				text: s(r, {
					locale: i,
					timeZone: o,
					...t || n ? {
						dateStyle: t,
						timeStyle: n
					} : {
						dateStyle: "medium",
						timeStyle: "short"
					},
					timeZoneName: this.zoned && !c ? "short" : void 0
				})
			};
		} catch {}
	}
	render() {
		let r = this.formatted();
		return r ? a`<time part="time" dir="auto" datetime=${r.iso} title=${r.title}>${r.text}</time>` : a`<slot></slot>`;
	}
};
t("bk-time", l);
export { l as BkTime };
