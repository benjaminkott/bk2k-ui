import { css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { emitDetail } from "../internal/events.js";
import { LinkController } from "../internal/link.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { resolveFields, fieldLabel, fieldValue, tooltipFieldsConverter, type ChartField } from "../charts/fields.js";
import { axisFormatter, formatTime, formatValue } from "../charts/format.js";
import { formatPercent } from "../internal/intl.js";
import { bandScale, linearScale, niceStep, niceTicks, type Ticks } from "../charts/scale.js";
import { Brush } from "../charts/brush.js";
import { markExtent, markStyles, marksSummary, readMarks, renderMarks } from "../charts/marks.js";
import { categorySummary, changeText } from "../charts/summary.js";
import {
  ChartController, barPath, chartStyles, fitText, inferSeries, measureText, num, renderEmptyPlot, renderFrame, seriesColor, seriesSlot,
  textureDefs,
  type ChartRow, type ChartSeries, type TableModel, type TooltipModel,
} from "../charts/frame.js";
import "./bk-chart-legend.js";
import type { ChartLegendItem } from "./bk-chart-legend.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-bar.js";
import "#bk/i18n/parts/de/components/bk-chart-bar.js";
import "#bk/i18n/parts/load/components/bk-chart-bar.js";
// end of texts

adoptChartTokens();

export type { ChartRow, ChartSeries } from "../charts/frame.js";
export type { NavigateDetail } from "../internal/link.js";

/**
 * The detail of the `select` event. A `selectable` chart sets the first and last category of the range (null after a
 * reset). A `clickable` chart sets the chosen category in `category` and `index`, and the same category in `from` and `to`.
 */
export interface ChartBarSelectDetail {
  from: unknown;
  to: unknown;
  fromIndex: number;
  toIndex: number;
  /** With `clickable`: the category that the user chooses (the value of the `x` field). */
  category?: unknown;
  /** With `clickable`: the index of the chosen category in `data`. */
  index?: number;
}

interface Bar {
  i: number; j: number;
  value: number | null;
  /** Share of the category total (percent mode). */
  share: number;
  path: string;
  /** Mark box (for the focus ring and the anchor of the tooltip). */
  x: number; y: number; w: number; h: number;
  /** Hit box. */
  hx: number; hy: number; hw: number; hh: number;
  /** Data end point (anchor of the tooltip). */
  ax: number; ay: number;
  /** The outline of a bar without a value (empty without one). */
  stub: string;
  /** A point of a line series (`type: "line"`): the box is its dot. */
  line?: boolean;
}

/**
 * Round ticks for the end axis that stand on the gridlines of the start axis: the same number of intervals and zero at
 * the same place. Null when the values do not fit that frame (a negative value where the start axis has no room below zero).
 */
function alignedTicks(start: Ticks, lo: number, hi: number): Ticks | null {
  const m = Math.round((start.max - start.min) / start.step);
  const z = Math.round(-start.min / start.step);
  lo = Math.min(0, lo);
  hi = Math.max(0, hi);
  if ((hi > 0 && m - z <= 0) || (lo < 0 && z <= 0)) return null;
  const raw = Math.max(hi > 0 ? hi / (m - z) : 0, lo < 0 ? -lo / z : 0);
  const step = niceStep(raw || 1, 1);
  const ticks = Array.from({ length: m + 1 }, (_, k) => Number(((k - z) * step).toPrecision(12)));
  return { min: ticks[0], max: ticks[m], step, ticks };
}

/**
 * Bars for comparing magnitudes across categories: one or more series, grouped side by side,
 * stacked, or stacked to 100 % (`mode`), as columns or horizontal bars (`orientation`).
 *
 * ```html
 * <bk-chart-bar heading="Views per day" x="day"
 *   .data=${[{ day: "Mon", views: 980 }, { day: "Tue", views: 1240 }]}
 *   .series=${[{ key: "views", label: "Views" }]}></bk-chart-bar>
 * ```
 *
 * It follows the dataviz method. It has thin bars (maximum thickness --bk-chart-bar-max) with a rounded data end and
 * a square baseline, and a 2px surface gap between touching bars and stacked segments. It has one value axis
 * with round ticks (compact from 10,000) and a recessive hairline grid. Categorical colours have a fixed
 * order (a series keeps its colour: pin it with `slot` when filtering). A legend shows for two or more
 * series. A tooltip shows per bar on hover and keyboard focus (one tab stop, arrow keys move between
 * bars). A data table is visually hidden by default and shows with "Show as table".
 *
 * Reference marks are `<bk-chart-mark>` children (a target line, a shaded band, a highlighted
 * category). `compare` uses the rows of a previous period. Grouped bars get a narrow outlined
 * ghost bar beside each bar, and the tooltip and the table list both values and the change. With
 * `selectable`, a drag over the plot, two clicks, or Shift + arrow keys then Enter select a range
 * of categories. The chart zooms to the range unless the app cancels the cancelable `select` event. Every
 * chart describes its data in one line for screen readers (`show-summary` shows it, `summary` replaces it).
 *
 * **Clickable categories.** With `href` (a template such as `?day={x}`), each category is a real `<a>` over its band
 * and its label. The link resolver of the app resolves each address. A template of one field (`href="{url}"`) takes
 * the address of each row as it is. With `clickable`, each category is a button that fires a cancelable `select` with
 * `{ category, index }`. When no listener cancels the event, the category becomes `current`. `current` marks the chosen
 * category. Its bars keep their colour, its label is bold, and a mark (--bk-chart-bar-current-mark) stands under its
 * label. The bars of the other categories use `--bk-chart-bar-rest`.
 *
 * **Bars and a line.** A series with `type: "line"` draws a line with a dot on each category over the bars (revenue as
 * bars, the margin as a line). With `axis: "end"`, the line has its own value axis at the end of the plot. Its ticks
 * stand on the gridlines of the bars when the values allow it. `format` gives a series its own Intl options (a margin in
 * percent). In `percent` mode, a line always uses the end axis. A horizontal chart draws every series as bars. The
 * line is not part of a stack, of the total, of `compare` or of the value labels.
 *
 * ```html
 * <bk-chart-bar heading="Revenue and margin" x="month" .data=${rows}
 *   .series=${[{ key: "revenue", label: "Revenue" }, { key: "margin", label: "Margin", type: "line", axis: "end", format: { style: "percent" } }]}></bk-chart-bar>
 * ```
 *
 * **Missing values.** A value that is null or undefined draws no bar. A short outline at the baseline shows the place
 * of the bar. A category without any value has no link or button, and its name says "no value".
 *
 * **Second label.** `detail` names a field of the row (a date, for example). The chart shows its value under the
 * category label, and the data table shows it in a column.
 *
 * ```html
 * <bk-chart-bar aria-label="Views per day" x="day" detail="date" labels href="?day={date}" current="Wed" .data=${days}></bk-chart-bar>
 * ```
 *
 * **Category labels.** Each column has its label when the labels fit level. Days, hours, years and other sequences
 * (dates, numbers, or texts that start with a digit) then show every n-th label, at an even step. The first and the
 * last shown label stay under their columns. Names never thin out: they tilt by 45° and show in full up to about 40%
 * of the chart height. The tooltip and the table show a shortened name in full. With a second label (`detail`) or
 * very narrow columns, names thin out as sequences do. For many long names, use `orientation="horizontal"`.
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-bar
 * @slot - `bk-chart-mark` elements (reference lines, bands). They draw nothing in the light DOM.
 * @fires {CustomEvent<ChartBarSelectDetail>} select - The range of a `selectable` chart. The detail is `{ from, to, fromIndex, toIndex }`. After a reset, `from` and `to` are null. With `clickable`, the detail is the chosen category, `{ category, index }` (also in `from` and `to`). The event is cancelable.
 * @fires {CustomEvent<NavigateDetail>} navigate - With `href`: the user makes a plain click on the link of a category. The detail is `{ href }`. The event bubbles, is composed and is cancelable (the router of the app handles the click).
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart reset - The "Reset zoom" button of a zoomed `selectable` chart.
 * @csspart figure - The figure around the heading, the legend and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @csspart category - The link (`href`) or the button (`clickable`) of a category.
 * @cssprop --bk-chart-height - Plot height of columns, including the axis labels (default 240px). Horizontal bars use the size of their rows.
 * @cssprop --bk-chart-bar-max - Maximum bar thickness (default 24px).
 * @cssprop --bk-chart-bar-radius - Radius of the data end (default 4px).
 * @cssprop --bk-chart-surface-gap - Gap between touching bars and segments (default 2px).
 * @cssprop --bk-chart-band-opacity - Opacity of a shaded `bk-chart-mark` band, the selection and the fill of a ghost bar (default 0.12).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @cssprop --bk-chart-single - Colour of a single series (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, in series order (two or more series).
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line; none in `variant="minimal"`).
 * @cssprop --bk-chart-axis - Baseline (default --bk-line-mid).
 * @cssprop --bk-chart-label - Tick and category labels (default --bk-text-muted).
 * @cssprop --bk-chart-value - Value labels (default --bk-text).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-heading-size - Heading size (default --bk-type-lead, the size of a card heading).
 * @cssprop --bk-chart-heading-weight - Heading weight (default --bk-weight-heading).
 * @cssprop --bk-chart-heading-color - Heading colour (default --bk-text).
 * @cssprop --bk-chart-description-color - Description colour (default --bk-text-muted).
 * @cssprop --bk-chart-toggle-color - Colour of the "Show as table" button (default --bk-link).
 * @cssprop --bk-chart-tooltip-bg - Tooltip background (default --bk-layer-overlay-bg).
 * @cssprop --bk-chart-tooltip-border - Tooltip border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-chart-tooltip-shadow - Tooltip shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-chart-tooltip-max-width - Maximum tooltip width (default --bk-popup-width-md).
 * @cssprop --bk-chart-bar-rest - Colour of the bars of the categories that are not `current` (default --bk-chart-other).
 * @cssprop --bk-chart-bar-current-label - Colour of the label of the `current` category (default --bk-text).
 * @cssprop --bk-chart-bar-current-mark - Colour of the mark under the label of the `current` category (default --bk-accent-solid).
 * @cssprop --bk-chart-indicator-width - Thickness of the mark under the label of the `current` category (default --bk-indicator-width).
 * @cssprop --bk-chart-bar-detail - Colour of the second label (`detail`) under a category (default --bk-chart-label).
 * @cssprop --bk-chart-line-width - Width of a line series (default 2px).
 * @cssprop --bk-chart-marker-size - Diameter of the dots of a line series (default 8px).
 * @cssprop --bk-chart-ring - Width of the ring around the dots of a line series (default 2px).
 * @cssprop --bk-chart-surface - Colour of the ring around the dots: the surface that the chart is on (default --bk-ground).
 * @cssprop --bk-chart-bar-stub - Colour of the outline that marks a bar without a value (default --bk-chart-axis).
 * @cssprop --bk-chart-category-hover - Background of the link or button of a category under the pointer (default --bk-hover).
 * @cssprop --bk-chart-category-radius - Radius of the link or button of a category (default --bk-radius-sm).
 * @keyboard ←, → - Move to the previous or next category (↑ and ↓ in a horizontal chart). The chart draws from left to right in every writing direction, and the arrow keys follow the drawing. With `href` or `clickable`, the keys skip a category without a link or button.
 * @keyboard ↑, ↓ - Move between the series of a category (← and → in a horizontal chart).
 * @keyboard Home, End - Move to the first or last category.
 * @keyboard Shift + ←, Shift + → - With `selectable`: extend the range.
 * @keyboard Enter - With `selectable`: select the range.
 * @keyboard Escape - Cancel the range and hide the tooltip.
 * @keyboard Tab - With `href`: move to the link of the next category.
 * @keyboard Enter - With `href`: follow the link. With `clickable`: choose the category.
 * @keyboard Space - With `clickable`: choose the category.
 * @a11y A `figure` that its heading names. The bars are one tab stop of `img` marks. With `href`, the categories are links in the tab order. The category, its second label and its values name each link, and `aria-current="page"` marks `current`. With `clickable`, they are buttons in a `toolbar` (one tab stop, arrow keys) with `aria-current="true"`. A category without a value is an `img` that is not in the tab order; its name says "no value". The mark of `current` has a contrast of at least 3:1 and uses `Highlight` in forced colours.
 */
export class BkChartBar extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    series: { attribute: false, hasChanged: dataChanged },
    x: {},
    xLabel: { attribute: "x-label" },
    detail: {},
    detailLabel: { attribute: "detail-label" },
    orientation: { reflect: true, useDefault: true },
    mode: { reflect: true, useDefault: true },
    labels: { type: Boolean, reflect: true },
    seriesLabels: { attribute: "series-labels", reflect: true, useDefault: true },
    contiguous: { type: Boolean, reflect: true },
    compare: { attribute: false, hasChanged: dataChanged },
    compareLabel: { attribute: "compare-label" },
    selectable: { type: Boolean, reflect: true },
    href: {},
    target: {},
    rel: {},
    clickable: { type: Boolean, reflect: true },
    current: { reflect: true },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    range: { state: true },
    heading: {},
    level: { type: Number },
    description: {},
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    variant: { reflect: true, useDefault: true },
    valueFormat: { attribute: "value-format", type: Object },
    tooltipFields: { attribute: "tooltip-fields", converter: tooltipFieldsConverter },
  };

  /** Rows, one per category. */
  declare data: ChartRow[];
  /** The series to draw, in fixed colour order (default: every numeric field except `x`). */
  declare series: ChartSeries[];
  /** Field of a row that contains the category (default `label`). */
  declare x: string;
  /** Column header of the categories in the data table (default "Category"). */
  declare xLabel: string | undefined;
  /** Field of a row that contains a second label. The chart shows it under the category label (a date, for example). */
  declare detail: string | undefined;
  /** Column header of the second label in the data table (default "Detail"). */
  declare detailLabel: string | undefined;
  /** `vertical` columns (default) or `horizontal` bars (for long or many category names). */
  declare orientation: "vertical" | "horizontal";
  /** `grouped` side by side (default), `stacked`, or `percent` (stacked to 100 %). */
  declare mode: "grouped" | "stacked" | "percent";
  /** Prints values at the bar ends (stack totals when stacked). A value that does not fit stays in the tooltip and the table. */
  declare labels: boolean;
  /**
   * `auto` (default): stacked columns of two to four series show the name of each series beside the last column.
   * `none`: only the legend shows the names, and the columns use the space of the labels.
   */
  declare seriesLabels: "auto" | "none";
  /** Bars fill their band up to the surface gap (histograms, continuous bins). */
  declare contiguous: boolean;
  /** Rows of the previous period, one per row of `data` (matched by position). Grouped mode only. The series keys are the same. */
  declare compare: ChartRow[] | undefined;
  /** Name of the compared period in legend, tooltip and table (default "Previous period"). */
  declare compareLabel: string | undefined;
  /** Lets the user select a range of categories (drag, two clicks, Shift + arrows) and zooms to it. */
  declare selectable: boolean;
  /**
   * Makes each category a link. The template can contain `{x}` (the category) and `{<field>}` (a field of the row),
   * for example `?day={x}`. The values are URL-encoded. A template of one field only (`{url}`) takes the value of the
   * field as it is: each row brings its own address. A category without a value, or without a value for a field of the
   * template, has no link. Not with `selectable`.
   */
  declare href: string | undefined;
  /** The `target` of the category links. */
  declare target: string | undefined;
  /** The `rel` of the category links. */
  declare rel: string | undefined;
  /** Makes each category a button that fires `select` (without `href`). Not with `selectable`. */
  declare clickable: boolean;
  /** The category that is chosen (the value of the `x` field). Its bars keep their colour. The other bars use --bk-chart-bar-rest. */
  declare current: string | undefined;
  /** Replaces the generated one-line summary (the description of the figure). */
  declare summary: string | undefined;
  /** Shows the summary under the chart. */
  declare showSummary: boolean;
  /** The zoomed range of categories, null for all. */
  declare range: [number, number] | null;
  /** Visible title. It names the figure. */
  declare heading: string | undefined;
  /** Makes the heading a heading of this level (1–6) for the document outline. */
  declare level: number | undefined;
  /** One line under the heading (what is measured, period, unit). */
  declare description: string | undefined;
  /** Shows the data table instead of the plot (the "Show as table" toggle). */
  declare table: boolean;
  /** Plot only: no heading row and no table toggle (the legend and the screen-reader table stay). */
  declare bare: boolean;
  /**
   * `default`: value axis with ticks and gridlines. `minimal`: the quiet form for small charts in
   * the own style of an app. It has the baseline and the category labels only (use it with `labels`).
   */
  declare variant: "default" | "minimal";
  /** Intl.NumberFormat options for values (`{"style":"currency","currency":"EUR"}`). */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /**
   * Fields of the row that the tooltip, the data table and the name of each bar list without drawing them.
   * The attribute lists the keys (`tooltip-fields="prints likes"`). The property takes keys or
   * `{ key, label, format }` objects, where `label` names the field and `format` are `Intl.NumberFormat` options.
   */
  declare tooltipFields: (string | ChartField)[] | undefined;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private hot: { i: number; j: number } | null = null;
  private active = { i: 0, j: 0 };
  private ring = false;
  private viewStart = 0;
  private viewRows: ChartRow[] = [];
  private layoutCache: ReturnType<BkChartBar["layout"]> | null = null;
  private brush = new Brush((a, b) => this.applyRange(a, b));
  private links = new LinkController(this);

  constructor() {
    super();
    this.data = [];
    this.series = [];
    this.x = "label";
    this.orientation = "vertical";
    this.mode = "grouped";
    this.labels = false;
    this.seriesLabels = "auto";
    this.contiguous = false;
    this.table = false;
    this.bare = false;
    this.variant = "default";
    this.selectable = false;
    this.clickable = false;
    this.showSummary = false;
    this.range = null;
  }

  /** Back to all categories (after a zoom). Fires `select` with a null range. */
  reset() {
    if (!this.range) return;
    this.range = null;
    this.brush.cancel();
    this.chart.hideTooltip();
    emitDetail<ChartBarSelectDetail>(this, "select", { from: null, to: null, fromIndex: -1, toIndex: -1 });
  }

  private applyRange(a: number, b: number) {
    const fa = this.viewStart + a, fb = this.viewStart + b;
    const detail: ChartBarSelectDetail = { from: this.data[fa]?.[this.x], to: this.data[fb]?.[this.x], fromIndex: fa, toIndex: fb };
    if (emitDetail(this, "select", detail, true)) {
      this.range = [fa, fb];
      this.chart.hideTooltip();
    }
    this.requestUpdate();
  }

  /** How a category reacts to a click: a link (`href`), a button (`clickable`), or nothing. */
  private get pickMode(): "link" | "button" | null {
    if (this.selectable) return null;
    return this.href !== undefined ? "link" : this.clickable ? "button" : null;
  }

  /** The value of a category in `current`, `select` and the `href` template (a date as its ISO string). */
  private rawKey(v: unknown): string {
    return v instanceof Date ? v.toISOString() : v === undefined || v === null ? "" : String(v);
  }

  private isCurrent(row: ChartRow): boolean {
    const c = this.current;
    if (c === undefined || c === null || c === "") return false;
    const v = row?.[this.x];
    return this.rawKey(v) === c || (v instanceof Date && this.rawKey(v).startsWith(c)) || this.category(row) === c;
  }

  /**
   * The `href` of the link of a category: the template with the values of its row. A template of one field takes the
   * value as it is. Null when a field of the template has no value in the row.
   */
  private categoryHref(row: ChartRow): string | null {
    const template = this.href ?? "";
    const known = (key: string) => key in row || key === "x";
    const field = (key: string) => (key in row ? row[key] : row[this.x]);
    const blank = (v: unknown) => v === undefined || v === null || v === "";
    const whole = /^\{([\w-]+)\}$/.exec(template);
    if (whole && known(whole[1])) {
      const v = field(whole[1]);
      return blank(v) ? null : this.rawKey(v);
    }
    let missing = false;
    const href = template.replace(/\{([\w-]+)\}/g, (m, key: string) => {
      if (!known(key)) return m;
      const v = field(key);
      if (blank(v)) missing = true;
      return encodeURIComponent(this.rawKey(v));
    });
    return missing ? null : href;
  }

  /** True when no series of the row has a value: the category draws placeholders and has no link or button. */
  private isEmpty(row: ChartRow): boolean {
    return this.effectiveSeries.every((se) => num(row?.[se.key]) === null);
  }

  /** The second label of a category (the `detail` field), or an empty string. */
  private detailText(row: ChartRow): string {
    if (!this.detail) return "";
    const v = row?.[this.detail];
    if (v instanceof Date) return formatTime(this.i18n.locale, v.getTime());
    return v === undefined || v === null ? "" : String(v);
  }

  /** The name of a category in tooltips and accessible names: the category and its second label. */
  private categoryName(row: ChartRow): string {
    const category = this.category(row), detail = this.detailText(row);
    return detail ? chartT(this.i18n.locale, "chartCategoryDetail", { category, detail }) : category;
  }

  /** True when the chart reserves room for the mark of a chosen category (links, buttons, or `current`). */
  private get marksCurrent(): boolean {
    return this.pickMode !== null || (this.current !== undefined && this.current !== null && this.current !== "");
  }

  /** Fires `select` for the category `i` of the view. When no listener cancels the event, the category becomes `current`. */
  private choose(i: number) {
    const index = this.viewStart + i;
    const category = this.data[index]?.[this.x];
    const detail: ChartBarSelectDetail = { category, index, from: category, to: category, fromIndex: index, toIndex: index };
    if (emitDetail(this, "select", detail, true)) this.current = this.rawKey(category);
  }

  /** The name of the link or button of a category: the category and its values. */
  private categoryLabel(i: number): string {
    const bars = this.layoutCache?.bars.filter((b) => b.i === i) ?? [];
    const text = bars.map((b) => this.markLabel(b, false)).join("; ");
    return this.extraFields.length && bars.length ? `${text}; ${this.extraText(this.viewRows[i])}` : text;
  }

  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    :host([orientation="horizontal"]) .plot { height: auto; }
    .ghost { fill: var(--_bk-chart-c); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--_bk-chart-c); stroke-width: 1; }
    .selection { fill: var(--bk-accent-solid); fill-opacity: var(--bk-chart-band-opacity); stroke: var(--bk-accent-solid); stroke-width: 1; shape-rendering: crispEdges; pointer-events: none; }
    :host([selectable]) svg { touch-action: pan-y; }
    /* Categories as links or buttons: one box over the band of each category, its label included. */
    .cats { position: absolute; inset: 0; }
    .cat {
      position: absolute; display: block; margin: 0; padding: 0; border: 0; background: none; color: inherit; font: inherit;
      border-radius: var(--bk-chart-category-radius, var(--bk-radius-sm));
      --_bk-interactive-hover: var(--bk-chart-category-hover, var(--bk-hover));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .mark.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    text.current { fill: var(--bk-chart-bar-current-label, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    text.detail { fill: var(--bk-chart-bar-detail, var(--bk-chart-label)); }
    .current-mark { fill: var(--bk-chart-bar-current-mark, var(--bk-accent-solid)); }
    .stub { fill: none; stroke: var(--bk-chart-bar-stub, var(--bk-chart-axis)); stroke-width: 1; }
    .series-line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; pointer-events: none; }
    .dot { fill: var(--_bk-chart-c); stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); pointer-events: none; }
    .dot.hot { fill: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
    .dot.rest { fill: var(--bk-chart-bar-rest, var(--bk-chart-other)); }
    @media (forced-colors: active) {
      .series-line { stroke: Highlight; } .dot, .dot.hot, .dot.rest { fill: Highlight; stroke: Canvas; }
      .ghost { fill: none; stroke: CanvasText; } .selection { fill: Highlight; stroke: Highlight; }
      .mark.rest { fill: GrayText; }
      .current-mark { fill: Highlight; }
      .stub { stroke: GrayText; }
      .cat:hover { outline: var(--bk-border-width) solid Highlight; outline-offset: var(--bk-focus-offset-inset); }
    }
  `, markStyles];

  /** The series in use (set by the app, or derived from the first row). */
  get effectiveSeries(): ChartSeries[] {
    return inferSeries(this.series, this.data, this.x);
  }

  /**
   * True when the categories form a sequence (days, hours, years, bins): dates, numbers, or texts that start with a
   * digit (`2026-11-12`, `08:00`). A sequence can show every n-th label. Names must all show.
   */
  private get ordered(): boolean {
    return this.contiguous || this.viewRows.every((r) => {
      const v = r?.[this.x];
      return v instanceof Date || typeof v === "number" || /^[-+]?\d/.test(String(v ?? "").trim());
    });
  }

  private category(row: ChartRow): string {
    const v = row?.[this.x];
    if (v instanceof Date) return formatTime(this.i18n.locale, v.getTime());
    return v === undefined || v === null ? "" : String(v);
  }

  private fmt(v: number | null) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }

  /** A value of the series `se`: its own `format`, else the `value-format` of the chart. */
  private fmtSeries(se: ChartSeries | undefined, v: number | null) {
    return formatValue(this.i18n.locale, v, se?.format ?? this.valueFormat);
  }

  /** True when the chart draws the series as a line: `type: "line"` in a vertical chart. */
  private isLine(se: ChartSeries): boolean {
    return se.type === "line" && this.orientation !== "horizontal";
  }

  /** The number of series that the chart draws as bars. */
  private get barSeriesCount(): number {
    return this.effectiveSeries.filter((se) => !this.isLine(se)).length;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data") || changed.has("range")) {
      if (this.range && this.range[1] >= (this.data?.length ?? 0)) this.range = null;
      this.viewStart = this.range?.[0] ?? 0;
      this.viewRows = this.range ? (this.data ?? []).slice(this.range[0], this.range[1] + 1) : this.data ?? [];
    }
    if (changed.has("data") || changed.has("series") || changed.has("mode") || changed.has("range")) {
      const n = this.viewRows.length, k = this.effectiveSeries.length;
      this.active = { i: Math.min(this.active.i, Math.max(0, n - 1)), j: Math.min(this.active.j, Math.max(0, k - 1)) };
    }
  }

  /* ---------------------------------------------------------------- geometry */

  private layout() {
    const { width: W } = this.chart;
    const s = this.chart.specs;
    const series = this.effectiveSeries;
    const rows = this.viewRows;
    const n = rows.length, k = series.length;
    const horizontal = this.orientation === "horizontal";
    const stacked = this.mode !== "grouped";
    // A previous period beside each bar (grouped bars only): a ghost bar of half the thickness
    const cmpRows = this.compare?.length && !stacked && !this.contiguous ? this.compare : null;
    const percent = this.mode === "percent";
    // Line series (`type: "line"`, vertical only) draw a line over the bars: on the end axis with `axis: "end"`, always in percent mode.
    const isLine = series.map((se) => this.isLine(se));
    const onEnd = series.map((se, j) => isLine[j] && (se.axis === "end" || percent));
    const barPos: number[] = [];
    let kb = 0;
    series.forEach((_, j) => { barPos[j] = isLine[j] ? -1 : kb++; });
    const ghostOf = (i: number, j: number) => (cmpRows && !isLine[j] ? num(cmpRows[this.viewStart + i]?.[series[j].key]) : null);
    const gh = cmpRows ? 0.5 : 0;
    const marks = readMarks(this);
    const values = rows.map((r) => series.map((se) => num(r[se.key])));
    const totals = values.map((vs) => vs.reduce<number>((a, v, j) => a + (!isLine[j] && v && v > 0 ? v : 0), 0));
    const negTotals = values.map((vs) => vs.reduce<number>((a, v, j) => a + (!isLine[j] && v && v < 0 ? v : 0), 0));
    const locale = this.i18n.locale;

    // Value domain
    let lo = 0, hi = 0;
    if (percent) hi = 1;
    else if (stacked) { lo = Math.min(0, ...negTotals); hi = Math.max(0, ...totals); }
    else for (const vs of values) vs.forEach((v, j) => { if (v !== null && !isLine[j]) { lo = Math.min(lo, v); hi = Math.max(hi, v); } });
    // A line on the start axis shares the domain of the bars; a line on the end axis has its own.
    let lo2 = 0, hi2 = 0;
    for (const vs of values) vs.forEach((v, j) => {
      if (v === null || !isLine[j]) return;
      if (onEnd[j]) { lo2 = Math.min(lo2, v); hi2 = Math.max(hi2, v); } else { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    });
    const hasEnd = onEnd.some(Boolean);
    const endFormat = series.find((_, j) => onEnd[j])?.format ?? this.valueFormat;
    if (cmpRows && !percent) for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) { const g = ghostOf(i, j); if (g !== null) { lo = Math.min(lo, g); hi = Math.max(hi, g); } }
    const ext = percent ? null : markExtent(marks);
    if (ext) { lo = Math.min(lo, ext[0]); hi = Math.max(hi, ext[1]); }

    const fs = s.labelSize, font = s.font;
    const cats = rows.map((r) => this.category(r));
    const details = rows.map((r) => this.detailText(r));
    const hasDetail = details.some(Boolean);
    const catW = Math.max(0, ...cats.map((c) => measureText(c, fs, font)), ...details.map((d) => measureText(d, fs, font)));
    const empty = rows.map((r) => this.isEmpty(r));
    // The labels under a column: the category, the second label one line lower, then the mark of the chosen category.
    const lineStep = fs + s.clear;
    const markSpace = this.marksCurrent ? s.clear + s.indicator : 0;
    const groupThick = (band: number) => {
      if (this.contiguous) return { t: Math.max(1, band - s.gap), groupW: Math.max(1, band - s.gap) };
      const per = stacked ? 1 : Math.max(1, kb);
      const pad = gh ? s.gap : 0;
      const t = Math.max(1, Math.min(s.barMax, (band * 0.72 - s.gap * (per - 1) - per * pad) / (per * (1 + gh))));
      return { t, groupW: per * (t * (1 + gh) + pad) + (per - 1) * s.gap };
    };

    // Plot box
    let H: number, x0: number, x1: number, y0: number, y1: number;
    const labelPad = this.labels ? fs + 4 + s.clear + s.gap : 0;
    let ticks, fmtTick: (v: number) => string;
    let ticks2: Ticks | null = null, fmtTick2: (v: number) => string = (v) => String(v);
    // The length of a tilted category label (0: the labels stand level).
    let tilt = 0;
    if (!horizontal) {
      H = this.chart.height;
      y0 = Math.max(labelPad, fs / 2 + 2);
      const valueAxis = (bottom: number) => {
        const yEnd = H - bottom;
        let tk = niceTicks(lo, hi, Math.max(2, Math.round((yEnd - y0) / 48)));
        if (percent) tk = niceTicks(0, 1, 4);
        const fmt = axisFormatter(locale, tk.ticks, percent ? { style: "percent" } : this.valueFormat);
        const tickW = Math.max(...tk.ticks.map((v) => measureText(fmt(v), fs, font)));
        let tk2: Ticks | null = null, fmt2 = fmtTick2, end = W - 4;
        if (hasEnd) {
          tk2 = alignedTicks(tk, lo2, hi2) ?? niceTicks(lo2, hi2, tk.ticks.length - 1);
          fmt2 = axisFormatter(locale, tk2.ticks, endFormat);
          if (this.variant !== "minimal") end = W - Math.ceil(Math.max(...tk2.ticks.map((v) => measureText(fmt2(v), fs, font))) + 8);
        }
        return { yEnd, tk, fmt, tk2, fmt2, start: this.variant === "minimal" ? 0 : Math.ceil(tickW + 8), end };
      };
      let axis = valueAxis(fs + 10 + s.clear + (hasDetail ? lineStep : 0) + markSpace);
      // Names (not a sequence of days or numbers) are never thinned out: when they do not fit level, they tilt by 45°.
      // A tilted label needs a band of one line; it is at most about 40% of the chart height long.
      const band = (axis.end - axis.start) / Math.max(1, n);
      if (n > 1 && !hasDetail && !this.ordered && catW + 8 > band && band >= (fs + s.clear) * Math.SQRT2) {
        tilt = Math.min(catW, Math.max(fs * 4, H * 0.4 * Math.SQRT2 - fs));
        axis = valueAxis(Math.ceil((tilt + fs) * Math.SQRT1_2) + s.clear + 4 + markSpace);
        // The first label runs to the start under the value axis: move the plot so that it ends inside the chart.
        const need = Math.min(measureText(cats[0], fs, font), tilt) * Math.SQRT1_2 + fs, half = 1 / (2 * n);
        if (axis.start + (axis.end - axis.start) * half < need) axis.start = Math.ceil((need - axis.end * half) / (1 - half));
      }
      ({ yEnd: y1, tk: ticks, fmt: fmtTick, tk2: ticks2, fmt2: fmtTick2, start: x0, end: x1 } = axis);
    } else {
      const per = stacked ? 1 : Math.max(1, kb);
      const groupW = this.contiguous ? s.barMax : per * (s.barMax * (1 + gh) + (gh ? s.gap : 0)) + (per - 1) * s.gap;
      // The labels sit around the centre of the row: the category, the second label and the mark must fit.
      const reach = (hasDetail ? lineStep / 2 + fs / 2 : fs / 2) + markSpace;
      const band = Math.max(groupW / 0.7, s.hitMin + 8, Math.ceil(2 * reach + 2 * s.clear));
      x0 = Math.ceil(Math.min(catW, W * 0.35) + 8);
      y0 = 2;
      y1 = y0 + n * band;
      H = this.variant === "minimal" ? y1 + 2 : y1 + fs + 10 + s.clear;
      ticks = percent ? niceTicks(0, 1, 4) : niceTicks(lo, hi, Math.max(2, Math.round((W - x0) / 90)));
      fmtTick = axisFormatter(locale, ticks.ticks, percent ? { style: "percent" } : this.valueFormat);
      const lastW = measureText(fmtTick(ticks.ticks[ticks.ticks.length - 1]), fs, font);
      let right = this.variant === "minimal" ? 2 : lastW / 2 + 2;
      if (this.labels && !percent) {
        const maxLabel = Math.max(0, ...values.flatMap((vs, i) => (stacked ? [totals[i]] : vs)).map((v) => measureText(this.fmt(v), fs, font)));
        right = Math.max(right, maxLabel + 8);
      }
      x1 = W - right;
    }

    // Direct series labels: stacked columns with 2–4 series, at the last category (right margin).
    let seriesLabels: { j: number; y: number; text: string }[] = [];
    if (!horizontal && stacked && !hasEnd && kb >= 2 && kb <= 4 && n > 0 && this.seriesLabels !== "none") {
      const maxW = Math.max(...series.filter((_, j) => !isLine[j]).map((se) => measureText(se.label, fs, font)));
      if (W - x0 - (maxW + 12) >= 200) {
        x1 = W - (maxW + 12);
        seriesLabels = series.map((se, j) => ({ j, y: 0, text: se.label })).filter((l) => !isLine[l.j]);
      }
    }

    // A minimal chart draws no value axis: the scale ends at the data, so the longest bar fills the plot.
    if (this.variant === "minimal" && !percent && hi > lo) ticks = { ...ticks, min: Math.min(0, lo), max: Math.max(0, hi) };
    if (ticks2 && this.variant === "minimal" && hi2 > lo2) ticks2 = { ...ticks2, min: Math.min(0, lo2), max: Math.max(0, hi2) };
    const endScale = ticks2 ? linearScale([ticks2.min, ticks2.max], [y1, y0]) : null;
    const valueScale = horizontal ? linearScale([ticks.min, ticks.max], [x0, x1]) : linearScale([ticks.min, ticks.max], [y1, y0]);
    const bands = horizontal ? bandScale(n, [y0, y1]) : bandScale(n, [x0, x1]);
    const { t, groupW } = groupThick(bands.width);
    const zero = valueScale(0);

    const bars: Bar[] = [];
    const ghosts: { j: number; path: string }[] = [];
    for (let i = 0; i < n; i++) {
      const start = bands.center(i) - groupW / 2;
      let pos = 0, neg = 0;
      const lastPos = stacked ? values[i].reduce<number>((a, v, j) => (!isLine[j] && v && v > 0 ? j : a), -1) : -1;
      const lastNeg = stacked ? values[i].reduce<number>((a, v, j) => (!isLine[j] && v && v < 0 ? j : a), -1) : -1;
      for (let j = 0; j < k; j++) {
        const raw = values[i][j];
        if (isLine[j]) {
          // A point of a line series: a dot on the centre of the category, its hit box at least --bk-chart-hit-min.
          const cx = bands.center(i), py = raw === null ? zero : (onEnd[j] && endScale ? endScale : valueScale)(raw);
          const m = s.marker, hs = Math.max(s.hitMin, m);
          bars.push({ i, j, value: raw, share: 0, path: "", x: cx - m / 2, y: py - m / 2, w: m, h: m, hx: cx - hs / 2, hy: py - hs / 2, hw: hs, hh: hs, ax: cx, ay: py, stub: "", line: true });
          continue;
        }
        const total = totals[i] || 1;
        const v = raw === null ? null : percent ? Math.max(0, raw) / total : raw;
        const share = raw !== null && totals[i] ? Math.max(0, raw) / totals[i] : 0;
        let a = 0, b = v ?? 0, outer = true, first = true;
        if (stacked && v !== null) {
          if (v >= 0) { a = pos; b = pos + v; first = pos === 0; pos = b; outer = j === lastPos; }
          else { a = neg; b = neg + v; first = neg === 0; neg = b; outer = j === lastNeg; }
        }
        const slot = t * (1 + gh) + (gh ? s.gap : 0);
        const off = stacked ? start : start + barPos[j] * (slot + s.gap) + (gh ? t * gh + s.gap : 0);
        let pa = valueScale(a), pb = valueScale(b);
        // Surface gap between stacked segments: trim the baseline side of every segment but the first.
        if (stacked && !first && v !== null && v !== 0) {
          const dir = Math.sign(pb - pa);
          pa += dir * s.gap;
          if (Math.sign(pb - pa) !== dir) pa = pb;
        }
        const negative = (v ?? 0) < 0;
        let bar: Bar;
        if (!horizontal) {
          const y = Math.min(pa, pb), h = Math.abs(pb - pa);
          const end = !outer ? "none" : negative ? "bottom" : "top";
          const hw = stacked ? Math.max(t, Math.min(s.hitMin, bands.width)) : Math.max(t + s.gap, Math.min(s.hitMin, bands.width / Math.max(1, kb)));
          const hx = off + t / 2 - hw / 2;
          const [hy, hh] = stacked ? [y - s.gap / 2, Math.max(h + s.gap, 4)] : [y0, y1 - y0];
          bar = { i, j, value: raw, share, path: v === null ? "" : barPath(off, y, t, h, s.radius, end), x: off, y, w: t, h, hx, hy, hw, hh, ax: off + t / 2, ay: negative ? y + h : y, stub: "" };
        } else {
          const x = Math.min(pa, pb), w = Math.abs(pb - pa);
          const end = !outer ? "none" : negative ? "left" : "right";
          const hh = stacked ? Math.max(t, Math.min(s.hitMin, bands.width)) : Math.max(t + s.gap, Math.min(s.hitMin, bands.width / Math.max(1, k)));
          const hy = off + t / 2 - hh / 2;
          const [hx, hw] = stacked ? [x - s.gap / 2, Math.max(w + s.gap, 4)] : [x0, x1 - x0];
          bar = { i, j, value: raw, share, path: v === null ? "" : barPath(x, off, w, t, s.radius, end), x, y: off, w, h: t, hx, hy, hw, hh, ax: negative ? x : x + w, ay: off + t / 2, stub: "" };
        }
        // A bar without a value: a short outline at the baseline (one per category when stacked).
        if (raw === null && (!stacked || (empty[i] && j === 0))) {
          const len = Math.max(s.clear, Math.round(t / 2));
          bar.stub = horizontal ? barPath(zero, off, len, t, s.radius, "right") : barPath(off, zero - len, t, len, s.radius, "top");
        }
        bars.push(bar);
        const g = ghostOf(i, j);
        if (g !== null) {
          const gOff = off - t * gh - s.gap, gt = t * gh;
          const pg = valueScale(g), end = g < 0 ? (horizontal ? "left" : "bottom") : horizontal ? "right" : "top";
          ghosts.push({ j, path: horizontal ? barPath(Math.min(zero, pg), gOff, Math.abs(pg - zero), gt, s.radius, end) : barPath(gOff, Math.min(zero, pg), gt, Math.abs(pg - zero), s.radius, end) });
        }
      }
    }

    // Series labels at the last column: centred on each segment, dropped as a set if any collide. A segment lower than
    // the text gets none: its label would stand beside another series' colour (the legend still names it).
    if (seriesLabels.length) {
      const last = bars.filter((b) => b.i === n - 1);
      seriesLabels = seriesLabels.map((l) => {
        const b = last.find((bb) => bb.j === l.j);
        return { ...l, y: b && b.value && b.h >= fs ? b.y + b.h / 2 : NaN };
      }).filter((l) => Number.isFinite(l.y));
      const ys = seriesLabels.map((l) => l.y).sort((a, b) => a - b);
      if (ys.some((y, idx) => idx && y - ys[idx - 1] < fs + 2)) seriesLabels = [];
    }

    // The lines: one path per series, broken where a value is missing.
    const lines = series.map((_, j) => {
      if (!isLine[j]) return null;
      let d = "", pen = false;
      for (const b of bars) {
        if (b.j !== j) continue;
        if (b.value === null) { pen = false; continue; }
        d += `${pen ? "L" : "M"}${b.ax},${b.ay}`;
        pen = true;
      }
      return { j, d };
    }).filter((l) => l !== null);

    return { H, x0, x1, y0, y1, ticks, fmtTick, ticks2, fmtTick2, endScale, valueScale, bands, bars, ghosts, lines, marks, cmp: !!cmpRows, t, zero, cats, details, hasDetail, empty, lineStep, tilt, values, totals, seriesLabels, horizontal, stacked, percent, series, n, k, kb };
  }

  /* ---------------------------------------------------------------- interaction */

  private markLabel(b: Bar, extras = true) {
    const se = this.effectiveSeries[b.j];
    const cat = this.categoryName(this.viewRows[b.i]);
    const value = b.value === null ? chartT(this.i18n.locale, "chartNoValue")
      : this.mode === "percent" && !b.line ? `${formatPercent(this.i18n.locale, b.share, 1)} (${this.fmt(b.value)})` : this.fmtSeries(se, b.value);
    const text = chartT(this.i18n.locale, "chartMark", { category: cat, series: se?.label ?? "", value });
    return extras && this.extraFields.length ? `${text}; ${this.extraText(this.viewRows[b.i])}` : text;
  }

  /** The extra fields of the tooltip (`tooltip-fields`). */
  private get extraFields(): ChartField[] {
    return resolveFields(this.tooltipFields);
  }

  /** The extra fields of a row as one text: "Prints 12, Likes 3". */
  private extraText(row: ChartRow): string {
    return this.extraFields.map((f) => `${fieldLabel(f)} ${fieldValue(this.i18n.locale, row, f)}`).join(", ");
  }

  private tooltipFor(b: Bar): TooltipModel {
    const series = this.effectiveSeries;
    const row = this.viewRows[b.i];
    const locale = this.i18n.locale;
    const total = series.reduce((a, se) => a + (this.isLine(se) ? 0 : Math.max(0, num(row[se.key]) ?? 0)), 0);
    const rows = series.map((se, j) => {
      const v = num(row[se.key]);
      const line = this.isLine(se);
      const value = this.mode === "percent" && v !== null && !line ? `${formatPercent(locale, total ? Math.max(0, v) / total : 0, 1)} · ${this.fmt(v)}` : this.fmtSeries(se, v);
      return { label: se.label, value, color: seriesColor(se, j, series.length), marker: line ? "line" as const : "rect" as const, active: j === b.j && series.length > 1 };
    });
    if (this.layoutCache?.cmp) {
      const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
      series.forEach((se, j) => {
        if (this.isLine(se)) return;
        const before = num(this.compare![this.viewStart + b.i]?.[se.key] ?? null);
        const v = num(row[se.key]);
        const change = v !== null && before !== null ? ` (${changeText(locale, v, before, (n) => this.fmt(n))})` : "";
        rows.push({ label: series.length > 1 ? `${se.label} · ${cmpLabel}` : cmpLabel, value: this.fmt(before) + change, color: seriesColor(se, j, series.length), marker: "rect" as const, active: false });
      });
    }
    if (this.mode !== "grouped" && this.barSeriesCount > 1) rows.push({ label: chartT(locale, "chartTotal"), value: this.fmt(total), color: "", marker: "rect", active: false });
    for (const f of this.extraFields) rows.push({ label: fieldLabel(f), value: fieldValue(locale, row, f), color: "", marker: "rect", active: false });
    return { title: this.categoryName(row), rows, x: b.ax, y: b.ay };
  }

  private enter(b: Bar) {
    this.hot = { i: b.i, j: b.j };
    this.chart.showTooltip(this.tooltipFor(b));
  }

  private onFocus(e: FocusEvent, b: Bar) {
    this.active = { i: b.i, j: b.j };
    this.ring = (e.target as Element).matches(":focus-visible");
    this.enter(b);
  }

  private onBlur() {
    this.ring = false;
    this.hot = null;
    this.chart.hideTooltip();
  }

  private onLeave() {
    if (this.renderRoot.querySelector(".hit:focus, .cat:focus")) return;
    this.hot = null;
    this.chart.hideTooltip();
  }

  /** The category under a pointer event. */
  private indexAt(e: PointerEvent): number {
    const L = this.layoutCache;
    if (!L || !L.n) return -1;
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const pos = L.horizontal ? e.clientY - r.top - L.y0 : e.clientX - r.left - L.x0;
    return Math.max(0, Math.min(L.n - 1, Math.floor(pos / L.bands.width)));
  }

  private onDown(e: PointerEvent) {
    if (!this.selectable || e.button !== 0) return;
    const i = this.indexAt(e);
    if (i >= 0) this.brush.pointerDown(i);
  }

  private onMove(e: PointerEvent) {
    if (!this.selectable) return;
    const i = this.indexAt(e);
    if (i >= 0 && this.brush.pointerMove(i)) this.requestUpdate();
  }

  private onUp(e: PointerEvent) {
    if (!this.selectable) return;
    const i = this.indexAt(e);
    if (i >= 0) this.brush.pointerUp(i);
    this.requestUpdate();
  }

  private async onKey(e: KeyboardEvent) {
    const n = this.viewRows.length, k = this.effectiveSeries.length;
    if (!n || !k) return;
    let { i, j } = this.active;
    const h = this.orientation === "horizontal";
    const nextCat = h ? "ArrowDown" : "ArrowRight", prevCat = h ? "ArrowUp" : "ArrowLeft";
    const nextSer = h ? "ArrowRight" : this.mode === "grouped" ? "ArrowDown" : "ArrowUp";
    const prevSer = h ? "ArrowLeft" : this.mode === "grouped" ? "ArrowUp" : "ArrowDown";
    switch (e.key) {
      case nextCat: i = Math.min(n - 1, i + 1); break;
      case prevCat: i = Math.max(0, i - 1); break;
      case nextSer: j = Math.min(k - 1, j + 1); break;
      case prevSer: j = Math.max(0, j - 1); break;
      case "Home": i = 0; break;
      case "End": i = n - 1; break;
      case "Enter":
        if (this.selectable && this.brush.commit(i)) { e.preventDefault(); this.requestUpdate(); }
        return;
      case "Escape":
        if (this.selectable && this.brush.cancel()) { e.stopPropagation(); this.requestUpdate(); }
        this.chart.hideTooltip();
        return;
      default: return;
    }
    e.preventDefault();
    if (this.selectable && i !== this.active.i) { if (e.shiftKey) this.brush.extend(this.active.i, i); else this.brush.follow(i); }
    this.active = { i, j };
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.hit[data-i="${i}"][data-j="${j}"]`)?.focus();
  }

  /**
   * Keys on the links or buttons of the categories: arrow keys, Home and End move the focus; Escape hides the tooltip.
   * The keys skip a category without a link or button. The chart draws from left to right in every writing direction,
   * and the arrow keys follow the drawing.
   */
  private onCategoryKey = async (e: KeyboardEvent) => {
    const from = (e.target as HTMLElement).closest<HTMLElement>("a.cat, button.cat");
    const items = [...this.renderRoot.querySelectorAll<HTMLElement>("a.cat, button.cat")];
    const at = from ? items.indexOf(from) : -1;
    if (at < 0) return;
    const h = this.orientation === "horizontal";
    let to = at;
    switch (e.key) {
      case h ? "ArrowDown" : "ArrowRight": to = Math.min(items.length - 1, at + 1); break;
      case h ? "ArrowUp" : "ArrowLeft": to = Math.max(0, at - 1); break;
      case "Home": to = 0; break;
      case "End": to = items.length - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    const i = Number(items[to].dataset.i);
    e.preventDefault();
    this.active = { i, j: this.active.j };
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement>(`.cat[data-i="${i}"]`)?.focus();
  };

  private toggleTable() {
    this.table = !this.table;
    this.chart.hideTooltip();
  }

  /* ---------------------------------------------------------------- render */

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const stacked = this.mode !== "grouped" && this.barSeriesCount > 1;
    const cmp = !!this.compare?.length && this.mode === "grouped" && !this.contiguous;
    const line = series.map((se) => this.isLine(se));
    const cmpLabel = this.compareLabel || chartT(locale, "chartPrevious");
    const columns = [this.xLabel || chartT(locale, "chartCategory")];
    if (this.detail) columns.push(this.detailLabel || chartT(locale, "chartDetail"));
    series.forEach((se, j) => columns.push(se.label, ...(cmp && !line[j] ? [`${se.label} · ${cmpLabel}`, `${se.label} · ${chartT(locale, "chartChange")}`] : [])));
    if (stacked) columns.push(chartT(locale, "chartTotal"));
    const extra = this.extraFields;
    for (const f of extra) columns.push(fieldLabel(f));
    const rows = (this.data ?? []).map((r, i) => {
      const vs = series.map((s) => num(r[s.key]));
      const cells = [this.category(r)];
      if (this.detail) cells.push(this.detailText(r));
      vs.forEach((v, j) => {
        cells.push(this.fmtSeries(series[j], v));
        if (cmp && !line[j]) {
          const before = num(this.compare![i]?.[series[j].key] ?? null);
          cells.push(this.fmt(before), v !== null && before !== null ? changeText(locale, v, before, (n) => this.fmt(n)) : "–");
        }
      });
      if (stacked) cells.push(this.fmt(vs.reduce<number>((a, v, j) => a + (line[j] ? 0 : v ?? 0), 0)));
      for (const f of extra) cells.push(fieldValue(locale, r, f));
      return cells;
    });
    return { caption: this.heading || chartT(locale, "chartData"), columns, rows };
  }

  private renderPlot(): TemplateResult {
    const W = this.chart.width;
    if (!W || (!this.chart.height && this.orientation !== "horizontal")) return html`<div class="plot" part="plot"></div>`;
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    if (!L.n || !L.k) return renderEmptyPlot(locale, W, this.chart.height || 120);
    const h = L.horizontal;

    // Value axis: gridlines + ticks
    const minimal = this.variant === "minimal";
    const grid = L.ticks.ticks.filter((t) => !minimal || t === 0).map((t) => {
      const p = L.valueScale(t);
      if (minimal) return h
        ? svg`<line class="axis" x1=${Math.round(p) + 0.5} x2=${Math.round(p) + 0.5} y1=${L.y0} y2=${L.y1}></line>`
        : svg`<line class="axis" x1=${L.x0} x2=${L.x1} y1=${Math.round(p) + 0.5} y2=${Math.round(p) + 0.5}></line>`;
      return h
        ? svg`<line class=${t === 0 ? "axis" : "grid"} x1=${Math.round(p) + 0.5} x2=${Math.round(p) + 0.5} y1=${L.y0} y2=${L.y1}></line>
          <text class="tick" x=${p} y=${L.y1 + fs + 4 + s.clear} text-anchor="middle">${L.fmtTick(t)}</text>`
        : svg`<line class=${t === 0 ? "axis" : "grid"} x1=${L.x0} x2=${L.x1} y1=${Math.round(p) + 0.5} y2=${Math.round(p) + 0.5}></line>
          <text class="tick" x=${L.x0 - 8} y=${p} dy="0.32em" text-anchor="end">${L.fmtTick(t)}</text>`;
    });

    // The chosen category (`current`): its bars keep their colour, the others rest.
    const cur = this.viewRows.map((r) => this.isCurrent(r));
    const anyCur = cur.some(Boolean);

    // Category axis: thinned out when labels don't fit their band. A second label (`detail`) stands one line lower.
    // The chosen category gets a mark under its labels: the mark does not rely on colour alone.
    let catLabels: TemplateResult[];
    const width = (text: string) => measureText(text, fs, font);
    const currentMark = (cx: number, w: number, base: number, anchor: "middle" | "end") => {
      const mw = Math.max(Math.round(w), Math.round(L.t), s.hitMin);
      const x = anchor === "middle" ? Math.round(cx - mw / 2) : Math.round(cx - mw);
      const y = Math.round(base + fs * 0.25 + s.clear / 2);
      return svg`<rect class="current-mark" x=${x} y=${y} width=${mw} height=${s.indicator} rx=${s.indicator / 2}></rect>`;
    };
    if (!h && L.tilt) {
      // Tilted names: every label shows, its end under the centre of its band, at most `tilt` long and inside the chart.
      const y = L.y1 + s.clear + fs / 2;
      catLabels = L.cats.map((c, i) => {
        const x = L.bands.center(i);
        const text = fitText(c, Math.min(L.tilt, (x - 2) * Math.SQRT2 - fs), fs, font);
        return svg`<text class=${cur[i] ? "tilted current" : "tilted"} x=${x} y=${y} dy="0.32em" text-anchor="end" transform="rotate(-45 ${x} ${y})">${text}</text>`;
      });
    } else if (!h) {
      const base1 = L.y1 + fs + 4 + s.clear, base2 = base1 + L.lineStep;
      const maxW = Math.max(...L.cats.map(width), ...L.details.map(width));
      // A label stays inside the plot: the first and last ones don't run into the value axis or past the end.
      const place = (w: number, i: number) => Math.min(Math.max(L.bands.center(i), L.x0 + w / 2), L.x1 - w / 2);
      // Every n-th label, from the label `from`. `moved` is true when a label at an end moves off the centre of its band.
      const pick = (every: number, from: number) => L.cats.map((c, i) => {
        if (i < from || (i - from) % every) return null;
        const text = fitText(c, L.bands.width * every - 4, fs, font);
        const detail = L.details[i] ? fitText(L.details[i], L.bands.width * every - 4, fs, font) : "";
        const w = Math.max(width(text), width(detail));
        return { text, detail, x: place(w, i), w, moved: Math.abs(place(w, i) - L.bands.center(i)) > 0.5 };
      });
      const clear = (shown: ReturnType<typeof pick>) => shown.filter((p) => p !== null)
        .every((p, j, all) => j === 0 || p.x - p.w / 2 >= all[j - 1].x + all[j - 1].w / 2 + 4);
      // n as small as it can be. The labels keep an even step: the first label is the earliest one that stays on the
      // centre of its band. The last one of the step that fits on the centre of its band ends the row: the last column
      // needs no label. Only when no start allows that, a label at an end moves inward.
      const choose = (every: number) => {
        for (let from = 0; from < Math.min(every, L.n); from++) {
          const shown = pick(every, from);
          if (shown[from]?.moved) continue;
          for (let i = L.n - 1; i > from && (!shown[i] || shown[i]!.moved); i--) shown[i] = null;
          if (!shown.some((p) => p?.moved) && clear(shown)) return shown;
        }
        const shown = pick(every, 0);
        return clear(shown) ? shown : null;
      };
      let every = Math.max(1, Math.ceil((maxW + 8) / Math.max(1, L.bands.width)));
      let shown = choose(every);
      while (!shown && every < L.n) shown = choose(++every);
      shown ??= pick(every, 0);
      catLabels = shown.map((p, i) => {
        const mark = cur[i] ? currentMark(p?.x ?? L.bands.center(i), Math.min(p?.w ?? 0, L.bands.width), L.hasDetail ? base2 : base1, "middle") : nothing;
        if (!p) return svg`${mark}`;
        return svg`<text class=${cur[i] ? "current" : ""} x=${p.x} y=${base1} text-anchor="middle">${p.text}</text>
          ${p.detail ? svg`<text class="detail" x=${p.x} y=${base2} text-anchor="middle">${p.detail}</text>` : nothing}${mark}`;
      });
    } else {
      const room = L.x0 - 8;
      catLabels = L.cats.map((c, i) => {
        const centre = L.bands.center(i);
        const text = fitText(c, room, fs, font), detail = L.details[i] ? fitText(L.details[i], room, fs, font) : "";
        const y1 = L.hasDetail ? centre - L.lineStep / 2 : centre, y2 = centre + L.lineStep / 2;
        const mark = cur[i] ? currentMark(room, Math.max(width(text), width(detail)), (L.hasDetail ? y2 : y1) + fs * 0.32, "end") : nothing;
        return svg`<text class=${cur[i] ? "current" : ""} x=${room} y=${y1} dy="0.32em" text-anchor="end">${text}</text>
          ${detail ? svg`<text class="detail" x=${room} y=${y2} dy="0.32em" text-anchor="end">${detail}</text>` : nothing}${mark}`;
      });
    }

    // The end axis of the line series: tick labels after the plot, on the gridlines of the start axis when they align.
    const endTicks = L.ticks2 && L.endScale && !minimal
      ? L.ticks2.ticks.map((t) => svg`<text class="tick" x=${L.x1 + 8} y=${L.endScale!(t)} dy="0.32em" text-anchor="start">${L.fmtTick2(t)}</text>`)
      : [];
    const series = L.series;
    const hot = this.hot;
    const ghosts = L.ghosts.map((g) => svg`<path class="ghost" style=${styleMap({ "--_bk-chart-c": seriesColor(series[g.j], g.j, series.length) })} d=${g.path}></path>`);
    const markGeo = renderMarks(L.marks, {
      vertical: !h, inset: s.clear, x0: L.x0, x1: L.x1, y0: L.y0, y1: L.y1, fs, font, value: L.valueScale, fmt: (v) => this.fmt(v),
      span: (raw) => {
        let i = L.cats.indexOf(String(raw));
        if (i < 0) i = this.viewRows.findIndex((r) => (r[this.x] instanceof Date ? (r[this.x] as Date).toISOString().startsWith(String(raw)) : String(r[this.x]) === String(raw)));
        if (i < 0) return null;
        const a = L.bands.start(i);
        return [a, a + L.bands.width];
      },
    }, locale);
    const sel = this.brush.span;
    const selection = sel && this.selectable
      ? (h ? svg`<rect class="selection" x=${L.x0} y=${L.bands.start(sel[0])} width=${L.x1 - L.x0} height=${(sel[1] - sel[0] + 1) * L.bands.width}></rect>`
        : svg`<rect class="selection" x=${L.bands.start(sel[0])} y=${L.y0} width=${(sel[1] - sel[0] + 1) * L.bands.width} height=${L.y1 - L.y0}></rect>`) : nothing;
    const marks = L.bars.map((b) => b.path ? svg`<path class="mark ${hot && hot.i === b.i && hot.j === b.j ? "hot" : ""} ${anyCur && !cur[b.i] ? "rest" : ""}" data-slot=${seriesSlot(series[b.j], b.j)}
      style=${styleMap({ "--_bk-chart-c": seriesColor(series[b.j], b.j, series.length) })} d=${b.path}></path>` : svg``);
    const stubs = L.bars.map((b) => b.stub ? svg`<path class="stub" d=${b.stub}></path>` : svg``);
    const lines = svg`${L.lines.map((l) => svg`<path class="series-line" data-slot=${seriesSlot(series[l.j], l.j)}
      style=${styleMap({ "--_bk-chart-c": seriesColor(series[l.j], l.j, series.length) })} d=${l.d}></path>`)}${L.bars.filter((b) => b.line && b.value !== null).map((b) => svg`<circle
      class="dot ${hot && hot.i === b.i && hot.j === b.j ? "hot" : ""} ${anyCur && !cur[b.i] ? "rest" : ""}" style=${styleMap({ "--_bk-chart-c": seriesColor(series[b.j], b.j, series.length) })}
      cx=${b.ax} cy=${b.ay} r=${s.marker / 2}></circle>`)}`;

    // Value labels at bar ends (stack totals when stacked); skipped when they don't fit
    const valueLabels: TemplateResult[] = [];
    if (this.labels && !L.percent) {
      const ends = L.stacked
        ? L.totals.map((tot, i) => {
          const col = L.bars.filter((b) => b.i === i && b.path);
          if (!col.length) return null;
          const far = h ? col.reduce((a, b) => (b.x + b.w > a.x + a.w ? b : a)) : col.reduce((a, b) => (b.y < a.y ? b : a));
          return { b: far, v: tot, neg: false };
        }).filter((e) => e !== null)
        : L.bars.filter((b) => b.value !== null && !b.line).map((b) => ({ b, v: b.value as number, neg: (b.value as number) < 0 }));
      const kb = Math.max(1, L.kb);
      const slot = h ? Infinity : L.stacked ? L.bands.width : L.t + s.gap + Math.max(0, (L.bands.width - (L.t + s.gap) * kb) / kb);
      for (const e of ends) {
        if (!e) continue;
        const text = this.fmt(e.v);
        const tw = measureText(text, fs, font);
        if (tw > slot) continue;
        // Never into the axis band: a label without room outside the bar end lives in tooltip and table.
        if (!h && e.neg && e.b.y + e.b.h + fs + 2 > L.y1) continue;
        if (h && e.neg && e.b.x - tw - 4 < L.x0) continue;
        valueLabels.push(h
          ? svg`<text class="value-label" x=${e.neg ? e.b.x - 4 : e.b.x + e.b.w + 4} y=${e.b.y + e.b.h / 2} dy="0.32em" text-anchor=${e.neg ? "end" : "start"}>${text}</text>`
          : svg`<text class="value-label" x=${e.b.x + e.b.w / 2} y=${e.neg ? e.b.y + e.b.h + fs : e.b.y - s.clear - s.gap} text-anchor="middle">${text}</text>`);
      }
    }

    const seriesLabels = L.seriesLabels.map((l) => svg`<text x=${L.x1 + 8} y=${l.y} dy="0.32em">${l.text}</text>`);

    const a = this.active;
    const mode = this.pickMode;
    if (mode) {
      // One link or button per category over its band, its label included: real elements in the tab order.
      const box = (i: number) => {
        const p0 = Math.round(L.bands.start(i)), p1 = Math.round(L.bands.start(i) + L.bands.width);
        return h ? { left: "0px", top: `${p0}px`, width: `${Math.round(W)}px`, height: `${p1 - p0}px` }
          : { left: `${p0}px`, top: "0px", width: `${p1 - p0}px`, height: `${Math.round(L.H)}px` };
      };
      const first = (i: number) => L.bars.find((b) => b.i === i && b.j === Math.min(a.j, L.k - 1)) ?? L.bars.find((b) => b.i === i)!;
      const on = {
        enter: (i: number) => this.enter(first(i)),
        focus: (i: number) => { this.active = { i, j: a.j }; this.enter(first(i)); },
      };
      // A category without a value (or without a value for the `href` template) has no link or button: an image that
      // names it and says that it has no value.
      const hrefs = L.cats.map((_, i) => (mode === "link" && !L.empty[i] ? this.categoryHref(this.viewRows[i]) : null));
      const live = (i: number) => (mode === "link" ? hrefs[i] !== null : !L.empty[i]);
      const tab = live(a.i) ? a.i : L.cats.findIndex((_, i) => live(i));
      const cats = L.cats.map((_, i) => !live(i)
        ? html`<div class="cat" data-i=${i} role="img" aria-label=${this.categoryLabel(i)} aria-current=${cur[i] ? (mode === "link" ? "page" : "true") : nothing}
            style=${styleMap(box(i))} @pointerenter=${() => on.enter(i)}></div>`
        : mode === "link"
        ? html`<a class="cat interactive" part="category" data-i=${i} href=${this.links.href(hrefs[i]!)}
            target=${ifDefined(this.target)} rel=${ifDefined(this.rel)} aria-current=${cur[i] ? "page" : nothing} aria-label=${this.categoryLabel(i)}
            style=${styleMap(box(i))} @click=${this.links.click} @pointerenter=${() => on.enter(i)} @focus=${() => on.focus(i)} @blur=${this.onBlur}></a>`
        : html`<button type="button" class="cat interactive" part="category" data-i=${i} tabindex=${i === tab ? 0 : -1}
            aria-current=${cur[i] ? "true" : nothing} aria-label=${this.categoryLabel(i)}
            style=${styleMap(box(i))} @click=${() => this.choose(i)} @pointerenter=${() => on.enter(i)} @focus=${() => on.focus(i)} @blur=${this.onBlur}></button>`);
      return html`<div class="plot" part="plot" style=${styleMap(h ? { height: `${L.H}px` } : {})}>
        <svg width=${W} height=${L.H} aria-hidden="true">
          ${textureDefs()}
          <g>${grid}${endTicks}${catLabels}</g>
          <g>${markGeo.back}${ghosts}${marks}${stubs}${lines}${markGeo.front}</g>
          <g>${valueLabels}${seriesLabels}</g>
        </svg>
        <div class="cats" role=${mode === "button" ? "toolbar" : "group"} aria-orientation=${ifDefined(mode === "button" ? (h ? "vertical" : "horizontal") : undefined)}
          aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
          @keydown=${this.onCategoryKey} @pointerleave=${this.onLeave}>${cats}</div>
      </div>`;
    }
    const hits = L.bars.map((b) => svg`<rect class="hit" data-i=${b.i} data-j=${b.j} role="img" aria-label=${this.markLabel(b)}
      tabindex=${b.i === a.i && b.j === a.j ? 0 : -1} x=${b.hx} y=${b.hy} width=${Math.max(1, b.hw)} height=${Math.max(1, b.hh)}
      @pointerenter=${() => this.enter(b)} @focus=${(e: FocusEvent) => this.onFocus(e, b)} @blur=${this.onBlur}></rect>`);

    const ab = this.ring ? L.bars.find((b) => b.i === a.i && b.j === a.j) : undefined;
    const pad = 3;
    const ring = ab ? svg`<rect class="ring" x=${ab.x - pad} y=${ab.y - pad} width=${ab.w + 2 * pad}
      height=${Math.max(ab.h, 1) + 2 * pad} rx=${ab.line ? ab.w / 2 + pad : s.radius + 2}></rect>` : nothing;

    return html`<div class="plot" part="plot" style=${styleMap(h ? { height: `${L.H}px` } : {})}>
      <svg width=${W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${this.onLeave} @pointerdown=${this.onDown} @pointermove=${this.onMove} @pointerup=${this.onUp}>
        ${textureDefs()}
        <g aria-hidden="true">${grid}${endTicks}${catLabels}</g>
        <g aria-hidden="true">${markGeo.back}${selection}${ghosts}${marks}${stubs}${lines}${markGeo.front}</g>
        <g aria-hidden="true">${valueLabels}${seriesLabels}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const rows = this.viewRows;
    if (!rows.length || !series.length) return "";
    const fmt = (v: number | null) => this.fmt(v);
    const names = rows.map((r) => this.category(r));
    const parts: string[] = [];
    if (this.mode !== "grouped" && this.barSeriesCount > 1) {
      const items = rows.map((r, i) => ({ name: names[i], value: series.reduce((a, se) => a + (this.isLine(se) ? 0 : Math.max(0, num(r[se.key]) ?? 0)), 0) }));
      parts.push(categorySummary(locale, this.heading || chartT(locale, "chartTotal"), items, fmt));
      series.filter((se) => this.isLine(se)).slice(0, 2).forEach((se) => parts.push(categorySummary(locale, se.label, rows.map((r, i) => ({ name: names[i], value: num(r[se.key]) })), (v) => this.fmtSeries(se, v))));
    } else {
      series.slice(0, 3).forEach((se) => parts.push(categorySummary(locale, se.label, rows.map((r, i) => ({ name: names[i], value: num(r[se.key]) })), (v) => this.fmtSeries(se, v))));
    }
    if (this.compare?.length && this.mode === "grouped" && !this.contiguous) {
      const now = rows.reduce((a, r) => a + (num(r[series[0].key]) ?? 0), 0);
      const before = rows.reduce((a, _, i) => a + (num(this.compare![this.viewStart + i]?.[series[0].key] ?? null) ?? 0), 0);
      parts.push(chartT(locale, "chartSummaryCompare", { previous: this.compareLabel || chartT(locale, "chartPrevious"), change: changeText(locale, now, before, fmt) }));
    }
    parts.push(marksSummary(locale, readMarks(this), fmt as (v: number) => string, (raw) => String(raw)));
    return parts.filter(Boolean).join(" ");
  }

  private selectionStatus(): string | undefined {
    if (!this.selectable) return undefined;
    const locale = this.i18n.locale;
    const sp = this.brush.span;
    const text = (i: number) => this.category(this.viewRows[i] ?? {});
    if (sp) return sp[0] === sp[1] ? chartT(locale, "chartSelectionStart", { from: text(sp[0]) }) : chartT(locale, "chartSelectionRange", { from: text(sp[0]), to: text(sp[1]) });
    if (this.range) return chartT(locale, "chartZoomed", { from: text(0), to: text(this.viewRows.length - 1) });
    return "";
  }

  render() {
    const locale = this.i18n.locale;
    const series = this.effectiveSeries;
    const items: ChartLegendItem[] = series.map((s, i) => ({ label: s.label, color: seriesColor(s, i, series.length), ...(this.isLine(s) ? { marker: "line" as const } : {}) }));
    if (this.compare?.length && this.mode === "grouped" && !this.contiguous) items.push({ label: this.compareLabel || chartT(locale, "chartPrevious"), color: items[0]?.color, pattern: "outlined" });
    const legend = items.length >= 2
      ? html`<bk-chart-legend marker="rect" .items=${items}></bk-chart-legend>`
      : nothing;
    const tools = this.range ? html`<div class="tools"><button type="button" class="toggle interactive" part="reset" @click=${() => this.reset()}>${chartT(locale, "chartResetZoom")}</button></div>` : nothing;
    return renderFrame({
      locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => this.toggleTable(),
      legend, plot: this.renderPlot(), model: this.chart.keep("table", () => this.tableModel()), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.chart.keep("summary", () => this.summaryText()), showSummary: this.showSummary, tools, status: this.selectionStatus(),
    });
  }
}

define("bk-chart-bar", BkChartBar);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-bar": BkChartBar; }
}
