import "./chunks/directive-CwRgozUW.js";
import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/intl-B_XMJ9rF.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-DhzMfPbw.js";
import { t as i } from "./chunks/style-map-B97Ikipr.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import { t as a } from "./chunks/define-CYsaBO-m.js";
import { t as o } from "./chunks/link--LWXu_Hm.js";
import { c as s, l as c, t as l } from "./chunks/i18n-BrtEqEf8.js";
import { C as u, t as d } from "./chunks/styles-QZza-cKi.js";
import { r as f } from "./chunks/chart-tokens-YxpjTc_x.js";
import { t as p } from "./chunks/i18n-BzMHtA89.js";
import { i as m, n as h } from "./chunks/format-DjKywGc7.js";
import { t as g } from "./chunks/summary-uOCqy5dW.js";
import "./chunks/description-DXoJ8atg.js";
// dist/components/bk-chart-bar-list.js
c("en", "components/bk-chart-bar-list", {
	chartCategory: "Category",
	chartData: "Chart data",
	chartNoData: "No data",
	chartShare: "Share",
	chartValue: "Value",
	share: "Share",
	table: "Table"
}), s("components/bk-chart-bar-list", { de: () => import("./chunks/bk-chart-bar-list-DK4L_j18.js") }), f();
var _ = class extends n {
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
	i18n = new l(this);
	links = new o(this);
	constructor() {
		super(), this.data = [], this.share = !1, this.showSummary = !1;
	}
	static styles = [
		d,
		u,
		r`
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
		return e.display ?? m(this.i18n.locale, e.value, this.valueFormat);
	}
	summaryText(e) {
		if (this.summary !== void 0) return this.summary;
		let t = this.i18n.locale;
		return g(t, this.label || p(t, "chartData"), e.map((e) => ({
			name: e.label,
			value: e.value
		})), (e) => m(t, e ?? 0, this.valueFormat));
	}
	render() {
		let n = this.rows, r = this.summaryText(n), a = n.reduce((e, t) => e + Math.max(0, t.value), 0), o = this.total ?? a, s = this.max ?? Math.max(0, ...n.map((e) => e.value)), c = this.i18n.locale, l = !!(this.labelHeader || this.barHeader || this.valueHeader || this.shareHeader), u = (t, n) => l ? t || e`<span class="sr-only">${n}</span>` : n;
		return e`<div class="table" part="table" role="table" aria-label=${this.label ?? t} aria-describedby=${r ? "summary" : t}>
      <div class="row ${l ? "head" : "sr-only"}" part="row" role="row">
        <span role="columnheader">${u(this.labelHeader, p(c, "chartCategory"))}</span>
        <span class="bar-cell" aria-hidden="true">${l ? this.barHeader ?? "" : t}</span>
        ${this.share ? e`<span class="share" role="columnheader">${u(this.shareHeader, p(c, "chartShare"))}</span>` : t}
        <span class="value" role="columnheader">${u(this.valueHeader, p(c, "chartValue"))}</span>
      </div>
      ${n.length ? n.map((n) => {
			let r = s > 0 ? Math.min(100, Math.max(0, n.value) / s * 100) : 0, a = n.href ? e`<a class="label" part="label" href=${this.links.href(n.href)} @click=${this.links.click} title=${n.label}>${n.label}</a>` : e`<span class="label" part="label" title=${n.label}>${n.label}</span>`;
			return e`<div class="row" part="row" role="row" style=${i({ "--_bk-chart-bar-list-color": n.color })}>
          <span class="name" role="cell">${n.icon ? e`<bk-icon name=${n.icon}></bk-icon>` : t}<span class="text">${a}
            ${n.description ? e`<span class="description" part="description" title=${n.description}>${n.description}</span>` : t}</span></span>
          <span class="bar-cell" aria-hidden="true"><span class="bar" part="bar"><span class="fill" part="fill" style=${i({ width: `${r}%` })}></span></span></span>
          ${this.share ? e`<span class="share" part="share" role="cell">${o > 0 && n.value > 0 ? h(c, n.value / o) : ""}</span>` : t}
          <span class="value" part="value" role="cell">${this.fmt(n)}</span>
        </div>`;
		}) : e`<div class="empty" role="row"><span role="cell">${p(c, "chartNoData")}</span></div>`}
    </div>
    ${r ? e`<p class=${this.showSummary ? "summary" : "sr-only"} id="summary" part=${this.showSummary ? "summary" : t}>${r}</p>` : t}`;
	}
};
a("bk-chart-bar-list", _);
export { _ as BkChartBarList };
