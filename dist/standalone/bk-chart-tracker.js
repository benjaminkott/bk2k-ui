import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/guard-D9sIvZbg.js";
import { K as e, Y as t, _, c, ct as i, it as p, t as o, tt as s } from "./chunks/base-BmP-RTiA.js";
import { a } from "./chunks/common-CB91Ehn2.js";
import { T as l } from "./chunks/look-DOEVNJBy.js";
import { t as u } from "./chunks/i18n-mkIVIZ0d.js";
import { S as f } from "./chunks/parts-Ck7O1K0a.js";
import { d, r, t as m } from "./chunks/frame-UCRlEW2H.js";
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
}), l();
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
}, n = class extends t {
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
	i18n = new o(this);
	chart = new m(this);
	active = 0;
	constructor() {
		super(), this.data = [], this.showSummary = !1, this.table = !1, this.bare = !1;
	}
	static styles = [
		_,
		...r,
		i`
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
		let t = this.renderRoot.querySelector(`.cell[data-i="${e}"]`), _ = this.data[e];
		t && _ && this.chart.showTooltip({
			title: _.label,
			rows: [{
				label: _.detail ?? "",
				value: this.status(_.status),
				color: `var(--bk-chart-tracker-${_.status}, var(--bk-${_.status === "neutral" ? "chart-other" : _.status + "-solid"}))`,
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
		let _ = getComputedStyle(this).direction === "rtl", c = this.active;
		switch (e.key) {
			case "ArrowRight":
				c += _ ? -1 : 1;
				break;
			case "ArrowLeft":
				c += _ ? 1 : -1;
				break;
			case "Home":
				c = 0;
				break;
			case "End":
				c = t - 1;
				break;
			case "Escape":
				this.chart.hideTooltip();
				return;
			default: return;
		}
		e.preventDefault(), c = Math.max(0, Math.min(t - 1, c)), this.active = c, this.requestUpdate(), await this.updateComplete, this.renderRoot.querySelector(`.cell[data-i="${c}"]`)?.focus();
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
		let _ = t.filter((e) => e.status === "success").length;
		return u(e, "chartSummaryTracker", {
			label: this.heading || u(e, "chartData"),
			count: this.data.length,
			status: this.status("success"),
			share: f(e, t.length ? _ / t.length : 0, 1),
			latest: this.status(this.data[this.data.length - 1].status)
		});
	}
	renderPlot() {
		let e = this.i18n.locale, t = this.ring ? this.active : -1;
		return p`<div class="plot" part="plot" role="group" aria-label=${this.heading || u(e, "chartData")} @keydown=${this.onKey} @pointerleave=${() => {
			this.renderRoot.querySelector(".cell:focus") || this.chart.hideTooltip();
		}}>
      ${this.data.map((e, _) => p`<div class="cell ${t === _ ? "hot" : ""}" part="cell" data-i=${_} data-status=${h.includes(e.status) ? e.status : "neutral"} role="img"
        aria-label=${this.cellLabel(e)} tabindex=${_ === this.active ? 0 : -1}
        @pointerenter=${() => this.show(_)} @focus=${(e) => this.onFocus(e, _)} @blur=${() => {
			this.ring = !1, this.chart.hideTooltip();
		}}></div>`)}
    </div>
    ${this.startLabel || this.endLabel ? p`<div class="edges" part="edges"><span>${this.startLabel}</span><span>${this.endLabel}</span></div>` : s}`;
	}
	render() {
		let e = this.i18n.locale, t = h.filter((e) => this.data.some((t) => t.status === e)), _ = t.length >= 2 ? p`<bk-chart-legend .items=${t.map((e) => ({
			label: this.status(e),
			color: `var(--bk-chart-tracker-${e}, var(--bk-${e === "neutral" ? "chart-other" : e + "-solid"}))`
		}))}></bk-chart-legend>` : s;
		return d({
			locale: e,
			heading: this.heading,
			level: this.level,
			description: this.description,
			bare: this.bare,
			table: this.table,
			onToggle: () => {
				this.table = !this.table, this.chart.hideTooltip();
			},
			legend: _,
			plot: this.renderPlot(),
			model: this.chart.keep("table", () => this.tableModel()),
			tooltip: this.chart.renderTooltip(),
			label: this.getAttribute("aria-label") ?? void 0,
			summary: this.chart.keep("summary", () => this.summaryText()),
			showSummary: this.showSummary
		});
	}
};
e("bk-chart-tracker", n);
export { n as BkChartTracker };
