import "./chunks/tokens-B-dk20vn.js";
import "./chunks/resolve-length-CwcuUiH_.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/guard-Cd8hr6Ei.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/events-CslF_ewR.js";
import { a as e, n as t, u as n } from "./chunks/lit-CE6ENMV5.js";
import { i, t as l } from "./chunks/define-DhPnT8na.js";
import { t as a } from "./chunks/same-data-Cn9XjJGn.js";
import { c, t as s } from "./chunks/i18n-CZhU98gG.js";
import { t as o } from "./chunks/styles-BzahBZEO.js";
import { r } from "./chunks/chart-tokens-Dj0XLP24.js";
import { t as u } from "./chunks/i18n-oKbGCBne.js";
import { i as f } from "./chunks/intl-B_XMJ9rF.js";
import { d, r as p, t as m } from "./chunks/frame-BKAD5AnG.js";
import "./bk-chart-legend.js";
// dist/components/bk-chart-tracker.js
c("en", "components/bk-chart-tracker", {
	chartCategory: "Category",
	chartCell: "{label}, {status}",
	chartData: "Chart data",
	chartDetail: "Detail",
	chartStatus: "Status",
	chartStatusDanger: "Failure",
	chartStatusNeutral: "No data",
	chartStatusSuccess: "Success",
	chartStatusWarning: "Warning",
	chartSummaryTracker: {
		one: "{label}: one entry, {status}.",
		other: "{label}: {share} {status} in {count} entries. Latest: {latest}.",
		by: "count"
	},
	table: "Table"
}), r();
var h = [
	"success",
	"warning",
	"danger",
	"neutral"
], g = {
	success: "chartStatusSuccess",
	warning: "chartStatusWarning",
	danger: "chartStatusDanger",
	neutral: "chartStatusNeutral"
}, _ = class extends i {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
		},
		startLabel: { attribute: "start-label" },
		endLabel: { attribute: "end-label" },
		heading: {},
		level: { type: Number },
		description: {},
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		},
		table: {
			type: Boolean,
			reflect: !0
		},
		bare: {
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new s(this);
	chart = new m(this);
	active = 0;
	constructor() {
		super(), this.data = [], this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [
		o,
		...p,
		n`
    .plot { display: flex; align-items: flex-end; gap: var(--bk-chart-surface-gap); height: var(--bk-chart-tracker-height, var(--bk-space-8)); }
    .cell {
      flex: 1 1 0; min-width: 0; outline: none; border-radius: var(--bk-radius-xs);
      height: calc(var(--_bk-chart-tracker-h) * 100%); background: var(--_bk-chart-c); transition: background var(--bk-duration-fast);
    }
    .cell:hover, .cell.hot { background: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
    .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .cell[data-status="success"] { --_bk-chart-c: var(--bk-chart-tracker-success, var(--bk-success-solid)); --_bk-chart-tracker-h: 1; }
    .cell[data-status="warning"] { --_bk-chart-c: var(--bk-chart-tracker-warning, var(--bk-warning-solid)); --_bk-chart-tracker-h: 0.75; }
    .cell[data-status="danger"] { --_bk-chart-c: var(--bk-chart-tracker-danger, var(--bk-danger-solid)); --_bk-chart-tracker-h: 0.5; }
    .cell[data-status="neutral"] { --_bk-chart-c: var(--bk-chart-tracker-neutral, var(--bk-chart-other)); --_bk-chart-tracker-h: 1; }
    .edges { display: flex; justify-content: space-between; gap: var(--bk-space-3); font-size: var(--bk-chart-label-size); color: var(--bk-chart-label); }
    @media (prefers-reduced-motion: reduce) { .cell { transition: none; } }
    @media (forced-colors: active) {
      .cell { background: CanvasText; border: var(--bk-border-width) solid CanvasText; }
      .cell:hover, .cell.hot { background: Highlight; }
      .cell[data-status="warning"] { background: repeating-linear-gradient(135deg, CanvasText 0 2px, Canvas 2px 4px); }
      .cell[data-status="danger"] { background: Canvas; border-width: calc(var(--bk-border-width) * 2); }
      .cell[data-status="neutral"] { background: Canvas; border-style: dashed; border-color: GrayText; }
    }
  `
	];
	willUpdate(e) {
		e.has("data") && (this.active = Math.min(this.active, Math.max(0, (this.data?.length ?? 0) - 1)));
	}
	status(e) {
		return u(this.i18n.locale, g[e] ?? g.neutral);
	}
	cellLabel(e) {
		let t = u(this.i18n.locale, "chartCell", {
			label: e.label,
			status: this.status(e.status)
		});
		return e.detail ? `${t}. ${e.detail}` : t;
	}
	show(e) {
		let t = this.renderRoot.querySelector(`.cell[data-i="${e}"]`), n = this.data[e];
		t && n && this.chart.showTooltip({
			title: n.label,
			rows: [{
				label: n.detail ?? "",
				value: this.status(n.status),
				color: `var(--bk-chart-tracker-${n.status}, var(--bk-${n.status === "neutral" ? "chart-other" : n.status + "-solid"}))`,
				marker: "rect"
			}],
			x: t.offsetLeft + t.offsetWidth / 2,
			y: t.offsetTop
		});
	}
	ring = !1;
	onFocus(e, t) {
		this.active = t, this.ring = e.target.matches(":focus-visible"), this.show(t);
	}
	async onKey(e) {
		let t = this.data.length;
		if (!t) return;
		let n = getComputedStyle(this).direction === "rtl", i = this.active;
		switch (e.key) {
			case "ArrowRight":
				i += n ? -1 : 1;
				break;
			case "ArrowLeft":
				i += n ? 1 : -1;
				break;
			case "Home":
				i = 0;
				break;
			case "End":
				i = t - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), i = Math.max(0, Math.min(t - 1, i)), this.active = i, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cell[data-i="${i}"]`)?.focus();
	}
	tableModel() {
		let e = this.i18n.locale, t = this.data.some((e) => e.detail);
		return {
			caption: this.heading || u(e, "chartData"),
			columns: [
				u(e, "chartCategory"),
				u(e, "chartStatus"),
				...t ? [u(e, "chartDetail")] : []
			],
			rows: this.data.map((e) => [
				e.label,
				this.status(e.status),
				...t ? [e.detail ?? ""] : []
			])
		};
	}
	summaryText() {
		if (this.summary !== void 0) return this.summary;
		let e = this.i18n.locale, t = this.data.filter((e) => e.status !== "neutral");
		if (!this.data.length) return "";
		let n = t.filter((e) => e.status === "success").length;
		return u(e, "chartSummaryTracker", {
			label: this.heading || u(e, "chartData"),
			count: this.data.length,
			status: this.status("success"),
			share: f(e, t.length ? n / t.length : 0, 1),
			latest: this.status(this.data[this.data.length - 1].status)
		});
	}
	renderPlot() {
		let n = this.i18n.locale, i = this.ring ? this.active : -1;
		return e`<div class="plot" part="plot" role="group" aria-label=${this.heading || u(n, "chartData")} @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".cell:focus") || this.chart.hideTooltip();
		}}>
      ${this.data.map((t, n) => e`<div class="cell ${i === n ? "hot" : ""}" part="cell" data-i=${n} data-status=${h.includes(t.status) ? t.status : "neutral"} role="img"
        aria-label=${this.cellLabel(t)} tabindex=${n === this.active ? 0 : -1}
        @pointerenter=${() => this.show(n)} @focus=${(e) => this.onFocus(e, n)} @blur=${() => {
			this.ring = !1, this.chart.hideTooltip();
		}}></div>`)}
    </div>
    ${this.startLabel || this.endLabel ? e`<div class="edges" part="edges"><span>${this.startLabel}</span><span>${this.endLabel}</span></div>` : t}`;
	}
	render() {
		let n = this.i18n.locale, i = h.filter((e) => this.data.some((t) => t.status === e)), l = i.length >= 2 ? e`<bk-chart-legend .items=${i.map((e) => ({
			label: this.status(e),
			color: `var(--bk-chart-tracker-${e}, var(--bk-${e === "neutral" ? "chart-other" : e + "-solid"}))`
		}))}></bk-chart-legend>` : t;
		return d({
			locale: n,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: l,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
l("bk-chart-tracker", _);
export { _ as BkChartTracker };
