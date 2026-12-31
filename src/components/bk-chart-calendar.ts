import { css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatTime, formatValue } from "../charts/format.js";
import { rampLevel, rampStyles, renderRamp } from "../charts/ramp.js";
import {
  ChartController, chartStyles, measureText, num, renderEmptyPlot, renderFrame,
  type ChartRow, type TableModel,
} from "../charts/frame.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-calendar.js";
import "#bk/i18n/parts/de/components/bk-chart-calendar.js";
import "#bk/i18n/parts/load/components/bk-chart-calendar.js";
// end of texts

adoptChartTokens();

interface Day { key: string; time: number; value: number | null; week: number; row: number }

const pad = (n: number) => String(n).padStart(2, "0");
const keyOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const noon = (y: number, m: number, d: number) => new Date(y, m, d, 12);

/** A calendar day (local, at noon) from a Date, an ISO date string or epoch ms. It is null when the value is none of these. */
function toDay(v: unknown): Date | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : noon(v.getFullYear(), v.getMonth(), v.getDate());
  if (typeof v === "string") {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
    if (m) return noon(+m[1], +m[2] - 1, +m[3]);
    const t = Date.parse(v);
    return Number.isNaN(t) ? null : toDay(new Date(t));
  }
  if (typeof v === "number" && Number.isFinite(v)) return toDay(new Date(v));
  return null;
}

/**
 * One value per day, as the weeks of a year. Columns are weeks, rows are weekdays, and the colour is
 * one of five steps of the sequential ramp (commits per day, check-ins, incidents). One row of
 * `data` is one day (`x` names the date field, `value` the value). The range is `from` to `to`
 * (default: the first to the last day of the data), in whole weeks. The week starts on the day that the
 * language uses (`first-day` sets it: 1 Monday … 7 Sunday). A day without data is empty
 * (outlined), and a day with the value 0 is the lowest step. Narrow containers scroll sideways
 * and do not shrink the cells below 10px.
 *
 * Keyboard: there is one tab stop. Left and Right move one week, Up and Down one day, PageUp and PageDown one
 * month, Home and End move to the first and last day, and Esc closes the tooltip. A data table (days with
 * data) is always there for screen readers. "Show as table" shows it.
 *
 * ```html
 * <bk-chart-calendar heading="Commits" x="day" value="commits" .data=${rows}></bk-chart-calendar>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-calendar
 * @csspart figure - The figure around the heading and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart ramp - The legend of the ramp.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-seq-1 - Colour steps --bk-chart-seq-1 … --bk-chart-seq-5, lowest to highest (default: accent ramp).
 * @cssprop --bk-chart-cell-radius - Corner radius of a day (default --bk-radius-xs).
 * @cssprop --bk-chart-surface-gap - Gap between days (default 2px).
 * @cssprop --bk-chart-grid - Outline of a day without data (default --bk-line).
 * @cssprop --bk-chart-label - Month and weekday labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, → - Move to the same weekday a week before or after. The chart and its arrow keys use one direction in every writing direction.
 * @keyboard ↑, ↓ - Move to the day before or after.
 * @keyboard PageUp, PageDown - Move to the previous or next month.
 * @keyboard Home, End - Move to the first or last day.
 * @keyboard Escape - Hide the tooltip.
 */
