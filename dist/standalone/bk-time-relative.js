import "./chunks/tokens-B-dk20vn.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a, u } from "./chunks/lit-CE6ENMV5.js";
import { i, t } from "./chunks/define-DGRS8iyw.js";
import { t as n } from "./chunks/same-data-Cn9XjJGn.js";
import { t as e } from "./chunks/i18n-B_REup1t.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { a as r, i as c, l, s, u as d } from "./chunks/format-CSYS1wNE.js";
// dist/components/bk-time-relative.js
var f = 1e3, p = 60 * f, m = 60 * p, h = /* @__PURE__ */ new Set(), g, _ = 1e400, v = !1;
function y() {
	let a = 1e400;
	for (let u of h) a = Math.min(a, u.nextUpdate);
	g !== void 0 && a >= _ || (clearTimeout(g), g = void 0, _ = a, a === 1e400 || globalThis.document?.hidden || (g = setTimeout(b, Math.max(0, a - Date.now()))));
}
function b() {
	g = void 0, _ = 1e400;
	let a = Date.now();
	for (let u of h) u.nextUpdate <= a && u.refresh();
	y();
}
function x() {
	if (document.hidden) clearTimeout(g), g = void 0, _ = 1e400;
	else {
		for (let a of h) a.refresh();
		y();
	}
}
var S = class extends i {
	static properties = {
		datetime: { hasChanged: n },
		format: {
			reflect: !0,
			useDefault: !0
		},
		numeric: {},
		timeZone: { attribute: "time-zone" }
	};
	nextUpdate = 1e400;
	i18n = new e(this);
	constructor() {
		super(), this.format = "relative", this.numeric = "auto";
	}
	static styles = [o, u`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	connectedCallback() {
		super.connectedCallback(), h.add(this), this.refresh(), !v && globalThis.document && (v = !0, document.addEventListener("visibilitychange", x));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), h.delete(this), this.nextUpdate = 1e400, h.size || (clearTimeout(g), g = void 0, _ = 1e400);
	}
	refresh() {
		this.requestUpdate();
	}
	updated() {
		y();
	}
	interval(a) {
		let u = Math.abs(a);
		if (this.format === "datetime") return 1e400;
		if (this.format === "duration") return u < m ? f : u < 24 * m ? 15 * f : m;
		let { unit: i } = l(a);
		return i === "second" ? f : i === "minute" ? 10 * f : i === "hour" ? p : m;
	}
	render() {
		let u = d(this.datetime);
		if (!u) return this.nextUpdate = 1e400, a`<slot></slot>`;
		let i = this.i18n.locale, t = Date.now(), n = u.getTime() - t;
		this.nextUpdate = t + this.interval(n);
		let e = this.timeZone || void 0, o = c(u, {
			locale: i,
			dateStyle: "full",
			timeStyle: "long",
			timeZone: e
		}), l = this.format === "datetime" ? c(u, e ? {
			locale: i,
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short",
			timeZone: e
		} : { locale: i }) : this.format === "duration" ? r(n, { locale: i }) : s(u, {
			locale: i,
			numeric: this.numeric,
			now: t
		});
		return a`<time part="time" datetime=${u.toISOString()} title=${o}>${l}</time>`;
	}
};
t("bk-time-relative", S);
export { S as BkTimeRelative };
