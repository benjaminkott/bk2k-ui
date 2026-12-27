import "./chunks/tokens-DZe6--6p.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-YpwY4h7N.js";
import { t as s } from "./chunks/i18n-dqofV8uG.js";
import { t as e } from "./chunks/intl-B_XMJ9rF.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { i, u as c } from "./chunks/format-CSYS1wNE.js";
// dist/components/bk-time.js
var l = class extends t {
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
	i18n = new s(this);
	constructor() {
		super(), this.zoned = !1;
	}
	static styles = [o, n`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	formatted() {
		let { datetime: a } = this, t = c(a);
		if (!t) return;
		let n = this.i18n.locale, r = this.dateStyle || void 0, s = this.timeStyle || void 0;
		try {
			if (typeof a == "string" && e.test(a)) return {
				iso: a,
				title: i(t, {
					locale: n,
					dateStyle: "full",
					timeZone: "UTC"
				}),
				text: i(t, {
					locale: n,
					dateStyle: r ?? "medium",
					timeZone: "UTC"
				})
			};
			let o = this.timeZone || void 0, c = s === "long" || s === "full";
			return {
				iso: t.toISOString(),
				title: i(t, {
					locale: n,
					dateStyle: "full",
					timeStyle: "long",
					timeZone: o
				}),
				text: i(t, {
					locale: n,
					timeZone: o,
					...r || s ? {
						dateStyle: r,
						timeStyle: s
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
		let t = this.formatted();
		return t ? a`<time part="time" dir="auto" datetime=${t.iso} title=${t.title}>${t.text}</time>` : a`<slot></slot>`;
	}
};
r("bk-time", l);
export { l as BkTime };
