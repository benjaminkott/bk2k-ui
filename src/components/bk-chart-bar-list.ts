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
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/description.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-bar-list.js";
import "#bk/i18n/parts/de/components/bk-chart-bar-list.js";
import "#bk/i18n/parts/load/components/bk-chart-bar-list.js";
// end of texts

export type { NavigateDetail } from "../internal/link.js";

adoptChartTokens();

export interface ChartBarListRow {
  /** Name of the row. */
  label: string;
  /** Second line under the name (what the row is, its count). */
  description?: string;
  value: number;
  /** Text for the value column instead of the formatted value ("<$0.01"). */
  display?: string;
  /** Icon before the name (a `<bk-icon>` name, also one registered with `registerIcons()`). */
  icon?: string;
  /** Colour of the bar and the icon of this row (any CSS colour; default --bk-chart-bar-list-bar-color). */
  color?: string;
  /** Makes the name a link (to the detail of the row). */
  href?: string;
}

/**
 * Ranked rows with a bar each. A row has a name (with an optional second line), a bar to the largest value,
 * the share of the total and the value.
 *
 * It answers "where does it go": cost by model, time by task, visits by page. The rows keep the
 * order of `data`. The app sorts them.
 *
 * ```html
 * <bk-chart-bar-list label="Cost by model" share value-format='{"style":"currency","currency":"USD"}'
 *   .data=${[{ label: "Large model", description: "Batch jobs", value: 970.61 }, { label: "Large model", description: "Interactive use", value: 491.37 }]}>
 * </bk-chart-bar-list>
 * ```
 *
 * `share` adds the share column (of `total`, default the sum of the values). The column heads
 * (`label-header`, `bar-header`, `value-header`) show when the app sets one of them. Without them, the
 * table has its heads for screen readers only. `max` sets the scale of the bars (default: the
 * largest value), so lists side by side are comparable. A row can have an `icon` before its name, its
 * own `color` for the bar and the icon (a series colour, the colour of a category) and an `href` that
 * makes its name a link. In a narrow container (below 28rem) the bar and
 * the share are hidden. The name and the value stay.
 *
 * It is a table for assistive technology (`label` names it). The bars are decoration. A one-line summary (highest and lowest
 * row) describes the table. `show-summary` shows it, and `summary` replaces it. This is content without a
 * surface. Put it in a `<bk-card>` or `<bk-surface>`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - The user makes a plain click on the link (primary button, no modifier key, no other `target`, no `download`). `detail.href` is the resolved address. The event bubbles, is composed and is cancelable. `preventDefault()` stops the browser, and the router of the app handles the click.
 * @tag bk-chart-bar-list
 * @csspart table - The table.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart row - A row (also the head row).
 * @csspart label - The name of a row.
 * @csspart description - The second line of a row.
 * @csspart bar - The track of a bar.
 * @csspart fill - The filled part of a bar.
 * @csspart share - The share cell.
 * @csspart value - The value cell.
 * @cssprop --bk-chart-bar-list-bar-color - Colour of the bars (default --bk-chart-1).
 * @cssprop --bk-chart-bar-list-track - Colour of the bar tracks (default --bk-track).
 * @cssprop --bk-chart-bar-list-bar-height - Height of a bar (default --bk-chart-segment-thin).
 * @cssprop --bk-chart-bar-list-bar-width - Width of the bar column, a grid track (default minmax(4rem, 10rem)).
 * @cssprop --bk-chart-bar-list-divider - Line between rows, a border value (default hairline --bk-line).
 * @cssprop --bk-chart-bar-list-gap - Space between the columns (default --bk-space-3).
 * @cssprop --bk-chart-bar-list-padding-inline - Space at the start and end of a row (default 0). The first and the last column line up with the content edge of the container, for example the heading of a card.
 * @cssprop --bk-chart-bar-list-label-color - Colour of the names (default --bk-text).
 * @cssprop --bk-chart-bar-list-label-weight - Weight of the names (default --bk-weight-medium).
 * @cssprop --bk-chart-bar-list-description-color - Colour of the second lines (default --bk-text-muted).
 * @cssprop --bk-chart-bar-list-share-color - Colour of the shares (default --bk-text-muted).
 * @cssprop --bk-chart-bar-list-value-weight - Weight of the values (default --bk-weight-semibold).
 * @cssprop --bk-chart-bar-list-icon-color - Colour of the row icons without a row `color` (default --bk-text-muted).
 * @cssprop --bk-chart-bar-list-header-color - Colour of the column heads (default --bk-text-faint).
 * @cssprop --bk-chart-bar-list-summary-gap - Space above the visible summary (default --bk-space-2).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 */
