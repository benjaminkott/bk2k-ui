import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/i18n-1ETkcsDi.js";
import { t as a } from "./chunks/styles-DGcyDZbc.js";
import { a as o, i as s, n as c, o as l, r as u } from "./chunks/format-DGsATlMN.js";
// dist/components/bk-relative-time.js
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
		numeric: {}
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
		let { unit: n } = o(e);
		return n === "second" ? d : n === "minute" ? 10 * d : n === "hour" ? f : p;
	}
	render() {
		let e = l(this.datetime);
		if (!e) return this.nextUpdate = Infinity, n`<slot></slot>`;
		let t = this.i18n.locale, r = Date.now(), i = e.getTime() - r;
		this.nextUpdate = r + this.interval(i);
		let a = c(e, {
			locale: t,
			dateStyle: "full",
			timeStyle: "short"
		}), o = this.format === "datetime" ? c(e, { locale: t }) : this.format === "duration" ? u(i, { locale: t }) : s(e, {
			locale: t,
			numeric: this.numeric,
			now: r
		});
		return n`<time part="time" datetime=${e.toISOString()} title=${a}>${o}</time>`;
	}
};
r("bk-relative-time", x);
export { x as BkRelativeTime };
