import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { t as i } from "./chunks/announcer-haFcvqbe.js";
import { t as a } from "./chunks/events-DQ4e9cPN.js";
import { t as o } from "./chunks/i18n-CzvfUhTl.js";
import { t as s, y as c } from "./chunks/styles-DK6FAWjz.js";
import { i as l, s as u } from "./chunks/format-BLv7wxWS.js";
// dist/components/bk-time-countdown.js
var d = [60, 10], f = 60, p = class extends e {
	static properties = {
		to: {},
		from: {},
		format: { reflect: !0 },
		silent: {
			type: Boolean,
			reflect: !0
		},
		urgent: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new o(this);
	timer = 0;
	ended = !1;
	said = /* @__PURE__ */ new Set();
	constructor() {
		super(), this.format = "clock", this.silent = !1, this.urgent = !1;
	}
	static styles = [
		s,
		c,
		t`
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
		let t = u(this.from);
		return t ? Math.max(0, Date.now() - t.getTime()) : 0;
	}
	tick() {
		clearTimeout(this.timer), this.requestUpdate();
		let e = u(this.to);
		if (e && !document.hidden) {
			let e = Math.ceil(this.ms / 1e3), t = e > 0 && e <= f;
			if (t !== this.urgent && (this.urgent = t), e === 0) this.ended || (this.ended = !0, this.silent || i(this.i18n.t("timerEnded")), a(this, "end"));
			else for (let t of d) e > t || this.said.has(t) || (this.said.add(t), e >= t - 2 && !this.silent && i(this.i18n.t("timerLeft", { time: l(e * 1e3, { locale: this.i18n.locale }) })));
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
		let e = u(this.to) ? Math.ceil(this.ms / 1e3) : Math.floor(this.ms / 1e3), t = `PT${Math.floor(e / 3600) ? `${Math.floor(e / 3600)}H` : ""}${Math.floor(e % 3600 / 60) ? `${Math.floor(e % 3600 / 60)}M` : ""}${e % 60 || !e ? `${e % 60}S` : ""}`, n = l(e * 1e3, { locale: this.i18n.locale });
		return this.format === "text" ? r`<time part="time" datetime=${t}>${n}</time>` : r`<time part="time" datetime=${t}><span aria-hidden="true">${this.clock(e)}</span><span class="sr-only">${n}</span></time>`;
	}
};
n("bk-time-countdown", p);
export { p as BkTimeCountdown };