export class BkChartBarList extends BkElement {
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
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
  };

  /** The rows, in the order that the chart shows them. */
  declare data: ChartBarListRow[];
  /** Accessible name of the table. */
  declare label: string | undefined;
  /** Shows the share of the total in its own column. */
  declare share: boolean;
  /** The total that the shares refer to (default: the sum of the values). */
  declare total: number | undefined;
  /** The value of a full bar (default: the largest value). */
  declare max: number | undefined;
  /** Visible head of the name column. */
  declare labelHeader: string | undefined;
  /** Visible head of the bar column. */
  declare barHeader: string | undefined;
  /** Visible head of the share column (default with other heads: "Share"). */
  declare shareHeader: string | undefined;
  /** Visible head of the value column. */
  declare valueHeader: string | undefined;
  /** Intl.NumberFormat options for the values. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /** Replaces the generated one-line summary (the description of the table). */
  declare summary: string | undefined;
  /** Shows the summary under the table. */
  declare showSummary: boolean;

  private i18n = new LocalizeController(this);

  private links = new LinkController(this);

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

  private get rows(): ChartBarListRow[] {
    return (this.data ?? []).filter((r) => r && Number.isFinite(r.value));
  }

  private fmt(r: ChartBarListRow) {
    return r.display ?? formatValue(this.i18n.locale, r.value, this.valueFormat);
  }

  private summaryText(rows: ChartBarListRow[]): string {
    if (this.summary !== undefined) return this.summary;
    const locale = this.i18n.locale;
    return categorySummary(locale, this.label || chartT(locale, "chartData"), rows.map((r) => ({ name: r.label, value: r.value })),
      (v) => formatValue(locale, v ?? 0, this.valueFormat));
  }

  render() {
    const rows = this.rows;
    const summary = this.summaryText(rows);
    const sum = rows.reduce((a, r) => a + Math.max(0, r.value), 0);
    const whole = this.total ?? sum;
    const top = this.max ?? Math.max(0, ...rows.map((r) => r.value));
    const locale = this.i18n.locale;
    const heads = Boolean(this.labelHeader || this.barHeader || this.valueHeader || this.shareHeader);
    // Without visible heads the head row is for screen readers only; a missing head reads the default.
    const head = (text: string | undefined, fallback: string) => (!heads ? fallback : text || html`<span class="sr-only">${fallback}</span>`);
    return html`<div class="table" part="table" role="table" aria-label=${this.label ?? nothing} aria-describedby=${summary ? "summary" : nothing}>
      <div class="row ${heads ? "head" : "sr-only"}" part="row" role="row">
        <span role="columnheader">${head(this.labelHeader, chartT(locale, "chartCategory"))}</span>
        <span class="bar-cell" aria-hidden="true">${heads ? this.barHeader ?? "" : nothing}</span>
        ${this.share ? html`<span class="share" role="columnheader">${head(this.shareHeader, chartT(locale, "chartShare"))}</span>` : nothing}
        <span class="value" role="columnheader">${head(this.valueHeader, chartT(locale, "chartValue"))}</span>
      </div>
      ${rows.length ? rows.map((r) => {
        const width = top > 0 ? Math.min(100, (Math.max(0, r.value) / top) * 100) : 0;
        const label = r.href
          ? html`<a class="label" part="label" href=${this.links.href(r.href)} @click=${this.links.click} title=${r.label}>${r.label}</a>`
          : html`<span class="label" part="label" title=${r.label}>${r.label}</span>`;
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

declare global {
  interface HTMLElementTagNameMap { "bk-chart-bar-list": BkChartBarList; }
}
