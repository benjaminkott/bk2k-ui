import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/parts-Dij-JSZL.js";
import { K as e, Y as o, _, c, ct as m, it as l, t, tt as d, z as r } from "./chunks/base-s3v2ML2a.js";
import { a, t as u } from "./chunks/common-_JV9Pund.js";
import { s } from "./chunks/state-C5jUTwtS.js";
import { T as f } from "./chunks/look-DOEVNJBy.js";
import { t as p } from "./chunks/i18n-yWptGl5P.js";
import { i, n } from "./chunks/format-C8ofRLEE.js";
import { t as g } from "./chunks/summary-CE_wqjc9.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/components/bk-chart-bar-list.js
c("en", "components/bk-chart-bar-list", {
	chartCategory: "Category",
	chartData: "Chart data",
	chartNoData: "No data",
	chartShare: "Share",
	chartValue: "Value",
	share: "Share",
	table: "Table"
}), f();
var h = class extends o {
	static properties = {
		data: {
			attribute: !1,
			hasChanged: a
		},
		label: {},
		share: {
			type: Boolean,
			reflect: !0
		},
		total: { type: Number },
		max: { type: Number },
		labelHeader: { attribute: "label-header" },
		barHeader: { attribute: "bar-header" },
		shareHeader: { attribute: "share-header" },
		valueHeader: { attribute: "value-header" },
		valueFormat: {
			attribute: "value-format",
			type: Object
		},
		summary: {},
		showSummary: {
			attribute: "show-summary",
			type: Boolean,
			reflect: !0
		}
	};
	i18n = new t(this);
	links = new s(this);
	constructor() {
		super(), this.data = [], this.share = !1, this.showSummary = !1;
	}
	static styles = [
		_,
		r,
		m`
    :host {
      display: block; container-type: inline-size; min-width: 0;
      --_bk-chart-bar-list-pad: var(--bk-row-pad);
      font-size: var(--bk-type-body); color: var(--bk-text);
    }
    /* One grid for all rows (subgrid), so the columns line up from row to row. */
    .table {
      display: grid; column-gap: var(--bk-chart-bar-list-gap, var(--bk-space-3));
      grid-template-columns: minmax(0, 1fr) var(--bk-chart-bar-list-bar-width, minmax(4rem, 10rem)) auto;
    }
    :host([share]) .table { grid-template-columns: minmax(0, 1fr) var(--bk-chart-bar-list-bar-width, minmax(4rem, 10rem)) auto auto; }
    .row {
      display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center;
      padding: var(--_bk-chart-bar-list-pad) var(--bk-chart-bar-list-padding-inline, 0);
    }
    .row.sr-only { position: absolute; }
    .bar-cell { display: block; }
    .row:not(.sr-only) + .row { border-block-start: var(--bk-chart-bar-list-divider, var(--bk-border-width) solid var(--bk-line)); }
    .head { padding-block: var(--bk-space-1); font-size: var(--bk-type-small); color: var(--bk-chart-bar-list-header-color, var(--bk-text-faint)); }
    .name { display: flex; align-items: center; gap: var(--bk-space-2); min-width: 0; }
    .text { display: grid; min-width: 0; }
    .name bk-icon { flex: none; --bk-icon-size: var(--bk-icon-sm); color: var(--_bk-chart-bar-list-color, var(--bk-chart-bar-list-icon-color, var(--bk-text-muted))); }
    a.label { color: inherit; text-decoration: none; border-radius: var(--bk-radius-xs); }
    @media (hover: hover) { a.label:hover { text-decoration: underline; } }
    a.label:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .label, .description { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .label { color: var(--bk-chart-bar-list-label-color, var(--bk-text)); font-weight: var(--bk-chart-bar-list-label-weight, var(--bk-weight-medium)); }
    .description { font-size: var(--bk-type-small); color: var(--bk-chart-bar-list-description-color, var(--bk-text-muted)); }
    .bar {
      display: block; height: var(--bk-chart-bar-list-bar-height, var(--bk-chart-segment-thin)); border-radius: var(--bk-radius-full);
      background: var(--bk-chart-bar-list-track, var(--bk-track)); overflow: hidden;
    }
    .fill { display: block; height: 100%; border-radius: inherit; background: var(--_bk-chart-bar-list-color, var(--bk-chart-bar-list-bar-color, var(--bk-chart-1))); }
    .share, .value { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .share { font-size: var(--bk-type-small); color: var(--bk-chart-bar-list-share-color, var(--bk-text-muted)); }
    .value { font-weight: var(--bk-chart-bar-list-value-weight, var(--bk-weight-semibold)); }
    .head .share, .head .value { font-size: inherit; font-weight: inherit; color: inherit; }
    .summary { margin: var(--bk-chart-bar-list-summary-gap, var(--bk-space-2)) 0 0; font-size: var(--bk-type-small); color: var(--bk-chart-summary-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
    .empty { grid-column: 1 / -1; padding: var(--_bk-chart-bar-list-pad) var(--bk-chart-bar-list-padding-inline, 0); color: var(--bk-text-muted); }
    /* Narrow: name and value stay, bar and share give way (thresholds can't be tokens). */
    @container (max-width: 28rem) {
      .table, :host([share]) .table { grid-template-columns: minmax(0, 1fr) auto; }
      .bar-cell, .share { display: none; }
    }
    @media (forced-colors: active) {
      .bar { border: var(--bk-border-width) solid CanvasText; }
      .fill { background: CanvasText; }
    }
  `
	];
	get rows() {
		return (this.data ?? []).filter((e) => e && Number.isFinite(e.value));
	}
	fmt(e) {
		return e.display ?? i(this.i18n.locale, e.value, this.valueFormat);
	}
	summaryText(e) {
		if (this.summary !== void 0) return this.summary;
		let o = this.i18n.locale;
		return g(o, this.label || p(o, "chartData"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => i(o, e ?? 0, this.valueFormat));
	}
	render() {
		let e = this.rows, o = this.summaryText(e), _ = e.reduce((e, o) => e + Math.max(0, o.value), 0), c = this.total ?? _, m = this.max ?? Math.max(0, ...e.map((e) => e.value)), t = this.i18n.locale, r = !!(this.labelHeader || this.barHeader || this.valueHeader || this.shareHeader), a = (e, o) => r ? e || l`<span class="sr-only">${o}</span>` : o;
		return l`<div class="table" part="table" role="table" aria-label=${this.label ?? d} aria-describedby=${o ? "summary" : d}>
      <div class="row ${r ? "head" : "sr-only"}" part="row" role="row">
        <span role="columnheader">${a(this.labelHeader, p(t, "chartCategory"))}</span>
        <span class="bar-cell" aria-hidden="true">${r ? this.barHeader ?? "" : d}</span>
        ${this.share ? l`<span class="share" role="columnheader">${a(this.shareHeader, p(t, "chartShare"))}</span>` : d}
        <span class="value" role="columnheader">${a(this.valueHeader, p(t, "chartValue"))}</span>
      </div>
      ${e.length ? e.map((e) => {
			let o = m > 0 ? Math.min(100, Math.max(0, e.value) / m * 100) : 0, _ = e.href ? l`<a class="label" part="label" href=${this.links.href(e.href)} @click=${this.links.click} title=${e.label}>${e.label}</a>` : l`<span class="label" part="label" title=${e.label}>${e.label}</span>`;
			return l`<div class="row" part="row" role="row" style=${u({ "--_bk-chart-bar-list-color": e.color })}>
          <span class="name" role="cell">${e.icon ? l`<bk-icon name=${e.icon}></bk-icon>` : d}<span class="text">${_}
            ${e.description ? l`<span class="description" part="description" title=${e.description}>${e.description}</span>` : d}</span></span>
          <span class="bar-cell" aria-hidden="true"><span class="bar" part="bar"><span class="fill" part="fill" style=${u({ width: `${o}%` })}></span></span></span>
          ${this.share ? l`<span class="share" part="share" role="cell">${c > 0 && e.value > 0 ? n(t, e.value / c) : ""}</span>` : d}
          <span class="value" part="value" role="cell">${this.fmt(e)}</span>
        </div>`;
		}) : l`<div class="empty" role="row"><span role="cell">${p(t, "chartNoData")}</span></div>`}
    </div>
    ${o ? l`<p class=${this.showSummary ? "summary" : "sr-only"} id="summary" part=${this.showSummary ? "summary" : d}>${o}</p>` : d}`;
	}
};
e("bk-chart-bar-list", h);
export { h as BkChartBarList };
