import { a as e, d as t, f as n, l as r, o as i, t as a } from "./chunks/define-DuHOzgPA.js";
import { t as o } from "./chunks/style-map-DHxavLGf.js";
import { t as s } from "./chunks/i18n-1ETkcsDi.js";
import { t as c } from "./chunks/styles-DGcyDZbc.js";
import { i as l, t as u } from "./chunks/i18n-B8J8SuG6.js";
import { a as d, n as f, r as p } from "./chunks/format-C0w17pfR.js";
import { d as m, f as h, l as g, o as _, p as v, r as y, t as b, u as x } from "./chunks/frame-BGa5mkXc.js";
import "./bk-chart-legend.js";
// dist/components/bk-stacked-bar.js
l();
var S = class extends e {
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
		max: { type: Number }
	};
	i18n = new s(this);
	chart = new b(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "tall", this.show = "share", this.table = !1, this.bare = !1;
	}
	static styles = [
		c,
		...y,
		n`
    .plot { height: var(--bk-chart-segment-tall); }
    .track { fill: var(--bk-track); }

    :host([variant="thin"]) .plot { height: var(--bk-chart-segment-thin); }
    .inside {
      fill: var(--bk-chart-on-fill, oklch(from var(--_c) clamp(0.15, (0.6 - l) * 1000, 1) 0 0));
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
				color: m(e, n),
				slot: h(e, n)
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
		let a = this.chart.specs, s = this.variant !== "thin", c = this.segments(), l = a.labelSize, d = a.font, p = this.i18n.locale, m = c.some((e) => e.i === this.active) ? this.active : c[0]?.i, h = c.map((e) => {
			let r = s ? x(e.x, 0, e.w, n, a.radius) : `M${e.x},0h${e.w}v${n}h${-e.w}Z`, c = e.part.pattern === "hatched", u = s ? this.show === "amount" ? this.fmt(e.part.value) : f(p, e.share) : "", m = u && _(u, l, d, 600) + 16 <= e.w;
			return t`<g style=${o({ "--_c": e.color })}>
        ${c ? t`<defs><pattern id="bk-hatch-${e.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${e.color}></rect></pattern></defs>` : i}
        <path class="mark ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot} d=${r}
          style=${c ? `fill: url(#bk-hatch-${e.i})` : i}></path>
        ${m ? t`<text class="inside" x=${e.x + 8} y=${n / 2} dy="0.35em">${u}</text>` : i}
      </g>`;
		}), g = c.map((e) => t`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.partLabel(e.part)} tabindex=${e.i === m ? 0 : -1}
      x=${e.x - a.gap / 2} y=${Math.min(0, (n - a.hitMin) / 2)} width=${e.w + a.gap} height=${Math.max(n, a.hitMin)}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e));
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), y = this.ring ? c.find((e) => e.i === this.active) : void 0, b = y ? t`<rect class="ring" x=${y.x - 3} y=${-3} width=${y.w + 6} height=${n + 6} rx=${s ? a.radius + 2 : n / 2 + 3}></rect>` : i;
		return r`<div class="plot" part="plot">
      <svg width=${e} height=${n} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || u(p, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${v()}
        ${s ? i : t`<defs><clipPath id="round"><rect width=${e} height=${n} rx=${n / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${s ? i : "url(#round)"}>${this.total > this.sum ? this.renderRest(c, e, n, s) : i}${h}</g>
        <g>${g}</g>
        ${b}
      </svg>
    </div>`;
	}
	renderRest(e, n, r, a) {
		let o = e.at(-1), s = o ? o.x + o.w + this.chart.specs.gap : 0;
		if (s >= n) return i;
		let c = a ? x(s, 0, n - s, r, this.chart.specs.radius) : `M${s},0h${n - s}v${r}h${s - n}Z`;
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
	render() {
		let e = this.parts, t = !this.bare && e.length ? r`<bk-chart-legend marker="rect" .items=${e.map((e, t) => ({
			label: e.label,
			color: m(e, t),
			value: this.legendValue(e),
			pattern: e.pattern
		}))}></bk-chart-legend>` : i;
		return g({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: i,
			plot: r`${this.renderPlot()}${t}`,
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0
		});
	}
};
a("bk-stacked-bar", S);
export { S as BkStackedBar };
