import "./chunks/tokens-yUStV4Ic.js";
import { a, t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-C1_30Ewy.js";
import { t as s } from "./chunks/i18n-PfFKELlG.js";
import { t as e } from "./chunks/intl-B_XMJ9rF.js";
import { t as o } from "./chunks/styles-BFPFCrrC.js";
import { i, l } from "./chunks/format-BNlDjox6.js";
// dist/components/bk-time.js
var c = class extends t {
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
		let { datetime: a } = this, t = l(a);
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
			let o = this.timeZone || void 0, l = s === "long" || s === "full";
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
					timeZoneName: this.zoned && !l ? "short" : void 0
				})
			};
		} catch {}
	}
	render() {
		let t = this.formatted();
		return t ? a`<time part="time" dir="auto" datetime=${t.iso} title=${t.title}>${t.text}</time>` : a`<slot></slot>`;
	}
};
r("bk-time", c);
export { c as BkTime };
