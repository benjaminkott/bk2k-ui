import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as r } from "./chunks/define-Bsyxro1s.js";
import { t as c } from "./chunks/i18n-CkStqZHT.js";
import { t as e } from "./chunks/styles-BzahBZEO.js";
import { a as o, i, l, s, u as n } from "./chunks/format-CSYS1wNE.js";
// dist/components/bk-time-relative.js
var d = 1e3, f = 60 * d, p = 60 * f, m = /* @__PURE__ */ new Set(), h, g = 1e400, _ = !1;
function v() {
	let a = 1e400;
	for (let t of m) a = Math.min(a, t.nextUpdate);
	h !== void 0 && a >= g || (clearTimeout(h), h = void 0, g = a, a === 1e400 || globalThis.document?.hidden || (h = setTimeout(y, Math.max(0, a - Date.now()))));
}
function y() {
	h = void 0, g = 1e400;
	let a = Date.now();
	for (let t of m) t.nextUpdate <= a && t.refresh();
	v();
}
function b() {
	if (document.hidden) clearTimeout(h), h = void 0, g = 1e400;
	else {
		for (let a of m) a.refresh();
		v();
	}
}
var x = class extends t {
	static properties = {
		datetime: {},
		format: {
			reflect: !0,
			useDefault: !0
		},
		numeric: {},
		timeZone: { attribute: "time-zone" }
	};
	nextUpdate = 1e400;
	i18n = new c(this);
	constructor() {
		super(), this.format = "relative", this.numeric = "auto";
	}
	static styles = [e, u`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	connectedCallback() {
		super.connectedCallback(), m.add(this), this.refresh(), !_ && globalThis.document && (_ = !0, document.addEventListener("visibilitychange", b));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), m.delete(this), this.nextUpdate = 1e400, m.size || (clearTimeout(h), h = void 0, g = 1e400);
	}
	refresh() {
		this.requestUpdate();
	}
	updated() {
		v();
	}
	interval(a) {
		let t = Math.abs(a);
		if (this.format === "datetime") return 1e400;
		if (this.format === "duration") return t < p ? d : t < 24 * p ? 15 * d : p;
		let { unit: u } = l(a);
		return u === "second" ? d : u === "minute" ? 10 * d : u === "hour" ? f : p;
	}
	render() {
		let t = n(this.datetime);
		if (!t) return this.nextUpdate = 1e400, a`<slot></slot>`;
		let u = this.i18n.locale, r = Date.now(), c = t.getTime() - r;
		this.nextUpdate = r + this.interval(c);
		let e = this.timeZone || void 0, l = i(t, {
			locale: u,
			dateStyle: "full",
			timeStyle: "long",
			timeZone: e
		}), d = this.format === "datetime" ? i(t, e ? {
			locale: u,
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short",
			timeZone: e
		} : { locale: u }) : this.format === "duration" ? o(c, { locale: u }) : s(t, {
			locale: u,
			numeric: this.numeric,
			now: r
		});
		return a`<time part="time" datetime=${t.toISOString()} title=${l}>${d}</time>`;
	}
};
r("bk-time-relative", x);
export { x as BkTimeRelative };
