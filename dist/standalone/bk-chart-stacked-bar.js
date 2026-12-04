import { g as e, h as t, l as n, p as r, t as i, u as a } from "./chunks/define-ck1XlDEh.js";
import { t as o } from "./chunks/style-map-dkkcAZAy.js";
import { t as s } from "./chunks/i18n-CW5us3ys.js";
import { t as c } from "./chunks/styles-BeN4emrq.js";
import { r as l } from "./chunks/chart-tokens-DnVDEkn3.js";
import { t as u } from "./chunks/i18n-BLqfVLu5.js";
import { a as d, n as f, r as p } from "./chunks/format-C0w17pfR.js";
import { t as m } from "./chunks/summary-x2ES5XA5.js";
import { d as h, f as g, l as _, o as v, p as y, r as b, t as x, u as S } from "./chunks/frame-Bb9KYrnT.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-stacked-bar.js
l();
var C = class extends n {
	static properties = {
		data: { attribute: !1 },
		variant: { reflect: !0 },
		show: { reflect: !0 },
		heading: {},
		level: { type: Number },
		description: {},
		table: {
			type: Boolean,
			reflect: !0
		},
		bare: {
			type: Boolean,
			reflect: !0
		},
		valueFormat: {
			attribute: "value-format",
			type: Object
		},
		max: { type: Number },
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new s(this);
	chart = new x(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "tall", this.show = "share", this.table = !1, this.bare = !1, this.showSummary = !1;
	}
	static styles = [
		c,
		...b,
		e`
    .plot { height: var(--bk-chart-segment-tall); }
    .track { fill: var(--bk-track); }

    :host([variant="thin"]) .plot { height: var(--bk-chart-segment-thin); }
    .inside {
      fill: var(--bk-chart-on-fill, oklch(from var(--_bk-chart-c) clamp(0.15, (0.6 - l) * 1000, 1) 0 0));
      font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; pointer-events: none;
    }
    @media (forced-colors: active) { .inside { display: none; } }
  `
	];
	get parts() {
		return (this.data ?? []).filter((e) => e && Number.isFinite(e.value));
	}
	fmt(e) {
		return d(this.i18n.locale, e, this.valueFormat);
	}
	get sum() {
		return this.parts.reduce((e, t) => e + Math.max(0, t.value), 0);
	}
	get total() {
		return Math.max(this.sum, this.max ?? 0);
	}
	partLabel(e) {
		let t = this.total;
		return `${e.label}: ${this.fmt(e.value)} (${f(this.i18n.locale, t ? Math.max(0, e.value) / t : 0, 1)})`;
	}
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, this.parts.length - 1)));
	}
	segments() {
		let e = this.chart.width, t = this.chart.specs.gap, n = this.parts, r = this.total, i = n.map((e, t) => ({
			p: e,
			i: t
		})).filter(({ p: e }) => e.value > 0), a = r > this.sum, o = e - t * Math.max(0, i.length - +!a), s = 0;
		return i.map(({ p: e, i: n }) => {
			let i = r ? e.value / r : 0, a = Math.max(1, i * o), c = {
				i: n,
				x: s,
				w: a,
				share: i,
				part: e,
				color: h(e, n),
				slot: g(e, n)
			};
			return s += a + t, c;
		});
	}
	tooltip(e) {
		return {
			title: e.part.label,
			rows: [{
				label: u(this.i18n.locale, "chartShare"),
				value: f(this.i18n.locale, e.share, 1),
				color: e.color,
				marker: "rect"
			}, {
				label: u(this.i18n.locale, "chartValue"),
				value: this.fmt(e.part.value)
			}],
			x: e.x + e.w / 2,
			y: 0
		};
	}
	async onKey(e) {
		let t = this.segments();
		if (!t.length) return;
		let n = Math.max(0, t.findIndex((e) => e.i === this.active));
		switch (e.key) {
			case "ArrowRight":
			case "ArrowDown":
				n = Math.min(t.length - 1, n + 1);
				break;
			case "ArrowLeft":
			case "ArrowUp":
				n = Math.max(0, n - 1);
				break;
			case "Home":
				n = 0;
				break;
			case "End":
				n = t.length - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), this.active = t[n].i, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.hit[data-i="${this.active}"]`)?.focus();
	}
	renderPlot() {
		let e = this.chart.width, n = this.chart.height;
		if (!e || !n) return r`<div class="plot" part="plot"></div>`;
		let i = this.chart.specs, s = this.variant !== "thin", c = this.segments(), l = i.labelSize, d = i.font, p = this.i18n.locale, m = c.some((e) => e.i === this.active) ? this.active : c[0]?.i, h = c.map((e) => {
			let r = s ? S(e.x, 0, e.w, n, i.radius) : `M${e.x},0h${e.w}v${n}h${-e.w}Z`, c = e.part.pattern === "hatched", u = s ? this.show === "amount" ? this.fmt(e.part.value) : f(p, e.share) : "", m = u && v(u, l, d, 600) + 16 <= e.w;
			return t`<g style=${o({ "--_bk-chart-c": e.color })}>
        ${c ? t`<defs><pattern id="bk-hatch-${e.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${e.color}></rect></pattern></defs>` : a}
        <path class="mark ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot} d=${r}
          style=${c ? `fill: url(#bk-hatch-${e.i})` : a}></path>
        ${m ? t`<text class="inside" x=${e.x + 8} y=${n / 2} dy="0.35em">${u}</text>` : a}
      </g>`;
		}), g = c.map((e) => t`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.partLabel(e.part)} tabindex=${e.i === m ? 0 : -1}
      x=${e.x - i.gap / 2} y=${Math.min(0, (n - i.hitMin) / 2)} width=${e.w + i.gap} height=${Math.max(n, i.hitMin)}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e));
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), _ = this.ring ? c.find((e) => e.i === this.active) : void 0, b = _ ? t`<rect class="ring" x=${_.x - 3} y=${-3} width=${_.w + 6} height=${n + 6} rx=${s ? i.radius + 2 : n / 2 + 3}></rect>` : a;
		return r`<div class="plot" part="plot">
      <svg width=${e} height=${n} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || u(p, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${y()}
        ${s ? a : t`<defs><clipPath id="round"><rect width=${e} height=${n} rx=${n / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${s ? a : "url(#round)"}>${this.total > this.sum ? this.renderRest(c, e, n, s) : a}${h}</g>
        <g>${g}</g>
        ${b}
      </svg>
    </div>`;
	}
	renderRest(e, n, r, i) {
		let o = e.at(-1), s = o ? o.x + o.w + this.chart.specs.gap : 0;
		if (s >= n) return a;
		let c = i ? S(s, 0, n - s, r, this.chart.specs.radius) : `M${s},0h${n - s}v${r}h${s - n}Z`;
		return t`<path class="track" d=${c}></path>`;
	}
	tableModel() {
		let e = this.i18n.locale, t = this.total;
		return {
			caption: this.heading || this.getAttribute("aria-label") || u(e, "chartData"),
			columns: [
				u(e, "chartCategory"),
				u(e, "chartValue"),
				u(e, "chartShare")
			],
			rows: this.parts.map((n) => [
				n.label,
				this.fmt(n.value),
				f(e, t ? Math.max(0, n.value) / t : 0, 1)
			])
		};
	}
	legendValue(e) {
		if (this.variant !== "thin") return;
		let t = this.total;
		return this.show === "amount" ? this.fmt(e.value) : p(this.i18n.locale, t ? Math.max(0, e.value) / t : 0);
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.parts;
		return e.length ? m(this.i18n.locale, this.heading || this.getAttribute("aria-label") || u(this.i18n.locale, "chartTotal"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => this.fmt(e ?? 0)) : "";
	}
	render() {
		let e = this.parts, t = !this.bare && e.length ? r`<bk-chart-legend marker="rect" .items=${e.map((e, t) => ({
			label: e.label,
			color: h(e, t),
			value: this.legendValue(e),
			pattern: e.pattern
		}))}></bk-chart-legend>` : a;
		return _({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: a,
			plot: r`${this.renderPlot()}${t}`,
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
i("bk-chart-stacked-bar", C);
export { C as BkChartStackedBar };
