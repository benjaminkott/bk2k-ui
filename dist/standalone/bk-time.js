import "./chunks/look-DOEVNJBy.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/common-DByvcmBg.js";
import { X as e, _ as a, at as n, lt as r, q as s, t } from "./chunks/base-BHYrK8c5.js";
import { y as o } from "./chunks/parts-wdcVs4U-.js";
import { i, u as c } from "./chunks/format-Hr3ZRHoc.js";
// dist/components/bk-time.js
var l = class extends e {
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
	i18n = new t(this);
	constructor() {
		super(), this.zoned = !1;
	}
	static styles = [a, r`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	formatted() {
		let { datetime: e } = this, a = c(e);
		if (!a) return;
		let n = this.i18n.locale, r = this.dateStyle || void 0, s = this.timeStyle || void 0;
		try {
			if (typeof e == "string" && o.test(e)) return {
				iso: e,
				title: i(a, {
					locale: n,
					dateStyle: "full",
					timeZone: "UTC"
				}),
				text: i(a, {
					locale: n,
					dateStyle: r ?? "medium",
					timeZone: "UTC"
				})
			};
			let t = this.timeZone || void 0, c = s === "long" || s === "full";
			return {
				iso: a.toISOString(),
				title: i(a, {
					locale: n,
					dateStyle: "full",
					timeStyle: "long",
					timeZone: t
				}),
				text: i(a, {
					locale: n,
					timeZone: t,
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
		let e = this.formatted();
		return e ? n`<time part="time" dir="auto" datetime=${e.iso} title=${e.title}>${e.text}</time>` : n`<slot></slot>`;
	}
};
s("bk-time", l);
export { l as BkTime };
