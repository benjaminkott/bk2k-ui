import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Dij-JSZL.js";
import { K as e, Y as o, _ as n, c, ct as i, it as f, t, z as s } from "./chunks/base-s3v2ML2a.js";
import { a } from "./chunks/common-_JV9Pund.js";
import { g as l, r } from "./chunks/state-C5jUTwtS.js";
import { a as d, u } from "./chunks/format-CkjYRFng.js";
// dist/i18n/parts/en/components/bk-time-countdown.js
c("en", "components/bk-time-countdown", {
	timerEnded: "Time has ended",
	timerLeft: "{time} left"
});
// dist/components/bk-time-countdown.js
var p = [60, 10], m = 60, h = class extends o {
	static properties = {
		to: { hasChanged: a },
		from: {},
		format: {
			reflect: !0,
			useDefault: !0
		},
		silent: {
			type: Boolean,
			reflect: !0
		},
		urgent: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new t(this);
	timer = 0;
	ended = !1;
	said = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.format = "clock", this.silent = !1, this.urgent = !1;
	}
	static styles = [
		n,
		s,
		i`
    :host { display: inline; color: var(--bk-time-countdown-fg, inherit); font-size: var(--bk-time-countdown-font-size, inherit); font-variant-numeric: tabular-nums; }
    :host([urgent]) { color: var(--bk-time-countdown-urgent-fg, var(--bk-warning-text)); }
    @media (forced-colors: active) { :host([urgent]) { color: CanvasText; } }
  `
	];
	connectedCallback() {
		super.connectedCallback(), document.addEventListener("visibilitychange", this.onVisibility), this.tick();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("visibilitychange", this.onVisibility), clearTimeout(this.timer);
	}
	willUpdate(e) {
		(e.has("to") || e.has("from")) && (this.ended = !1, this.said.clear());
	}
	updated(e) {
		(e.has("to") || e.has("from")) && this.tick();
	}
	onVisibility = () => {
		clearTimeout(this.timer), document.hidden || this.tick();
	};
	get ms() {
		let e = u(this.to);
		if (e) return Math.max(0, e.getTime() - Date.now());
		let o = u(this.from);
		return o ? Math.max(0, Date.now() - o.getTime()) : 0;
	}
	tick() {
		clearTimeout(this.timer), this.requestUpdate();
		let e = u(this.to);
		if (e && !document.hidden) {
			let e = Math.ceil(this.ms / 1e3), o = e > 0 && e <= m;
			if (o !== this.urgent && (this.urgent = o), e === 0) this.ended || (this.ended = !0, this.silent || r(this.i18n.t("timerEnded")), l(this, "end"));
			else for (let o of p) e > o || this.said.has(o) || (this.said.add(o), e >= o - 2 && !this.silent && r(this.i18n.t("timerLeft", { time: d(e * 1e3, { locale: this.i18n.locale }) })));
		} else !e && this.urgent && (this.urgent = !1);
		if (document.hidden || e && this.ended) return;
		let o = this.ms, n = e ? o % 1e3 || 1e3 : 1e3 - o % 1e3;
		this.timer = window.setTimeout(() => this.tick(), n + 5);
	}
	clock(e) {
		let o = new Intl.NumberFormat(this.i18n.locale, {
			minimumIntegerDigits: 2,
			useGrouping: !1
		}), n = Math.floor(e / 3600), c = Math.floor(e % 3600 / 60), i = e % 60;
		return n ? `${new Intl.NumberFormat(this.i18n.locale, { useGrouping: !1 }).format(n)}:${o.format(c)}:${o.format(i)}` : `${o.format(c)}:${o.format(i)}`;
	}
	render() {
		let e = u(this.to) ? Math.ceil(this.ms / 1e3) : Math.floor(this.ms / 1e3), o = `PT${Math.floor(e / 3600) ? `${Math.floor(e / 3600)}H` : ""}${Math.floor(e % 3600 / 60) ? `${Math.floor(e % 3600 / 60)}M` : ""}${e % 60 || !e ? `${e % 60}S` : ""}`, n = d(e * 1e3, { locale: this.i18n.locale });
		return this.format === "text" ? f`<time part="time" datetime=${o}>${n}</time>` : f`<time part="time" datetime=${o}><span aria-hidden="true">${this.clock(e)}</span><span class="sr-only">${n}</span></time>`;
	}
};
e("bk-time-countdown", h);
export { h as BkTimeCountdown };
