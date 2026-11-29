import { o as e, p as t, t as n, u as r } from "./chunks/define-DLAUWXzs.js";
import { t as i } from "./chunks/i18n-BacjvcFA.js";
import { t as a } from "./chunks/styles-BOJehZUz.js";
import { a as o, i as s, o as c, r as l, s as u } from "./chunks/format-BLv7wxWS.js";
// dist/components/bk-time-relative.js
var d = 1e3, f = 60 * d, p = 60 * f, m = /* @__PURE__ */ new Set(), h, g = Infinity, _ = !1;
function v() {
	let e = Infinity;
	for (let t of m) e = Math.min(e, t.nextUpdate);
	h !== void 0 && e >= g || (clearTimeout(h), h = void 0, g = e, e === Infinity || globalThis.document?.hidden || (h = setTimeout(y, Math.max(0, e - Date.now()))));
}
function y() {
	h = void 0, g = Infinity;
	let e = Date.now();
	for (let t of m) t.nextUpdate <= e && t.refresh();
	v();
}
function b() {
	if (document.hidden) clearTimeout(h), h = void 0, g = Infinity;
	else {
		for (let e of m) e.refresh();
		v();
	}
}
var x = class extends e {
	static properties = {
		datetime: {},
		format: { reflect: !0 },
		numeric: {},
		timeZone: { attribute: "time-zone" }
	};
	nextUpdate = Infinity;
	i18n = new i(this);
	constructor() {
		super(), this.format = "relative", this.numeric = "auto";
	}
	static styles = [a, t`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	connectedCallback() {
		super.connectedCallback(), m.add(this), !_ && globalThis.document && (_ = !0, document.addEventListener("visibilitychange", b));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), m.delete(this), this.nextUpdate = Infinity, m.size || (clearTimeout(h), h = void 0, g = Infinity);
	}
	refresh() {
		this.requestUpdate();
	}
	updated() {
		v();
	}
	interval(e) {
		let t = Math.abs(e);
		if (this.format === "datetime") return Infinity;
		if (this.format === "duration") return t < p ? d : t < 24 * p ? 15 * d : p;
		let { unit: n } = c(e);
		return n === "second" ? d : n === "minute" ? 10 * d : n === "hour" ? f : p;
	}
	render() {
		let e = u(this.datetime);
		if (!e) return this.nextUpdate = Infinity, r`<slot></slot>`;
		let t = this.i18n.locale, n = Date.now(), i = e.getTime() - n;
		this.nextUpdate = n + this.interval(i);
		let a = this.timeZone || void 0, c = l(e, a ? {
			locale: t,
			dateStyle: "full",
			timeStyle: "long",
			timeZone: a
		} : {
			locale: t,
			dateStyle: "full",
			timeStyle: "short"
		}), d = this.format === "datetime" ? l(e, a ? {
			locale: t,
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short",
			timeZone: a
		} : { locale: t }) : this.format === "duration" ? s(i, { locale: t }) : o(e, {
			locale: t,
			numeric: this.numeric,
			now: n
		});
		return r`<time part="time" datetime=${e.toISOString()} title=${c}>${d}</time>`;
	}
};
n("bk-time-relative", x);
export { x as BkTimeRelative };
