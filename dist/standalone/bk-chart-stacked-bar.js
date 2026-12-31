import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/events-CslF_ewR.js";
import { a as e, n as t, s as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DhPnT8na.js";
import { t as S } from "./chunks/same-data-Cn9XjJGn.js";
import { t as s } from "./chunks/style-map-BYZZXTL2.js";
import { c, t as x } from "./chunks/i18n-CZhU98gG.js";
import { t as u } from "./chunks/styles-BzahBZEO.js";
import { r as v } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as y } from "./chunks/i18n-oKbGCBne.js";
import { i as p, n as m } from "./chunks/format-Z9fhsxPC.js";
import { i as b } from "./chunks/intl-B_XMJ9rF.js";
import { t as g } from "./chunks/summary-L_goZJ4g.js";
import { c as _, d, f, h, l, o, r as C, t as w } from "./chunks/frame-BKAD5AnG.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-stacked-bar.js
c("en", "components/bk-chart-stacked-bar", {
	chartCategory: "Category",
	chartData: "Chart data",
	chartDetail: "Detail",
	chartShare: "Share",
	chartTotal: "Total",
	chartValue: "Value",
	share: "Share",
	table: "Table"
}), v();
var T = class extends i {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: S
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		show: {
			reflect: !0,
			useDefault: !0
		},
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
		restLabel: { attribute: "rest-label" },
		showTotal: {
			attribute: "show-total",
			type: Boolean,
			reflect: !0
		},
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new x(this);
	chart = new w(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "tall", this.show = "share", this.table = !1, this.bare = !1, this.showSummary = !1, this.showTotal = !1;
	}
	static styles = [
		u,
		...C,
		r`
    .plot { height: var(--bk-chart-segment-tall); }
    .track { fill: var(--bk-track); }
    .inside.rest { fill: var(--bk-text-muted); }
    /* The sum after the bar, on the middle of its line. */
    .with-total { display: flex; align-items: center; gap: var(--bk-space-3); }
    .with-total .plot { flex: 1; }
    .total { flex: none; font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--bk-chart-value, var(--bk-text)); }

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
		return p(this.i18n.locale, e, this.valueFormat);
	}
	get sum() {
		return this.parts.reduce((e, t) => e + Math.max(0, t.value), 0);
	}
	get total() {
		return Math.max(this.sum, this.max ?? 0);
	}
	partLabel(e) {
		let t = this.total, n = `${e.label}: ${this.fmt(e.value)} (${b(this.i18n.locale, t ? Math.max(0, e.value) / t : 0, 1)})`;
		return e.caption ? `${n}, ${e.caption}` : n;
	}
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, this.parts.length - 1)));
	}
	segments() {
		let e = this.chart.width, t = this.chart.specs.gap, n = this.parts, r = this.total, i = n.map((e, t) => ({
			p: e,
			i: t
		})).filter(({ p: e }) => e.value > 0), a = r > this.sum, S = e - t * Math.max(0, i.length - +!a), s = 0;
		return i.map(({ p: e, i: n }) => {
			let i = r ? e.value / r : 0, a = Math.max(1, i * S), c = {
				i: n,
				x: s,
				w: a,
				share: i,
				part: e,
				color: _(e, n),
				slot: l(e, n)
			};
			return s += a + t, c;
		});
	}
	restSeg(e) {
		if (!this.restLabel || this.total <= this.sum) return;
		let t = e.at(-1), n = this.chart.width, r = t ? t.x + t.w + this.chart.specs.gap : 0;
		if (r >= n) return;
		let i = this.total - this.sum;
		return {
			i: this.parts.length,
			x: r,
			w: n - r,
			share: i / this.total,
			part: {
				label: this.restLabel,
				value: i
			},
			color: "var(--bk-track)",
			slot: -1
		};
	}
	reachable() {
		let e = this.segments(), t = this.restSeg(e);
		return t ? [...e, t] : e;
	}
	tooltip(e) {
		return {
			title: e.part.label,
			rows: [
				{
					label: y(this.i18n.locale, "chartShare"),
					value: b(this.i18n.locale, e.share, 1),
					color: e.color,
					marker: "rect"
				},
				{
					label: y(this.i18n.locale, "chartValue"),
					value: this.fmt(e.part.value)
				},
				...e.part.caption ? [{
					label: y(this.i18n.locale, "chartDetail"),
					value: e.part.caption
				}] : []
			],
			x: e.x + e.w / 2,
			y: 0
		};
	}
	async onKey(e) {
		let t = this.reachable();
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
		let r = this.chart.width, i = this.chart.height;
		if (!r || !i) return e`<div class="plot" part="plot"></div>`;
		let a = this.chart.specs, S = this.variant !== "thin", c = this.segments(), x = this.reachable(), u = a.labelSize, v = a.font, p = this.i18n.locale, m = x.some((e) => e.i === this.active) ? this.active : x[0]?.i, g = c.map((e) => {
			let r = S ? f(e.x, 0, e.w, i, a.radius) : `M${e.x},0h${e.w}v${i}h${-e.w}Z`, c = e.part.pattern === "hatched", x = S ? this.show === "amount" ? this.fmt(e.part.value) : b(p, e.share) : "", y = x && o(x, u, v, 600) + 16 <= e.w;
			return n`<g style=${s({ "--_bk-chart-c": e.color })}>
        ${c ? n`<defs><pattern id="bk-hatch-${e.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${e.color}></rect></pattern></defs>` : t}
        <path class="mark ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot} d=${r}
          style=${s({ fill: c ? `url(#bk-hatch-${e.i})` : void 0 })}></path>
        ${y ? n`<text class="inside" x=${e.x + 8} y=${i / 2} dy="0.35em">${x}</text>` : t}
      </g>`;
		}), _ = x.map((e) => n`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.partLabel(e.part)} tabindex=${e.i === m ? 0 : -1}
      x=${e.x - a.gap / 2} y=${Math.min(0, (i - a.hitMin) / 2)} width=${e.w + a.gap} height=${Math.max(i, a.hitMin)}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e));
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), d = this.ring ? x.find((e) => e.i === this.active) : void 0, l = d ? n`<rect class="ring" x=${d.x - 3} y=${-3} width=${d.w + 6} height=${i + 6} rx=${S ? a.radius + 2 : i / 2 + 3}></rect>` : t;
		return e`<div class="plot" part="plot">
      <svg width=${r} height=${i} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || y(p, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${h()}
        ${S ? t : n`<defs><clipPath id="round"><rect width=${r} height=${i} rx=${i / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${S ? t : "url(#round)"}>${this.total > this.sum ? this.renderRest(c, r, i, S) : t}${g}${this.restText(x, i, S)}</g>
        <g>${_}</g>
        ${l}
      </svg>
    </div>`;
	}
	restText(e, r, i) {
		let a = e.find((e) => e.i === this.parts.length);
		if (!a || !i) return t;
		let S = this.show === "amount" ? this.fmt(a.part.value) : b(this.i18n.locale, a.share);
		return o(S, this.chart.specs.labelSize, this.chart.specs.font, 600) + 16 > a.w ? t : n`<text class="inside rest" x=${a.x + 8} y=${r / 2} dy="0.35em">${S}</text>`;
	}
	renderRest(e, r, i, a) {
		let S = e.at(-1), s = S ? S.x + S.w + this.chart.specs.gap : 0;
		if (s >= r) return t;
		let c = a ? f(s, 0, r - s, i, this.chart.specs.radius) : `M${s},0h${r - s}v${i}h${s - r}Z`;
		return n`<path class="track" d=${c}></path>`;
	}
	tableModel() {
		let e = this.i18n.locale, t = this.total, n = this.namedParts(), r = n.some((e) => e.caption), i = [
			y(e, "chartCategory"),
			y(e, "chartValue"),
			y(e, "chartShare")
		];
		return {
			caption: this.heading || this.getAttribute("aria-label") || y(e, "chartData"),
			columns: r ? [...i, y(e, "chartDetail")] : i,
			rows: n.map((n) => {
				let i = [
					n.label,
					this.fmt(n.value),
					b(e, t ? Math.max(0, n.value) / t : 0, 1)
				];
				return r ? [...i, n.caption ?? ""] : i;
			})
		};
	}
	namedParts() {
		let e = this.total - this.sum;
		return this.restLabel && e > 0 ? [...this.parts, {
			label: this.restLabel,
			value: e
		}] : this.parts;
	}
	blockText(e, t) {
		return this.show === "amount" ? this.fmt(e) : b(this.i18n.locale, t);
	}
	cutParts() {
		let e = /* @__PURE__ */ new Set();
		if (this.variant === "thin" || !this.chart.width) return e;
		let t = this.chart.specs;
		for (let n of this.reachable()) o(this.blockText(n.part.value, n.share), t.labelSize, t.font, 600) + 16 > n.w && e.add(n.i);
		return e;
	}
	legendValue(e, t, n) {
		if (this.variant !== "thin" && !n.has(t)) return;
		let r = this.total;
		return this.show === "amount" ? this.fmt(e.value) : m(this.i18n.locale, r ? Math.max(0, e.value) / r : 0);
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.parts;
		return e.length ? g(this.i18n.locale, this.heading || this.getAttribute("aria-label") || y(this.i18n.locale, "chartTotal"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => this.fmt(e ?? 0)) : "";
	}
	render() {
		let n = this.parts, r = this.cutParts(), i = !this.bare && n.length ? e`<bk-chart-legend marker="rect" .items=${this.namedParts().map((e, t) => ({
			label: e.label,
			caption: e.caption,
			color: t < n.length ? _(e, t) : "var(--bk-track)",
			value: this.legendValue(e, t, r),
			pattern: e.pattern
		}))}></bk-chart-legend>` : t, a = this.showTotal ? e`<div class="with-total">${this.renderPlot()}<span class="total" part="total">${this.fmt(this.sum)}</span></div>` : this.renderPlot();
		return d({
			locale: this.i18n.locale,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: t,
			plot: e`${a}${i}`,
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
a("bk-chart-stacked-bar", T);
export { T as BkChartStackedBar };
