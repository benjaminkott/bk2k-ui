import { a as e, l as t, n, s as r, t as i } from "./chunks/lit-CWIsG8Ds.js";
import { t as a } from "./chunks/style-map-DYRK0EXY.js";
import { t as o } from "./chunks/define-CPJ_o_GO.js";
import { t as s } from "./chunks/i18n-CEhOMRwM.js";
import { t as c } from "./chunks/styles-Bz8F79EW.js";
import { r as l } from "./chunks/chart-tokens-55iQeinR.js";
import { t as u } from "./chunks/i18n-B0dVm2rb.js";
import { a as d, n as f, r as p } from "./chunks/format-DEwvmPPd.js";
import { t as m } from "./chunks/summary-CE4EU-HZ.js";
import { d as h, f as g, l as _, o as v, p as y, r as b, t as x, u as S } from "./chunks/frame-C5uA8sc0.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-stacked-bar.js
l();
function C(e, t) {
	return e.color || e.slot !== void 0 || !e.tone ? h(e, t) : `var(--bk-${e.tone}-solid)`;
}
function w(e, t) {
	return !e.color && e.slot === void 0 && e.tone ? 0 : g(e, t);
}
var T = class extends i {
	static properties = {
		data: { attribute: !1 },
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
	i18n = new s(this);
	chart = new x(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "tall", this.show = "share", this.table = !1, this.bare = !1, this.showSummary = !1, this.showTotal = !1;
	}
	static styles = [
		c,
		...b,
		t`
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
		return d(this.i18n.locale, e, this.valueFormat);
	}
	get sum() {
		return this.parts.reduce((e, t) => e + Math.max(0, t.value), 0);
	}
	get total() {
		return Math.max(this.sum, this.max ?? 0);
	}
	partLabel(e) {
		let t = this.total, n = `${e.label}: ${this.fmt(e.value)} (${f(this.i18n.locale, t ? Math.max(0, e.value) / t : 0, 1)})`;
		return e.caption ? `${n}, ${e.caption}` : n;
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
				color: C(e, n),
				slot: w(e, n)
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
					label: u(this.i18n.locale, "chartShare"),
					value: f(this.i18n.locale, e.share, 1),
					color: e.color,
					marker: "rect"
				},
				{
					label: u(this.i18n.locale, "chartValue"),
					value: this.fmt(e.part.value)
				},
				...e.part.caption ? [{
					label: u(this.i18n.locale, "chartDetail"),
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
		let t = this.chart.width, i = this.chart.height;
		if (!t || !i) return e`<div class="plot" part="plot"></div>`;
		let o = this.chart.specs, s = this.variant !== "thin", c = this.segments(), l = this.reachable(), d = o.labelSize, p = o.font, m = this.i18n.locale, h = l.some((e) => e.i === this.active) ? this.active : l[0]?.i, g = c.map((e) => {
			let t = s ? S(e.x, 0, e.w, i, o.radius) : `M${e.x},0h${e.w}v${i}h${-e.w}Z`, c = e.part.pattern === "hatched", l = s ? this.show === "amount" ? this.fmt(e.part.value) : f(m, e.share) : "", u = l && v(l, d, p, 600) + 16 <= e.w;
			return r`<g style=${a({ "--_bk-chart-c": e.color })}>
        ${c ? r`<defs><pattern id="bk-hatch-${e.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${e.color}></rect></pattern></defs>` : n}
        <path class="mark ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot} d=${t}
          style=${a({ fill: c ? `url(#bk-hatch-${e.i})` : void 0 })}></path>
        ${u ? r`<text class="inside" x=${e.x + 8} y=${i / 2} dy="0.35em">${l}</text>` : n}
      </g>`;
		}), _ = l.map((e) => r`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.partLabel(e.part)} tabindex=${e.i === h ? 0 : -1}
      x=${e.x - o.gap / 2} y=${Math.min(0, (i - o.hitMin) / 2)} width=${e.w + o.gap} height=${Math.max(i, o.hitMin)}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e));
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), b = this.ring ? l.find((e) => e.i === this.active) : void 0, x = b ? r`<rect class="ring" x=${b.x - 3} y=${-3} width=${b.w + 6} height=${i + 6} rx=${s ? o.radius + 2 : i / 2 + 3}></rect>` : n;
		return e`<div class="plot" part="plot">
      <svg width=${t} height=${i} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || u(m, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${y()}
        ${s ? n : r`<defs><clipPath id="round"><rect width=${t} height=${i} rx=${i / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${s ? n : "url(#round)"}>${this.total > this.sum ? this.renderRest(c, t, i, s) : n}${g}${this.restText(l, i, s)}</g>
        <g>${_}</g>
        ${x}
      </svg>
    </div>`;
	}
	restText(e, t, i) {
		let a = e.find((e) => e.i === this.parts.length);
		if (!a || !i) return n;
		let o = this.show === "amount" ? this.fmt(a.part.value) : f(this.i18n.locale, a.share);
		return v(o, this.chart.specs.labelSize, this.chart.specs.font, 600) + 16 > a.w ? n : r`<text class="inside rest" x=${a.x + 8} y=${t / 2} dy="0.35em">${o}</text>`;
	}
	renderRest(e, t, i, a) {
		let o = e.at(-1), s = o ? o.x + o.w + this.chart.specs.gap : 0;
		if (s >= t) return n;
		let c = a ? S(s, 0, t - s, i, this.chart.specs.radius) : `M${s},0h${t - s}v${i}h${s - t}Z`;
		return r`<path class="track" d=${c}></path>`;
	}
	tableModel() {
		let e = this.i18n.locale, t = this.total, n = this.namedParts(), r = n.some((e) => e.caption), i = [
			u(e, "chartCategory"),
			u(e, "chartValue"),
			u(e, "chartShare")
		];
		return {
			caption: this.heading || this.getAttribute("aria-label") || u(e, "chartData"),
			columns: r ? [...i, u(e, "chartDetail")] : i,
			rows: n.map((n) => {
				let i = [
					n.label,
					this.fmt(n.value),
					f(e, t ? Math.max(0, n.value) / t : 0, 1)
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
		return this.show === "amount" ? this.fmt(e) : f(this.i18n.locale, t);
	}
	cutParts() {
		let e = /* @__PURE__ */ new Set();
		if (this.variant === "thin" || !this.chart.width) return e;
		let t = this.chart.specs;
		for (let n of this.reachable()) v(this.blockText(n.part.value, n.share), t.labelSize, t.font, 600) + 16 > n.w && e.add(n.i);
		return e;
	}
	legendValue(e, t, n) {
		if (this.variant !== "thin" && !n.has(t)) return;
		let r = this.total;
		return this.show === "amount" ? this.fmt(e.value) : p(this.i18n.locale, r ? Math.max(0, e.value) / r : 0);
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
		let t = this.parts, r = this.cutParts(), i = !this.bare && t.length ? e`<bk-chart-legend marker="rect" .items=${this.namedParts().map((e, n) => ({
			label: e.label,
			caption: e.caption,
			color: n < t.length ? C(e, n) : "var(--bk-track)",
			value: this.legendValue(e, n, r),
			pattern: e.pattern
		}))}></bk-chart-legend>` : n, a = this.showTotal ? e`<div class="with-total">${this.renderPlot()}<span class="total" part="total">${this.fmt(this.sum)}</span></div>` : this.renderPlot();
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
			legend: n,
			plot: e`${a}${i}`,
			model: this.tableModel(),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.summaryText(),
			showSummary: this.showSummary
		});
	}
};
o("bk-chart-stacked-bar", T);
export { T as BkChartStackedBar };
