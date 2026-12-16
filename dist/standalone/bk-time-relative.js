import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/define-CYsaBO-m.js";
import { t as i } from "./chunks/i18n-BrtEqEf8.js";
import { t as a } from "./chunks/styles-QZza-cKi.js";
import { a as o, c as s, i as c, l, s as u } from "./chunks/format-C0dVUgMG.js";
// dist/components/bk-time-relative.js
var d = 1e3, f = 60 * d, p = 60 * f, m = /* @__PURE__ */ new Set(), h, g = 1e400, _ = !1;
function v() {
	let e = 1e400;
	for (let t of m) e = Math.min(e, t.nextUpdate);
	h !== void 0 && e >= g || (clearTimeout(h), h = void 0, g = e, e === 1e400 || globalThis.document?.hidden || (h = setTimeout(y, Math.max(0, e - Date.now()))));
}
function y() {
	h = void 0, g = 1e400;
	let e = Date.now();
	for (let t of m) t.nextUpdate <= e && t.refresh();
	v();
}
function b() {
	if (document.hidden) clearTimeout(h), h = void 0, g = 1e400;
	else {
		for (let e of m) e.refresh();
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
	i18n = new i(this);
	constructor() {
		super(), this.format = "relative", this.numeric = "auto";
	}
	static styles = [a, n`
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
	interval(e) {
		let t = Math.abs(e);
		if (this.format === "datetime") return 1e400;
		if (this.format === "duration") return t < p ? d : t < 24 * p ? 15 * d : p;
		let { unit: n } = s(e);
		return n === "second" ? d : n === "minute" ? 10 * d : n === "hour" ? f : p;
	}
	render() {
		let t = l(this.datetime);
		if (!t) return this.nextUpdate = 1e400, e`<slot></slot>`;
		let n = this.i18n.locale, r = Date.now(), i = t.getTime() - r;
		this.nextUpdate = r + this.interval(i);
		let a = this.timeZone || void 0, s = c(t, {
			locale: n,
			dateStyle: "full",
			timeStyle: "long",
			timeZone: a
		}), d = this.format === "datetime" ? c(t, a ? {
			locale: n,
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short",
			timeZone: a
		} : { locale: n }) : this.format === "duration" ? o(i, { locale: n }) : u(t, {
			locale: n,
			numeric: this.numeric,
			now: r
		});
		return e`<time part="time" datetime=${t.toISOString()} title=${s}>${d}</time>`;
	}
};
r("bk-time-relative", x);
export { x as BkTimeRelative };
