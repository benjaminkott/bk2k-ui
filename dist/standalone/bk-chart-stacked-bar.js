import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/guard-D9sIvZbg.js";
import { K as e, Y as t, _ as n, c as r, ct as i, it as x, ot as b, t as s, tt as _ } from "./chunks/base-BmP-RTiA.js";
import { a, t as u } from "./chunks/common-CB91Ehn2.js";
import { T } from "./chunks/look-DOEVNJBy.js";
import { t as y } from "./chunks/i18n-mkIVIZ0d.js";
import { i as p, n as m } from "./chunks/format-BbXwMXuW.js";
import { S } from "./chunks/parts-Ck7O1K0a.js";
import { t as g } from "./chunks/summary-DyyF7rRU.js";
import { c, d, f, h, l, o, r as C, t as w } from "./chunks/frame-UCRlEW2H.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-stacked-bar.js
r("en", "components/bk-chart-stacked-bar", {
	chartCategory: "Category",
	chartData: "Chart data",
	chartDetail: "Detail",
	chartShare: "Share",
	chartTotal: "Total",
	chartValue: "Value",
	share: "Share",
	table: "Table"
}), T();
var v = class extends t {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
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
	i18n = new s(this);
	chart = new w(this);
	hot = -1;
	active = 0;
	ring = !1;
	constructor() {
		super(), this.data = [], this.variant = "tall", this.show = "share", this.table = !1, this.bare = !1, this.showSummary = !1, this.showTotal = !1;
	}
	static styles = [
		n,
		...C,
		i`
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
		let t = this.total, n = `${e.label}: ${this.fmt(e.value)} (${S(this.i18n.locale, t ? Math.max(0, e.value) / t : 0, 1)})`;
		return e.caption ? `${n}, ${e.caption}` : n;
	}
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, this.parts.length - 1)));
	}
	segments() {
		let e = this.chart.width, t = this.chart.specs.gap, n = this.parts, r = this.total, i = n.map((e, t) => ({
			p: e,
			i: t
		})).filter(({ p: e }) => e.value > 0), x = r > this.sum, b = e - t * Math.max(0, i.length - +!x), s = 0;
		return i.map(({ p: e, i: n }) => {
			let i = r ? e.value / r : 0, x = Math.max(1, i * b), _ = {
				i: n,
				x: s,
				w: x,
				share: i,
				part: e,
				color: c(e, n),
				slot: l(e, n)
			};
			return s += x + t, _;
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
					value: S(this.i18n.locale, e.share, 1),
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
		let e = this.chart.width, t = this.chart.height;
		if (!e || !t) return x`<div class="plot" part="plot"></div>`;
		let n = this.chart.specs, r = this.variant !== "thin", i = this.segments(), s = this.reachable(), a = n.labelSize, T = n.font, p = this.i18n.locale, m = s.some((e) => e.i === this.active) ? this.active : s[0]?.i, g = i.map((e) => {
			let i = r ? f(e.x, 0, e.w, t, n.radius) : `M${e.x},0h${e.w}v${t}h${-e.w}Z`, x = e.part.pattern === "hatched", s = r ? this.show === "amount" ? this.fmt(e.part.value) : S(p, e.share) : "", y = s && o(s, a, T, 600) + 16 <= e.w;
			return b`<g style=${u({ "--_bk-chart-c": e.color })}>
        ${x ? b`<defs><pattern id="bk-hatch-${e.i}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)">
          <rect width="3" height="6" fill=${e.color}></rect></pattern></defs>` : _}
        <path class="mark ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot} d=${i}
          style=${u({ fill: x ? `url(#bk-hatch-${e.i})` : void 0 })}></path>
        ${y ? b`<text class="inside" x=${e.x + 8} y=${t / 2} dy="0.35em">${s}</text>` : _}
      </g>`;
		}), c = s.map((e) => b`<rect class="hit" data-i=${e.i} role="img" aria-label=${this.partLabel(e.part)} tabindex=${e.i === m ? 0 : -1}
      x=${e.x - n.gap / 2} y=${Math.min(0, (t - n.hitMin) / 2)} width=${e.w + n.gap} height=${Math.max(t, n.hitMin)}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @focus=${(t) => {
			this.active = e.i, this.hot = e.i, this.ring = t.target.matches(":focus-visible"), this.chart.showTooltip(this.tooltip(e));
		}}
      @blur=${() => {
			this.ring = !1, this.hot = -1, this.chart.hideTooltip();
		}}></rect>`), d = this.ring ? s.find((e) => e.i === this.active) : void 0, l = d ? b`<rect class="ring" x=${d.x - 3} y=${-3} width=${d.w + 6} height=${t + 6} rx=${r ? n.radius + 2 : t / 2 + 3}></rect>` : _;
		return x`<div class="plot" part="plot">
      <svg width=${e} height=${t} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || y(p, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${h()}
        ${r ? _ : b`<defs><clipPath id="round"><rect width=${e} height=${t} rx=${t / 2}></rect></clipPath></defs>`}
        <g aria-hidden="true" clip-path=${r ? _ : "url(#round)"}>${this.total > this.sum ? this.renderRest(i, e, t, r) : _}${g}${this.restText(s, t, r)}</g>
        <g>${c}</g>
        ${l}
      </svg>
    </div>`;
	}
	restText(e, t, n) {
		let r = e.find((e) => e.i === this.parts.length);
		if (!r || !n) return _;
		let i = this.show === "amount" ? this.fmt(r.part.value) : S(this.i18n.locale, r.share);
		return o(i, this.chart.specs.labelSize, this.chart.specs.font, 600) + 16 > r.w ? _ : b`<text class="inside rest" x=${r.x + 8} y=${t / 2} dy="0.35em">${i}</text>`;
	}
	renderRest(e, t, n, r) {
		let i = e.at(-1), x = i ? i.x + i.w + this.chart.specs.gap : 0;
		if (x >= t) return _;
		let s = r ? f(x, 0, t - x, n, this.chart.specs.radius) : `M${x},0h${t - x}v${n}h${x - t}Z`;
		return b`<path class="track" d=${s}></path>`;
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
					S(e, t ? Math.max(0, n.value) / t : 0, 1)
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
		return this.show === "amount" ? this.fmt(e) : S(this.i18n.locale, t);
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
		let e = this.parts, t = this.cutParts(), n = !this.bare && e.length ? x`<bk-chart-legend marker="rect" .items=${this.namedParts().map((n, r) => ({
			label: n.label,
			caption: n.caption,
			color: r < e.length ? c(n, r) : "var(--bk-track)",
			value: this.legendValue(n, r, t),
			pattern: n.pattern
		}))}></bk-chart-legend>` : _, r = this.showTotal ? x`<div class="with-total">${this.renderPlot()}<span class="total" part="total">${this.fmt(this.sum)}</span></div>` : this.renderPlot();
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
			legend: _,
			plot: x`${r}${n}`,
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
e("bk-chart-stacked-bar", v);
export { v as BkChartStackedBar };
