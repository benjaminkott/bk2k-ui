import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/parts-QQiPdDw7.js";
import { K as e, Y as o, _, ct as r, it as c, t } from "./chunks/base-DaKMC_vQ.js";
import { a } from "./chunks/common-YuB8hGS8.js";
import { a as d, i, l, s, u } from "./chunks/format-amiYA1mK.js";
// dist/components/bk-time-relative.js
var f = 1e3, p = 60 * f, m = 60 * p, h = /* @__PURE__ */ new Set(), g, n = 1e400, v = !1;
function y() {
	let e = 1e400;
	for (let o of h) e = Math.min(e, o.nextUpdate);
	g !== void 0 && e >= n || (clearTimeout(g), g = void 0, n = e, e === 1e400 || globalThis.document?.hidden || (g = setTimeout(b, Math.max(0, e - Date.now()))));
}
function b() {
	g = void 0, n = 1e400;
	let e = Date.now();
	for (let o of h) o.nextUpdate <= e && o.refresh();
	y();
}
function x() {
	if (document.hidden) clearTimeout(g), g = void 0, n = 1e400;
	else {
		for (let e of h) e.refresh();
		y();
	}
}
var S = class extends o {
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
		super.disconnectedCallback(), h.delete(this), this.nextUpdate = 1e400, h.size || (clearTimeout(g), g = void 0, n = 1e400);
	}
	refresh() {
		this.requestUpdate();
	}
	updated() {
		y();
	}
	interval(e) {
		let o = Math.abs(e);
		if (this.format === "datetime") return 1e400;
		if (this.format === "duration") return o < m ? f : o < 24 * m ? 15 * f : m;
		let { unit: _ } = l(e);
		return _ === "second" ? f : _ === "minute" ? 10 * f : _ === "hour" ? p : m;
	}
	render() {
		let e = u(this.datetime);
		if (!e) return this.nextUpdate = 1e400, c`<slot></slot>`;
		let o = this.i18n.locale, _ = Date.now(), r = e.getTime() - _;
		this.nextUpdate = _ + this.interval(r);
		let t = this.timeZone || void 0, a = i(e, {
			locale: o,
			dateStyle: "full",
			timeStyle: "long",
			timeZone: t
		}), l = this.format === "datetime" ? i(e, t ? {
			locale: o,
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit",
			timeZoneName: "short",
			timeZone: t
		} : { locale: o }) : this.format === "duration" ? d(r, { locale: o }) : s(e, {
			locale: o,
			numeric: this.numeric,
			now: _
		});
		return c`<time part="time" datetime=${e.toISOString()} title=${a}>${l}</time>`;
	}
};
e("bk-time-relative", S);
export { S as BkTimeRelative };
