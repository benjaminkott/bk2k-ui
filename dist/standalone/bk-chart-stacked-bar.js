import { f as e, o as t, p as n, s as r, t as i, u as a } from "./chunks/define-D5nfJz_H.js";
import { t as o } from "./chunks/style-map-DzClbCDo.js";
import { t as s } from "./chunks/i18n-CzvfUhTl.js";
import { t as c } from "./chunks/styles-D8KtnTo9.js";
import { i as l, t as u } from "./chunks/i18n-sSc56_Ui.js";
import { a as d, n as f, r as p } from "./chunks/format-C0w17pfR.js";
import { t as m } from "./chunks/summary-Bbb3nsNB.js";
import { d as h, f as g, l as _, o as v, p as y, r as b, t as x, u as S } from "./chunks/frame-grQJkJaX.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-stacked-bar.js
l();
var C = class extends t {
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
		n`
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
		let t = this.chart.width, n = this.chart.height;
		if (!t || !n) return a`<div class="plot" part="plot"></div>`;
		let i = this.chart.specs, s = this.variant !== "thin", c = this.segments(), l = i.labelSize, d = i.font, p = this.i18n.locale, m = c.some((e) => e.i === this.active) ? this.active : c[0]?.i, h = c.map((t) => {
			let a = s ? S(t.x, 0, t.w, n, i.radius) : `M${t.x},0h${t.w}v${n}h${-t.w}Z`, c = t.part.pattern === "hatched", u = s ? this.show === "amount" ? this.fmt(t.part.value) : f(p, t.share) : "", m = u && v(u, l, d, 600) + 16 <= t.w;
			return e`<g style=${o({ "--_bk-chart-c": t.color })}>
        ${c ? e`<defs><pattern id="bk-hatch-${t.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${t.color}></rect></pattern></defs>` : r}
        <path class="mark ${this.hot === t.i ? "hot" : ""}" data-slot=${t.slot} d=${a}
          style=${c ? `fill: url(#bk-hatch-${t.i})` : r}></path>
        ${m ? e`<text class="inside" x=${t.x + 8} y=${n / 2} dy="0.35em">${u}</text>` : r}
      </g>`;
		}), g = c.map((t) => e`<rect class="hit" data-i=${t.i} role="img" aria-label=${this.partLabel(t.part)} tabindex=${t.i === m ? 0 : -1}
      x=${t.x - i.gap / 2} y=${Math.min(0, (n - i.hitMin) / 2)} width=${t.w + i.gap} height=${Math.max(n, i.hitMin)}
      @pointerenter=${() => {
			this.hot = t.i, this.chart.showTooltip(this.tooltip(t));
		}}
      @focus=${(e) => {
			this.active = t.i, this.hot = t.i, this.ring = e.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(t));
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), _ = this.ring ? c.find((e) => e.i === this.active) : void 0, b = _ ? e`<rect class="ring" x=${_.x - 3} y=${-3} width=${_.w + 6} height=${n + 6} rx=${s ? i.radius + 2 : n / 2 + 3}></rect>` : r;
		return a`<div class="plot" part="plot">
      <svg width=${t} height=${n} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || u(p, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${y()}
        ${s ? r : e`<defs><clipPath id="round"><rect width=${t} height=${n} rx=${n / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${s ? r : "url(#round)"}>${this.total > this.sum ? this.renderRest(c, t, n, s) : r}${h}</g>
        <g>${g}</g>
        ${b}
      </svg>
    </div>`;
	}
	renderRest(t, n, i, a) {
		let o = t.at(-1), s = o ? o.x + o.w + this.chart.specs.gap : 0;
		if (s >= n) return r;
		let c = a ? S(s, 0, n - s, i, this.chart.specs.radius) : `M${s},0h${n - s}v${i}h${s - n}Z`;
		return e`<path class="track" d=${c}></path>`;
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
		let e = this.parts, t = !this.bare && e.length ? a`<bk-chart-legend marker="rect" .items=${e.map((e, t) => ({
			label: e.label,
			color: h(e, t),
			value: this.legendValue(e),
			pattern: e.pattern
		}))}></bk-chart-legend>` : r;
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
			legend: r,
			plot: a`${this.renderPlot()}${t}`,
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
