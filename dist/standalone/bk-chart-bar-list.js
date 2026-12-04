import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/style-map-DYRK0EXY.js";
import "./chunks/bk-icon-BCRvRVO-.js";
import { t as a } from "./chunks/define-CPJ_o_GO.js";
import { t as o } from "./chunks/link-BLPs7s4s.js";
import { t as s } from "./chunks/i18n-CEhOMRwM.js";
import { t as c, x as l } from "./chunks/styles-Bz8F79EW.js";
import { r as u } from "./chunks/chart-tokens-55iQeinR.js";
import { t as d } from "./chunks/i18n-B0dVm2rb.js";
import { a as f, r as p } from "./chunks/format-DEwvmPPd.js";
import { t as m } from "./chunks/summary-CE4EU-HZ.js";
import "./chunks/description-DXoJ8atg.js";
// dist/components/bk-chart-bar-list.js
u();
var h = class extends r {
	static properties = {
		data: { attribute: !1 },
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
	i18n = new s(this);
	links = new o(this);
	constructor() {
		super(), this.data = [], this.share = !1, this.showSummary = !1;
	}
	static styles = [
		c,
		l,
		t`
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
		return e.display ?? f(this.i18n.locale, e.value, this.valueFormat);
	}
	summaryText(e) {
		if (this.summary !== void 0) return this.summary;
		let t = this.i18n.locale;
		return m(t, this.label || d(t, "chartData"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => f(t, e ?? 0, this.valueFormat));
	}
	render() {
		let t = this.rows, r = this.summaryText(t), a = t.reduce((e, t) => e + Math.max(0, t.value), 0), o = this.total ?? a, s = this.max ?? Math.max(0, ...t.map((e) => e.value)), c = this.i18n.locale, l = !!(this.labelHeader || this.barHeader || this.valueHeader || this.shareHeader), u = (t, n) => l ? t || e`<span class="sr-only">${n}</span>` : n;
		return e`<div class="table" part="table" role="table" aria-label=${this.label ?? n} aria-describedby=${r ? "summary" : n}>
      <div class="row ${l ? "head" : "sr-only"}" part="row" role="row">
        <span role="columnheader">${u(this.labelHeader, d(c, "chartCategory"))}</span>
        <span class="bar-cell" aria-hidden="true">${l ? this.barHeader ?? "" : n}</span>
        ${this.share ? e`<span class="share" role="columnheader">${u(this.shareHeader, d(c, "chartShare"))}</span>` : n}
        <span class="value" role="columnheader">${u(this.valueHeader, d(c, "chartValue"))}</span>
      </div>
      ${t.length ? t.map((t) => {
			let r = s > 0 ? Math.min(100, Math.max(0, t.value) / s * 100) : 0, a = t.href ? e`<a class="label" part="label" href=${this.links.href(t.href)} @click=${this.links.click} title=${t.label}>${t.label}</a>` : e`<span class="label" part="label" title=${t.label}>${t.label}</span>`;
			return e`<div class="row" part="row" role="row" style=${i({ "--_bk-chart-bar-list-color": t.color })}>
          <span class="name" role="cell">${t.icon ? e`<bk-icon name=${t.icon}></bk-icon>` : n}<span class="text">${a}
            ${t.description ? e`<span class="description" part="description" title=${t.description}>${t.description}</span>` : n}</span></span>
          <span class="bar-cell" aria-hidden="true"><span class="bar" part="bar"><span class="fill" part="fill" style=${i({ width: `${r}%` })}></span></span></span>
          ${this.share ? e`<span class="share" part="share" role="cell">${o > 0 && t.value > 0 ? p(c, t.value / o) : ""}</span>` : n}
          <span class="value" part="value" role="cell">${this.fmt(t)}</span>
        </div>`;
		}) : e`<div class="empty" role="row"><span role="cell">${d(c, "chartNoData")}</span></div>`}
    </div>
    ${r ? e`<p class=${this.showSummary ? "summary" : "sr-only"} id="summary" part=${this.showSummary ? "summary" : n}>${r}</p>` : n}`;
	}
};
a("bk-chart-bar-list", h);
export { h as BkChartBarList };
