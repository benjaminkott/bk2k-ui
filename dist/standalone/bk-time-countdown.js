import "./chunks/tokens-B_UORkn_.js";
import "./chunks/intl-B_XMJ9rF.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { t as r } from "./chunks/announcer-6tMlCOq1.js";
import { t as i } from "./chunks/define-DqLHte68.js";
import { t as a } from "./chunks/events-CslF_ewR.js";
import { c as o, l as s, t as c } from "./chunks/i18n-DfLHF1bm.js";
import { C as l, t as u } from "./chunks/styles-QZza-cKi.js";
import { a as d, l as f } from "./chunks/format-C0dVUgMG.js";
// dist/i18n/parts/load/components/bk-time-countdown.js
s("en", "components/bk-time-countdown", {
	timerEnded: "Time has ended",
	timerLeft: "{time} left"
}), o("components/bk-time-countdown", { de: () => import("./chunks/bk-time-countdown-0y-ZY2WQ.js") });
// dist/components/bk-time-countdown.js
var p = [60, 10], m = 60, h = class extends t {
	static properties = {
		to: {},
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
	i18n = new c(this);
	timer = 0;
	ended = !1;
	said = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.format = "clock", this.silent = !1, this.urgent = !1;
	}
	static styles = [
		u,
		l,
		n`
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
		let e = f(this.to);
		if (e) return Math.max(0, e.getTime() - Date.now());
		let t = f(this.from);
		return t ? Math.max(0, Date.now() - t.getTime()) : 0;
	}
	tick() {
		clearTimeout(this.timer), this.requestUpdate();
		let e = f(this.to);
		if (e && !document.hidden) {
			let e = Math.ceil(this.ms / 1e3), t = e > 0 && e <= m;
			if (t !== this.urgent && (this.urgent = t), e === 0) this.ended || (this.ended = !0, this.silent || r(this.i18n.t("timerEnded")), a(this, "end"));
			else for (let t of p) e > t || this.said.has(t) || (this.said.add(t), e >= t - 2 && !this.silent && r(this.i18n.t("timerLeft", { time: d(e * 1e3, { locale: this.i18n.locale }) })));
		} else !e && this.urgent && (this.urgent = !1);
		if (document.hidden || e && this.ended) return;
		let t = this.ms, n = e ? t % 1e3 || 1e3 : 1e3 - t % 1e3;
		this.timer = window.setTimeout(() => this.tick(), n + 5);
	}
	clock(e) {
		let t = new Intl.NumberFormat(this.i18n.locale, {
			minimumIntegerDigits: 2,
			useGrouping: !1
		}), n = Math.floor(e / 3600), r = Math.floor(e % 3600 / 60), i = e % 60;
		return n ? `${new Intl.NumberFormat(this.i18n.locale, { useGrouping: !1 }).format(n)}:${t.format(r)}:${t.format(i)}` : `${t.format(r)}:${t.format(i)}`;
	}
	render() {
		let t = f(this.to) ? Math.ceil(this.ms / 1e3) : Math.floor(this.ms / 1e3), n = `PT${Math.floor(t / 3600) ? `${Math.floor(t / 3600)}H` : ""}${Math.floor(t % 3600 / 60) ? `${Math.floor(t % 3600 / 60)}M` : ""}${t % 60 || !t ? `${t % 60}S` : ""}`, r = d(t * 1e3, { locale: this.i18n.locale });
		return this.format === "text" ? e`<time part="time" datetime=${n}>${r}</time>` : e`<time part="time" datetime=${n}><span aria-hidden="true">${this.clock(t)}</span><span class="sr-only">${r}</span></time>`;
	}
};
i("bk-time-countdown", h);
export { h as BkTimeCountdown };
