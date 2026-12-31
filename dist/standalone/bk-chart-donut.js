import "./chunks/tokens-B-dk20vn.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/events-CslF_ewR.js";
import { a as e, n as t, s as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { i, t as a } from "./chunks/define-DGRS8iyw.js";
import { t as o } from "./chunks/same-data-Cn9XjJGn.js";
import { t as s } from "./chunks/style-map-BYZZXTL2.js";
import { c, t as b } from "./chunks/i18n-B_REup1t.js";
import { t as u } from "./chunks/styles-BzahBZEO.js";
import { r as v } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as f } from "./chunks/i18n-BoLYGHaZ.js";
import { i as p, n as m } from "./chunks/format-Z9fhsxPC.js";
import { i as y } from "./chunks/intl-B_XMJ9rF.js";
import { t as g } from "./chunks/summary-Dcd84kco.js";
import { c as _, d, h, l, r as x, t as S } from "./chunks/frame-BHZ1YTRe.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-donut.js
c("en", "components/bk-chart-donut", {
	chartCategory: "Category",
	chartCategoryDetail: "{category}, {detail}",
	chartData: "Chart data",
	chartDetail: "Detail",
	chartNoData: "No data",
	chartPart: "{label}: {value} ({share})",
	chartShare: "Share",
	chartTotal: "Total",
	chartValue: "Value",
	share: "Share",
	table: "Table"
}), v();
var C = Math.PI * 2, w = 6, T = (e, t, n) => `${e + t * Math.sin(n)},${e - t * Math.cos(n)}`;
function E(e, t, n) {
	let r = `M${e},${e - n}A${n},${n} 0 1 1 ${e},${e + n}A${n},${n} 0 1 1 ${e},${e - n}Z`;
	return t > 0 ? `${r}M${e},${e - t}A${t},${t} 0 1 0 ${e},${e + t}A${t},${t} 0 1 0 ${e},${e - t}Z` : r;
}
function D(e, t, n, r, i, a) {
	if (i - r >= C - 1e-9) return E(e, t, n);
	let o = (e) => e > 0 ? Math.asin(Math.max(-1, Math.min(1, a / 2 / e))) : 0, s = (r + i) / 2, c = Math.max(.5 / n, (i - r) / 2 - o(n)), b = s - c, u = s + c, v = `M${T(e, n, b)}A${n},${n} 0 ${+(2 * c > Math.PI)} 1 ${T(e, n, u)}`;
	if (t <= 0) {
		let t = i - r;
		return `${v}L${T(e, t < Math.PI ? Math.max(-n / 4, Math.min(n / 4, a / 2 / Math.sin(t / 2))) : 0, s)}Z`;
	}
	let f = Math.max(0, (i - r) / 2 - o(t)), p = s - f;
	return `${v}L${T(e, t, s + f)}A${t},${t} 0 ${+(2 * f > Math.PI)} 0 ${T(e, t, p)}Z`;
}
var O = class extends i {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: o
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
	i18n = new b(this);
	chart = new S(this, ".plot", {
		"--bk-chart-donut-width": NaN,
		"--bk-chart-donut-thin-width": NaN,
		"--bk-chart-segment-tall": 28,
		"--bk-chart-segment-thin": 8
	});
	hot = -1;
	active = 0;
	constructor() {
		super(), this.data = [], this.variant = "default", this.show = "share", this.table = !1, this.bare = !1, this.showTotal = !1, this.showSummary = !1;
	}
	static styles = [
		u,
		...x,
		r`
    /* The ring around the active mark shows keyboard focus: CSS shows it, as :focus-visible matches. */
    .ring { display: none; }
    svg:has(.hit:focus-visible) > .ring { display: inline; }
    /* The ring and the legend beside it; the legend moves under the ring when the row has no room. */
    .body { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-chart-donut-gap, var(--bk-space-5)); min-width: 0; }
    .plot { flex: none; inline-size: min(100%, var(--bk-chart-donut-size)); aspect-ratio: 1; }
    .body bk-chart-legend { flex: 1 1 0; min-width: min(100%, max-content); }
    .body bk-chart-legend::part(list) { flex-direction: column; align-items: start; }
    .track { fill: var(--bk-track); }
    .centre {
      position: absolute; inset: 25%; display: grid; place-content: center; justify-items: center; text-align: center;
      min-width: 0; overflow-wrap: anywhere; pointer-events: none;
      font-size: var(--bk-chart-donut-value-size, var(--bk-type-h3)); font-weight: var(--bk-weight-semibold);
      line-height: var(--bk-line-height-heading); font-variant-numeric: tabular-nums; color: var(--bk-chart-value, var(--bk-text));
    }
    .centre-label {
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-regular); line-height: var(--bk-line-height-tight);
      color: var(--bk-chart-donut-label-color, var(--bk-text-muted));
    }
    :host([variant="pie"]) .centre { display: none; }
    @media (forced-colors: active) { .track { fill: Canvas; stroke: GrayText; } }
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
	share(e) {
		let t = this.total;
		return t ? Math.max(0, e) / t : 0;
	}
	partLabel(e) {
		let t = f(this.i18n.locale, "chartPart", {
			label: e.label,
			value: this.fmt(e.value),
			share: y(this.i18n.locale, this.share(e.value), 1)
		});
		return e.caption ? f(this.i18n.locale, "chartCategoryDetail", {
			category: t,
			detail: e.caption
		}) : t;
	}
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, this.parts.length - 1)));
	}
	segments() {
		let e = this.total;
		if (!e) return [];
		let t = 0, n = [];
		this.parts.forEach((r, i) => {
			if (r.value <= 0) return;
			let a = r.value / e;
			n.push({
				i,
				a0: t,
				a1: t + a * C,
				share: a,
				part: r,
				color: _(r, i),
				slot: l(r, i),
				rest: !1
			}), t += a * C;
		});
		let r = e - this.sum;
		return r > 0 && n.push({
			i: this.parts.length,
			a0: t,
			a1: C,
			share: r / e,
			part: {
				label: this.restLabel ?? "",
				value: r
			},
			color: "var(--bk-track)",
			slot: -1,
			rest: !0
		}), n;
	}
	reachable(e) {
		return e.filter((e) => !e.rest || this.restLabel);
	}
	geometry() {
		let e = this.chart.width, t = this.chart.height, n = Math.floor(Math.min(e, t) / 2) * 2, r = n / 2, i = Math.max(1, r - w), a = this.chart.extra, o = (e, t) => Math.round(Number.isFinite(e) ? e : t), s = this.variant === "pie" ? i : this.variant === "thin" ? Math.max(1, Math.min(i / 2, o(a["--bk-chart-donut-thin-width"], a["--bk-chart-segment-thin"]))) : Math.max(1, Math.min(i / 2, o(a["--bk-chart-donut-width"], a["--bk-chart-segment-tall"])));
		return {
			D: n,
			c: r,
			R: i,
			t: s,
			r: i - s
		};
	}
	shape(e, t, n = 0) {
		let { c: r, R: i, t: a, r: o } = this.geometry(), s = (t > 1 ? this.chart.specs.gap : 0) - 2 * n;
		return this.variant === "thin" ? function(e, t, n, r, i, a) {
			if (i - r >= C - 1e-9) return E(e, t - n, t + n);
			let o = (r + i) / 2, s = (i - r) / 2 - (a / 2 + n) / t;
			if (s <= 0) {
				let [r, i] = T(e, t, o).split(",").map(Number);
				return `M${r - n},${i}a${n},${n} 0 1 0 ${2 * n},0a${n},${n} 0 1 0 ${-2 * n},0Z`;
			}
			let c = o - s, b = o + s, u = t + n, v = t - n, f = +(2 * s > Math.PI);
			return `M${T(e, u, c)}A${u},${u} 0 ${f} 1 ${T(e, u, b)}A${n},${n} 0 0 1 ${T(e, v, b)}A${v},${v} 0 ${f} 0 ${T(e, v, c)}A${n},${n} 0 0 1 ${T(e, u, c)}Z`;
		}(r, i - a / 2, a / 2 + n, e.a0, e.a1, s) : D(r, this.variant === "pie" ? 0 : Math.max(0, o - n), i + n, e.a0, e.a1, s);
	}
	tooltip(e) {
		let t = this.i18n.locale, { c: n, R: r } = this.geometry(), i = (e.a0 + e.a1) / 2;
		return {
			title: e.part.label,
			rows: [
				{
					label: f(t, "chartShare"),
					value: y(t, e.share, 1),
					color: e.color,
					marker: "rect"
				},
				{
					label: f(t, "chartValue"),
					value: this.fmt(e.part.value)
				},
				...e.part.caption ? [{
					label: f(t, "chartDetail"),
					value: e.part.caption
				}] : []
			],
			x: n + r * Math.sin(i),
			y: n - r * Math.cos(i)
		};
	}
	async onKey(e) {
		let t = this.reachable(this.segments());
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
	renderCentre() {
		let { c: n, r } = this.geometry(), i = this.chart.width ? { inset: `${Math.round(n - r + this.chart.specs.clear)}px` } : {}, a = this.i18n.locale, o = this.parts.length ? this.showTotal ? e`<span>${this.fmt(this.sum)}</span><span class="centre-label">${f(a, "chartTotal")}</span>` : t : e`<span class="centre-label">${f(a, "chartNoData")}</span>`;
		return e`<div class="centre" part="centre" style=${s(i)}><slot>${o}</slot></div>`;
	}
	renderPlot() {
		if (!this.chart.width || !this.chart.height) return e`<div class="plot" part="plot">${this.renderCentre()}</div>`;
		let { D: r, c: i, R: a, t: o } = this.geometry(), c = this.chart.specs, b = this.i18n.locale, u = this.segments(), v = this.reachable(u), p = u.length, m = v.some((e) => e.i === this.active) ? this.active : v[0]?.i, y = this.variant === "thin", g = u.map((e) => e.rest ? n`<path class="track" d=${this.shape(e, p)}></path>` : n`<path class="mark ${this.hot === e.i ? "hot" : ""}" data-slot=${e.slot} style=${s({ "--_bk-chart-c": e.color })} d=${this.shape(e, p)}></path>`), _ = Math.max(o, c.hitMin), d = (e) => {
			let t = p === 1 ? e.a0 + C : e.a1;
			return y ? D(i, Math.max(0, a - o / 2 - _ / 2), a - o / 2 + _ / 2, e.a0, t, 0) : D(i, this.variant === "pie" ? 0 : a - o, a, e.a0, t, 0);
		}, l = v.map((e) => n`<path class="hit" data-i=${e.i} role="img" aria-label=${this.partLabel(e.part)} tabindex=${e.i === m ? 0 : -1}
      d=${d(e)}
      @pointerenter=${() => {
			this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @focus=${() => {
			this.active = e.i, this.hot = e.i, this.chart.showTooltip(this.tooltip(e));
		}}
      @blur=${() => {
			this.hot = -1, this.chart.hideTooltip();
		}}></path>`), x = v.find((e) => e.i === this.active), S = x ? n`<path class="ring" d=${this.shape(x, p, 3)}></path>` : t;
		return e`<div class="plot" part="plot">
      <svg width=${r} height=${r} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || f(b, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".hit:focus") || (this.hot = -1, this.chart.hideTooltip());
		}}>
        ${h()}
        ${p ? t : n`<path class="track" d=${E(i, this.variant === "pie" ? 0 : a - o, a)}></path>`}
        <g aria-hidden="true">${g}</g>
        <g>${l}</g>
        ${S}
      </svg>
      ${this.renderCentre()}
    </div>`;
	}
	namedParts() {
		let e = this.total - this.sum;
		return this.restLabel && e > 0 ? [...this.parts, {
			label: this.restLabel,
			value: e
		}] : this.parts;
	}
	tableModel() {
		let e = this.i18n.locale, t = this.namedParts(), n = t.some((e) => e.caption), r = [
			f(e, "chartCategory"),
			f(e, "chartValue"),
			f(e, "chartShare")
		];
		return {
			caption: this.heading || this.getAttribute("aria-label") || f(e, "chartData"),
			columns: n ? [...r, f(e, "chartDetail")] : r,
			rows: t.map((t) => {
				let r = [
					t.label,
					this.fmt(t.value),
					y(e, this.share(t.value), 1)
				];
				return n ? [...r, t.caption ?? ""] : r;
			})
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.parts;
		return e.length ? g(this.i18n.locale, this.heading || this.getAttribute("aria-label") || f(this.i18n.locale, "chartTotal"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => this.fmt(e ?? 0)) : "";
	}
	render() {
		let n = this.parts, r = this.i18n.locale, i = !this.bare && n.length ? e`<bk-chart-legend marker="rect" .items=${this.namedParts().map((e, t) => ({
			label: e.label,
			caption: e.caption,
			color: t < n.length ? _(e, t) : "var(--bk-track)",
			value: this.show === "amount" ? this.fmt(e.value) : m(r, this.share(e.value))
		}))}></bk-chart-legend>` : t;
		return d({
			locale: r,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: t,
			plot: e`<div class="body">${this.renderPlot()}${i}</div>`,
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
a("bk-chart-donut", O);
export { O as BkChartDonut };
