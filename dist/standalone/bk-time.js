import "./chunks/tokens-CMJc0nX-.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/define-CYsaBO-m.js";
import { t as i } from "./chunks/i18n-BrtEqEf8.js";
import { t as a } from "./chunks/intl-B_XMJ9rF.js";
import { t as o } from "./chunks/styles-QZza-cKi.js";
import { i as s, l as c } from "./chunks/format-C0dVUgMG.js";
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
	i18n = new i(this);
	constructor() {
		super(), this.zoned = !1;
	}
	static styles = [o, n`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	formatted() {
		let { datetime: e } = this, t = c(e);
		if (!t) return;
		let n = this.i18n.locale, r = this.dateStyle || void 0, i = this.timeStyle || void 0;
		try {
			if (typeof e == "string" && a.test(e)) return {
				iso: e,
				title: s(t, {
					locale: n,
					dateStyle: "full",
					timeZone: "UTC"
				}),
				text: s(t, {
					locale: n,
					dateStyle: r ?? "medium",
					timeZone: "UTC"
				})
			};
			let o = this.timeZone || void 0, c = i === "long" || i === "full";
			return {
				iso: t.toISOString(),
				title: s(t, {
					locale: n,
					dateStyle: "full",
					timeStyle: "long",
					timeZone: o
				}),
				text: s(t, {
					locale: n,
					timeZone: o,
					...r || i ? {
						dateStyle: r,
						timeStyle: i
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
		return t ? e`<time part="time" dir="auto" datetime=${t.iso} title=${t.title}>${t.text}</time>` : e`<slot></slot>`;
	}
};
r("bk-time", l);
export { l as BkTime };
