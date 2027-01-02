import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-wdcVs4U-.js";
import { X as e, _, at as n, lt as r, q as c, t } from "./chunks/base-BHYrK8c5.js";
import { a } from "./chunks/common-DByvcmBg.js";
import { a as d, i, l, s, u } from "./chunks/format-Hr3ZRHoc.js";
// dist/components/bk-time-relative.js
var f = 1e3, p = 60 * f, m = 60 * p, h = /* @__PURE__ */ new Set(), g, o = 1e400, v = !1;
function y() {
	let e = 1e400;
	for (let _ of h) e = Math.min(e, _.nextUpdate);
	g !== void 0 && e >= o || (clearTimeout(g), g = void 0, o = e, e === 1e400 || globalThis.document?.hidden || (g = setTimeout(b, Math.max(0, e - Date.now()))));
}
function b() {
	g = void 0, o = 1e400;
	let e = Date.now();
	for (let _ of h) _.nextUpdate <= e && _.refresh();
	y();
}
function x() {
	if (document.hidden) clearTimeout(g), g = void 0, o = 1e400;
	else {
		for (let e of h) e.refresh();
		y();
	}
}
var S = class extends e {
	static properties = {
		datetime: { hasChanged: a },
		format: {
			reflect: !0,
			useDefault: !0
		},
		numeric: {},
		timeZone: { attribute: "time-zone" }
	};
	nextUpdate = 1e400;
	i18n = new t(this);
	constructor() {
		super(), this.format = "relative", this.numeric = "auto";
	}
	static styles = [_, r`
    :host { display: inline; }
    time { font-variant-numeric: tabular-nums; }
  `];
	connectedCallback() {
		super.connectedCallback(), h.add(this), this.refresh(), !v && globalThis.document && (v = !0, document.addEventListener("visibilitychange", x));
	}
	disconnectedCallback() {
		super.disconnectedCallback(), h.delete(this), this.nextUpdate = 1e400, h.size || (clearTimeout(g), g = void 0, o = 1e400);
	}
	refresh() {
		this.requestUpdate();
	}
	updated() {
		y();
	}
	interval(e) {
		let _ = Math.abs(e);
		if (this.format === "datetime") return 1e400;
		if (this.format === "duration") return _ < m ? f : _ < 24 * m ? 15 * f : m;
		let { unit: n } = l(e);
		return n === "second" ? f : n === "minute" ? 10 * f : n === "hour" ? p : m;
	}
	render() {
		let e = u(this.datetime);
		if (!e) return this.nextUpdate = 1e400, n`<slot></slot>`;
		let _ = this.i18n.locale, r = Date.now(), c = e.getTime() - r;
		this.nextUpdate = r + this.interval(c);
		let t = this.timeZone || void 0, a = i(e, {
			locale: _,
			dateStyle: "full",
			timeStyle: "long",
			timeZone: t
		}), l = this.format === "datetime" ? i(e, t ? {
			locale: _,
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short",
			timeZone: t
		} : { locale: _ }) : this.format === "duration" ? d(c, { locale: _ }) : s(e, {
			locale: _,
			numeric: this.numeric,
			now: r
		});
		return n`<time part="time" datetime=${e.toISOString()} title=${a}>${l}</time>`;
	}
};
c("bk-time-relative", S);
export { S as BkTimeRelative };
