import { o as e, p as t, s as n, t as r, u as i } from "./chunks/define-DLAUWXzs.js";
import { t as a } from "./chunks/style-map-B46sQ5Yf.js";
import "./chunks/bk-icon-KeVg0loG.js";
import { t as o } from "./chunks/i18n-e4u4YGtv.js";
import { _ as s, t as c } from "./chunks/styles-BOJehZUz.js";
import { i as l, t as u } from "./chunks/i18n-D_G-3DrX.js";
import { a as d, r as f } from "./chunks/format-C0w17pfR.js";
import { t as p } from "./chunks/summary-CohUNsPz.js";
// dist/components/bk-chart-bar-list.js
l();
var m = class extends e {
	static properties = {
		data: { attribute: !1 },
		label: {},
		share: {
			type: Boolean,
			reflect: !0
		},
		total: { type: Number },
		max: { type: Number },
		density: { reflect: !0 },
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
	i18n = new o(this);
	constructor() {
		super(), this.data = [], this.share = !1, this.density = "default", this.showSummary = !1;
	}
	static styles = [
		c,
		s,
		t`
    :host {
      display: block; container-type: inline-size; min-width: 0;
      --_pad: var(--bk-row-pad-default);
      font-size: var(--bk-type-body); color: var(--bk-text);
    }
    :host([density="compact"]) { --_pad: var(--bk-row-pad-compact); }
    :host([density="comfortable"]) { --_pad: var(--bk-row-pad-comfortable); }
    /* One grid for all rows (subgrid), so the columns line up from row to row. */
    .table {
      display: grid; column-gap: var(--bk-chart-bar-list-gap, var(--bk-space-3));
      grid-template-columns: minmax(0, 1fr) var(--bk-chart-bar-list-bar-width, minmax(4rem, 10rem)) auto;
    }
    :host([share]) .table { grid-template-columns: minmax(0, 1fr) var(--bk-chart-bar-list-bar-width, minmax(4rem, 10rem)) auto auto; }
    .row {
      display: grid; grid-column: 1 / -1; grid-template-columns: subgrid; align-items: center;
      padding: var(--_pad) var(--bk-chart-bar-list-padding-inline, var(--bk-row-pad-inline));
    }
    .row.sr-only { position: absolute; }
    .bar-cell { display: block; }
    .row:not(.sr-only) + .row { border-block-start: var(--bk-chart-bar-list-divider, var(--bk-border-width) solid var(--bk-line)); }
    .head { padding-block: var(--bk-space-1); font-size: var(--bk-type-small); color: var(--bk-chart-bar-list-header-color, var(--bk-text-faint)); }
    .name { display: flex; align-items: center; gap: var(--bk-space-2); min-width: 0; }
    .text { display: grid; min-width: 0; }
    .name bk-icon { flex: none; --bk-icon-size: var(--bk-icon-sm); color: var(--_color, var(--bk-chart-bar-list-icon-color, var(--bk-text-muted))); }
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
    .fill { display: block; height: 100%; border-radius: inherit; background: var(--_color, var(--bk-chart-bar-list-bar-color, var(--bk-chart-1))); }
    .share, .value { text-align: end; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .share { font-size: var(--bk-type-small); color: var(--bk-chart-bar-list-share-color, var(--bk-text-muted)); }
    .value { font-weight: var(--bk-chart-bar-list-value-weight, var(--bk-weight-semibold)); }
    .head .share, .head .value { font-size: inherit; font-weight: inherit; color: inherit; }
    .summary { margin: var(--bk-chart-bar-list-summary-gap, var(--bk-space-2)) 0 0; font-size: var(--bk-type-small); color: var(--bk-chart-summary-color, var(--bk-text-muted)); line-height: var(--bk-leading-body); }
    .empty { grid-column: 1 / -1; padding: var(--_pad) var(--bk-chart-bar-list-padding-inline, var(--bk-row-pad-inline)); color: var(--bk-text-muted); }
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
		return e.display ?? d(this.i18n.locale, e.value, this.valueFormat);
	}
	summaryText(e) {
		if (this.summary !== void 0) return this.summary;
		let t = this.i18n.locale;
		return p(t, this.label || u(t, "chartData"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => d(t, e ?? 0, this.valueFormat));
	}
	render() {
		let e = this.rows, t = this.summaryText(e), r = e.reduce((e, t) => e + Math.max(0, t.value), 0), o = this.total ?? r, s = this.max ?? Math.max(0, ...e.map((e) => e.value)), c = this.i18n.locale, l = !!(this.labelHeader || this.barHeader || this.valueHeader || this.shareHeader), d = (e, t) => l ? e || i`<span class="sr-only">${t}</span>` : t;
		return i`<div class="table" part="table" role="table" aria-label=${this.label ?? n} aria-describedby=${t ? "summary" : n}>
      <div class="row ${l ? "head" : "sr-only"}" part="row" role="row">
        <span role="columnheader">${d(this.labelHeader, u(c, "chartCategory"))}</span>
        <span class="bar-cell" aria-hidden="true">${l ? this.barHeader ?? "" : n}</span>
        ${this.share ? i`<span class="share" role="columnheader">${d(this.shareHeader, u(c, "chartShare"))}</span>` : n}
        <span class="value" role="columnheader">${d(this.valueHeader, u(c, "chartValue"))}</span>
      </div>
      ${e.length ? e.map((e) => {
			let t = s > 0 ? Math.min(100, Math.max(0, e.value) / s * 100) : 0, r = e.href ? i`<a class="label" part="label" href=${e.href} title=${e.label}>${e.label}</a>` : i`<span class="label" part="label" title=${e.label}>${e.label}</span>`;
			return i`<div class="row" part="row" role="row" style=${a({ "--_color": e.color })}>
          <span class="name" role="cell">${e.icon ? i`<bk-icon name=${e.icon}></bk-icon>` : n}<span class="text">${r}
            ${e.description ? i`<span class="description" part="description" title=${e.description}>${e.description}</span>` : n}</span></span>
          <span class="bar-cell" aria-hidden="true"><span class="bar" part="bar"><span class="fill" part="fill" style=${a({ width: `${t}%` })}></span></span></span>
          ${this.share ? i`<span class="share" part="share" role="cell">${o > 0 && e.value > 0 ? f(c, e.value / o) : ""}</span>` : n}
          <span class="value" part="value" role="cell">${this.fmt(e)}</span>
        </div>`;
		}) : i`<div class="empty" role="row"><span role="cell">${u(c, "chartNoData")}</span></div>`}
    </div>
    ${t ? i`<p class=${this.showSummary ? "summary" : "sr-only"} id="summary" part=${this.showSummary ? "summary" : n}>${t}</p>` : n}`;
	}
};
r("bk-chart-bar-list", m);
export { m as BkChartBarList };
