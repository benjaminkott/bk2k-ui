import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import "./bk-icon.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatShare, formatValue } from "../charts/format.js";
import { categorySummary } from "../charts/summary.js";
import "../icons/set/description.js";
import "#bk/i18n/parts/en/components/bk-chart-bar-list.js";
import "#bk/i18n/parts/de/components/bk-chart-bar-list.js";
adoptChartTokens();
class BkChartBarList extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    label: {},
    share: { type: Boolean, reflect: true },
    total: { type: Number },
    max: { type: Number },
    labelHeader: { attribute: "label-header" },
    barHeader: { attribute: "bar-header" },
    shareHeader: { attribute: "share-header" },
    valueHeader: { attribute: "value-header" },
    valueFormat: { attribute: "value-format", type: Object },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  links = new LinkController(this);
  constructor() {
    super();
    this.data = [];
    this.share = false;
    this.showSummary = false;
  }
  static styles = [base, srOnly, css`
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
  `];
  get rows() {
    return (this.data ?? []).filter((r) => r && Number.isFinite(r.value));
  }
  fmt(r) {
    return r.display ?? formatValue(this.i18n.locale, r.value, this.valueFormat);
  }
  summaryText(rows) {
    if (this.summary !== void 0)
      return this.summary;
    const locale = this.i18n.locale;
    return categorySummary(locale, this.label || chartT(locale, "chartData"), rows.map((r) => ({ name: r.label, value: r.value })), (v) => formatValue(locale, v ?? 0, this.valueFormat));
  }
  render() {
    const rows = this.rows;
    const summary = this.summaryText(rows);
    const sum = rows.reduce((a, r) => a + Math.max(0, r.value), 0);
    const whole = this.total ?? sum;
    const top = this.max ?? Math.max(0, ...rows.map((r) => r.value));
    const locale = this.i18n.locale;
    const heads = Boolean(this.labelHeader || this.barHeader || this.valueHeader || this.shareHeader);
    const head = (text, fallback) => !heads ? fallback : text || html`<span class="sr-only">${fallback}</span>`;
    return html`<div class="table" part="table" role="table" aria-label=${this.label ?? nothing} aria-describedby=${summary ? "summary" : nothing}>
      <div class="row ${heads ? "head" : "sr-only"}" part="row" role="row">
        <span role="columnheader">${head(this.labelHeader, chartT(locale, "chartCategory"))}</span>
        <span class="bar-cell" aria-hidden="true">${heads ? this.barHeader ?? "" : nothing}</span>
        ${this.share ? html`<span class="share" role="columnheader">${head(this.shareHeader, chartT(locale, "chartShare"))}</span>` : nothing}
        <span class="value" role="columnheader">${head(this.valueHeader, chartT(locale, "chartValue"))}</span>
      </div>
      ${rows.length ? rows.map((r) => {
      const width = top > 0 ? Math.min(100, Math.max(0, r.value) / top * 100) : 0;
      const label = r.href ? html`<a class="label" part="label" href=${this.links.href(r.href)} @click=${this.links.click} title=${r.label}>${r.label}</a>` : html`<span class="label" part="label" title=${r.label}>${r.label}</span>`;
      return html`<div class="row" part="row" role="row" style=${styleMap({ "--_bk-chart-bar-list-color": r.color })}>
          <span class="name" role="cell">${r.icon ? html`<bk-icon name=${r.icon}></bk-icon>` : nothing}<span class="text">${label}
            ${r.description ? html`<span class="description" part="description" title=${r.description}>${r.description}</span>` : nothing}</span></span>
          <span class="bar-cell" aria-hidden="true"><span class="bar" part="bar"><span class="fill" part="fill" style=${styleMap({ width: `${width}%` })}></span></span></span>
          ${this.share ? html`<span class="share" part="share" role="cell">${whole > 0 && r.value > 0 ? formatShare(locale, r.value / whole) : ""}</span>` : nothing}
          <span class="value" part="value" role="cell">${this.fmt(r)}</span>
        </div>`;
    }) : html`<div class="empty" role="row"><span role="cell">${chartT(locale, "chartNoData")}</span></div>`}
    </div>
    ${summary ? html`<p class=${this.showSummary ? "summary" : "sr-only"} id="summary" part=${this.showSummary ? "summary" : nothing}>${summary}</p>` : nothing}`;
  }
}
define("bk-chart-bar-list", BkChartBarList);
export {
  BkChartBarList
};
//# sourceMappingURL=bk-chart-bar-list.js.map