export class BkChartCalendar extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    x: {},
    value: {},
    from: {},
    to: {},
    firstDay: { attribute: "first-day", type: Number },
    min: { type: Number },
    max: { type: Number },
    valueLabel: { attribute: "value-label" },
    heading: {},
    level: { type: Number },
    description: {},
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
  };

  /** Rows, one per day. */
  declare data: ChartRow[];
  /** Field of a row that contains the date (default `date`): a Date, an ISO date or epoch ms. */
  declare x: string;
  /** Field of a row that contains the value (default `value`). */
  declare value: string;
  /** First day shown, an ISO date (default: the first day of the data). */
  declare from: string | undefined;
  /** Last day shown, an ISO date (default: the last day of the data). */
  declare to: string | undefined;
  /** First day of the week, 1 (Monday) to 7 (Sunday); default: the day that the language uses. */
  declare firstDay: number | undefined;
  /** Value of the lowest step (default: the lowest value). */
  declare min: number | undefined;
  /** Value of the highest step (default: the highest value). */
  declare max: number | undefined;
  /** Name of the value in the tooltip (default "Value"). */
  declare valueLabel: string | undefined;
  /** Visible title. It names the figure. */
  declare heading: string | undefined;
  /** Makes the heading a heading of this level (1–6). */
  declare level: number | undefined;
  /** One line under the heading. */
  declare description: string | undefined;
  /** Replaces the generated one-line summary (the description of the figure). */
  declare summary: string | undefined;
  /** Shows the summary under the chart. */
  declare showSummary: boolean;
  /** Shows the data table instead of the plot. */
  declare table: boolean;
  /** Plot only: no heading row and no table toggle. */
  declare bare: boolean;
  /** Intl.NumberFormat options for values. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private days: Day[] = [];
  private weeks = 0;
  private lo = 0;
  private hi = 0;
  private active = 0;
  private ring = false;
  private hot = -1;
  private layoutCache: ReturnType<BkChartCalendar["layout"]> | null = null;

  constructor() {
    super();
    this.data = [];
    this.x = "date";
    this.value = "value";
    this.showSummary = false;
    this.table = false;
    this.bare = false;
  }

  static styles = [base, ...chartStyles, rampStyles, css`
    .plot { overflow-x: auto; }
    .cell { outline: none; }
    .cell.hot { stroke: var(--bk-chart-axis); stroke-width: 1; }
  `];

  private fmt(v: number | null) {
    return formatValue(this.i18n.locale, v, this.valueFormat);
  }

  private dayText(t: number) {
    return formatTime(this.i18n.locale, t, { weekday: "short", year: "numeric", month: "short", day: "numeric" });
  }

  /** The first day of the week, 1 (Monday) … 7 (Sunday). */
  private weekStart(): number {
    if (this.firstDay && this.firstDay >= 1 && this.firstDay <= 7) return this.firstDay;
    try {
      const loc = new Intl.Locale(this.i18n.locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
      return (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay ?? 1;
    } catch { return 1; }
  }

  protected willUpdate(changed: PropertyValues) {
    if (!["data", "x", "value", "from", "to", "firstDay", "min", "max"].some((k) => changed.has(k))) return;
    const values = new Map<string, number>();
    let first: Date | null = null, last: Date | null = null;
    for (const r of this.data ?? []) {
      const d = toDay(r[this.x]);
      if (!d) continue;
      if (!first || d < first) first = d;
      if (!last || d > last) last = d;
      const v = num(r[this.value]);
      if (v !== null) values.set(keyOf(d), (values.get(keyOf(d)) ?? 0) + v);
    }
    const from = toDay(this.from) ?? first, to = toDay(this.to) ?? last;
    this.days = [];
    if (from && to && to >= from) {
      const ws = this.weekStart() % 7; // 0 = Sunday … 6 = Saturday, as Date.getDay()
      const lead = (from.getDay() - ws + 7) % 7;
      const cur = new Date(from);
      for (let i = 0; cur <= to && i < 3700; i++) {
        const idx = lead + i;
        this.days.push({ key: keyOf(cur), time: cur.getTime(), value: values.get(keyOf(cur)) ?? null, week: Math.floor(idx / 7), row: idx % 7 });
        cur.setDate(cur.getDate() + 1);
      }
    }
    this.weeks = this.days.length ? this.days[this.days.length - 1].week + 1 : 0;
    const vs = this.days.map((d) => d.value).filter((v): v is number => v !== null);
    this.lo = this.min ?? (vs.length ? Math.min(...vs) : 0);
    this.hi = this.max ?? (vs.length ? Math.max(...vs) : 0);
    this.active = Math.min(this.active, Math.max(0, this.days.length - 1));
  }

  private layout() {
    const W = this.chart.width;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font;
    const locale = this.i18n.locale;
    const ws = this.weekStart() % 7;
    const weekday = (row: number) => formatTime(locale, noon(2026, 0, 4 + ((ws + row) % 7)).getTime(), { weekday: "short" }); // 4 Jan 2026 is a Sunday
    const dayLabels = [1, 3, 5].map((r) => ({ row: r, text: weekday(r) }));
    const x0 = Math.ceil(Math.max(0, ...dayLabels.map((l) => measureText(l.text, fs, font))) + 8);
    const pitch = Math.max(10 + s.gap, Math.min(20, Math.floor((W - x0) / Math.max(1, this.weeks))));
    const y0 = fs + 8;
    const months: { x: number; text: string }[] = [];
    let end = -Infinity;
    const f = (t: number) => formatTime(locale, t, { month: "short" });
    this.days.forEach((d, i) => {
      if (new Date(d.time).getDate() !== 1 && i !== 0) return;
      if (i === 0 && new Date(d.time).getDate() > 20) return;
      const x = x0 + d.week * pitch, text = f(d.time);
      if (x < end + 4) return;
      months.push({ x, text });
      end = x + measureText(text, fs, font);
    });
    return { W, H: y0 + 7 * pitch, x0, y0, pitch, width: x0 + this.weeks * pitch, dayLabels, months, fs, gap: s.gap };
  }

  private showTip(i: number, L: ReturnType<BkChartCalendar["layout"]>) {
    const d = this.days[i];
    const plot = this.renderRoot.querySelector<HTMLElement>(".plot");
    const locale = this.i18n.locale;
    this.chart.showTooltip({
      title: this.dayText(d.time),
      rows: [{ label: this.valueLabel || chartT(locale, "chartValue"), value: d.value === null ? chartT(locale, "chartNoData") : this.fmt(d.value), color: d.value === null ? undefined : `var(--bk-chart-seq-${rampLevel(d.value, this.lo, this.hi) + 1})`, marker: "rect" }],
      x: L.x0 + (d.week + 0.5) * L.pitch - (plot?.scrollLeft ?? 0), y: L.y0 + d.row * L.pitch,
    });
  }

  private enter(i: number) {
    this.hot = i;
    if (this.layoutCache) this.showTip(i, this.layoutCache);
  }

  private onFocus(e: FocusEvent, i: number) {
    this.active = i;
    this.ring = (e.target as Element).matches(":focus-visible");
    this.enter(i);
  }

  private onBlur() {
    this.ring = false;
    this.hot = -1;
    this.chart.hideTooltip();
  }

  private onLeave() {
    if (this.renderRoot.querySelector(".cell:focus")) return;
    this.hot = -1;
    this.chart.hideTooltip();
  }

  private async onKey(e: KeyboardEvent) {
    const n = this.days.length;
    if (!n) return;
    let i = this.active;
    const month = (dir: number) => {
      const d = new Date(this.days[i].time);
      d.setMonth(d.getMonth() + dir);
      const t = d.getTime();
      return dir > 0 ? this.days.findIndex((x) => x.time >= t) : this.days.findLastIndex((x) => x.time <= t);
    };
    switch (e.key) {
      // The chart draws from left to right in every writing direction: the arrows follow the drawing.
      case "ArrowRight": i += 7; break;
      case "ArrowLeft": i -= 7; break;
      case "ArrowDown": i += 1; break;
      case "ArrowUp": i -= 1; break;
      case "PageDown": { const m = month(1); i = m < 0 ? n - 1 : m; break; }
      case "PageUp": { const m = month(-1); i = m < 0 ? 0 : m; break; }
      case "Home": i = 0; break;
      case "End": i = n - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    i = Math.max(0, Math.min(n - 1, i));
    this.active = i;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.cell[data-i="${i}"]`)?.focus();
  }

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    return {
      caption: this.heading || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartDate"), this.valueLabel || chartT(locale, "chartValue")],
      rows: this.days.filter((d) => d.value !== null).map((d) => [this.dayText(d.time), this.fmt(d.value)]),
    };
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const withData = this.days.filter((d) => d.value !== null);
    if (!withData.length) return "";
    const total = withData.reduce((a, d) => a + d.value!, 0);
    const top = withData.reduce((a, d) => (d.value! > a.value! ? d : a), withData[0]);
    const medium = (t: number) => formatTime(this.i18n.locale, t);
    return chartT(this.i18n.locale, "chartSummaryDays", {
      label: this.heading || chartT(this.i18n.locale, "chartData"), count: withData.length, total: this.fmt(total),
      from: medium(this.days[0].time), to: medium(this.days[this.days.length - 1].time), max: this.fmt(top.value), maxAt: medium(top.time),
    });
  }

  private renderPlot(): TemplateResult {
    if (!this.chart.width) return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    if (!this.days.length) {
      this.layoutCache = null;
      return renderEmptyPlot(locale, this.chart.width, this.chart.height || 120);
    }
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const dayLabels = L.dayLabels.map((l) => svg`<text x=${L.x0 - 8} y=${L.y0 + (l.row + 0.5) * L.pitch} dy="0.32em" text-anchor="end">${l.text}</text>`);
    const months = L.months.map((m) => svg`<text x=${m.x} y=${L.fs + 2}>${m.text}</text>`);
    const size = L.pitch - L.gap;
    const radius = Math.min(4, size / 4);
    const cells = this.days.map((d, i) => svg`<rect class="cell ${d.value === null ? "empty" : ""} ${this.hot === i ? "hot" : ""}" data-level=${d.value === null ? nothing : rampLevel(d.value, this.lo, this.hi)} data-i=${i}
      role="img" aria-label=${chartT(locale, "chartDay", { date: this.dayText(d.time), value: d.value === null ? chartT(locale, "chartNoData") : this.fmt(d.value) })} tabindex=${i === this.active ? 0 : -1}
      x=${L.x0 + d.week * L.pitch + L.gap / 2} y=${L.y0 + d.row * L.pitch + L.gap / 2} width=${size} height=${size} rx=${radius}
      @pointerenter=${() => this.enter(i)} @focus=${(e: FocusEvent) => this.onFocus(e, i)} @blur=${this.onBlur}></rect>`);
    const a = this.days[this.active];
    const ring = this.ring && a ? svg`<rect class="ring" x=${L.x0 + a.week * L.pitch} y=${L.y0 + a.row * L.pitch} width=${L.pitch} height=${L.pitch} rx=${radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot" style=${styleMap({ height: `${L.H + 2}px` })}>
      <svg width=${L.width} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")} @keydown=${this.onKey} @pointerleave=${this.onLeave}>
        <g aria-hidden="true">${dayLabels}${months}</g>
        <g>${cells}</g>
        ${ring}
      </svg>
    </div>`;
  }

  render() {
    const locale = this.i18n.locale;
    return renderFrame({
      locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.chart.hideTooltip(); },
      legend: this.days.length ? renderRamp(locale, this.fmt(this.lo), this.fmt(this.hi)) : nothing,
      plot: this.renderPlot(), model: this.chart.keep("table", () => this.tableModel()), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.chart.keep("summary", () => this.summaryText()), showSummary: this.showSummary,
    });
  }
}

define("bk-chart-calendar", BkChartCalendar);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-calendar": BkChartCalendar; }
}
