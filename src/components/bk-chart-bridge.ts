import { css, html, nothing, svg, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { markExtent, markStyles, marksSummary, readMarks, renderMarks } from "../charts/marks.js";
import { ChartController, chartStyles, fitText, measureText, renderEmptyPlot, renderFrame, roundRectPath, seriesColor, seriesSlot, type TableModel } from "../charts/frame.js";
import "./bk-chart-mark.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-bridge.js";
import "#bk/i18n/parts/de/components/bk-chart-bridge.js";
import "#bk/i18n/parts/load/components/bk-chart-bridge.js";
// end of texts

adoptChartTokens();

/** One column of a bridge: a step that adds `value` to the running sum, or a total that shows the sum. */
export interface ChartBridgeStep {
  label: string;
  /** The change of a step (positive or negative). A total ignores it. */
  value?: number;
  /** `total` shows the running sum instead of a step: a subtotal or the end. */
  kind?: "step" | "total";
  /** Any CSS colour instead of the categorical slot of the step. */
  color?: string;
  /** Categorical slot 1–8 (default: the position among the steps). */
  slot?: number;
}

interface Column {
  i: number; label: string; total: boolean; change: number; from: number; to: number;
  color: string; slot: number; x: number; w: number;
}

/**
 * A bridge chart (in finance often called a waterfall). It goes from a start value over steps up and down to an end value. Each
 * step floats from the sum before it to the sum after it. A dashed line joins the columns, and a total shows the sum.
 * For example: old salary, plus value retention, plus a real raise, gives the new salary.
 *
 * ```html
 * <bk-chart-bridge heading="New salary" end-label="New salary">
 *   <bk-chart-mark value="4380" label="Purchasing power of then"></bk-chart-mark>
 * </bk-chart-bridge>
 * <script>chart.data = [{ label: "Old salary", value: 4200 }, { label: "Value retention", value: 180 }, { label: "Raise", value: 120 }];</script>
 * ```
 *
 * - **The values are changes.** The first value starts from zero, so it is the start: a total. `kind: "total"` shows the
 *   sum so far (a subtotal). `end-label` adds the end total.
 * - **Colours have a meaning.** Each step has its own colour of the chart palette (`color` or `slot` sets it), so a
 *   step has the same colour as the same thing in the rest of the app. The totals are neutral. `variant="change"` colours by
 *   direction instead: a step up in success, a step down in danger.
 * - **Each column shows its name.** Its name and its value are above it: a step with its sign ("+180"), a total as it
 *   is, the end total in bold and larger.
 * - **A scale above zero.** `min` starts the scale at a value, so small steps on a large start have more space. The totals then
 *   are level lines, not columns from a cut baseline (such a column would show the start as a fraction of the end). A
 *   break mark at the baseline shows the start of the scale.
 * - **Reference lines** are `<bk-chart-mark>` children, as in the other charts: a target, the purchasing power of then.
 *
 * Hover and keyboard focus (one tab stop, arrow keys) show the change and the sum. The data table is always there for
 * screen readers. This is content without a surface. Put it in a `<bk-card>` or a `<bk-surface>`.
 *
 * i18n keys: `chartData`, `chartChange`, `chartTotal`, `chartCategory`, `chartSummaryBridge`, `chartNoData`.
 *
 * @tag bk-chart-bridge
 * @slot - `bk-chart-mark` elements (reference lines and bands). They draw nothing in the light DOM.
 * @csspart figure - The figure.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart plot - The plot.
 * @csspart toggle - The "Show as table" button.
 * @csspart table - The visible table.
 * @csspart summary - The visible summary (`show-summary`).
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, including the labels (default 240px).
 * @cssprop --bk-chart-bridge-total - Colour of a total (default --bk-text-muted: neutral).
 * @cssprop --bk-chart-bridge-up - Colour of a step up with `variant="change"` (default --bk-success-solid).
 * @cssprop --bk-chart-bridge-down - Colour of a step down with `variant="change"` (default --bk-danger-solid).
 * @cssprop --bk-chart-bridge-connector - Colour of the line between the columns and of the break mark (default --bk-chart-axis).
 * @cssprop --bk-chart-band-opacity - Opacity of a shaded `bk-chart-mark` band (default 0.12).
 * @cssprop --bk-chart-gap - Space between the heading and the plot (default --bk-space-3).
 * @keyboard ←, → - Move to the column before or after.
 * @keyboard Home, End - Move to the first or the last column.
 * @keyboard Escape - Hide the tooltip.
 * @a11y A `figure` that its heading names and its summary describes. The plot is one tab stop. Each column is an `img` with the name "label: change, sum". A table with the category, the change and the sum is always there for screen readers.
 */
export class BkChartBridge extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    variant: { reflect: true, useDefault: true },
    heading: {},
    level: { type: Number },
    description: {},
    endLabel: { attribute: "end-label" },
    min: { type: Number },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
  };

  /** The columns, in order: steps (changes) and totals. */
  declare data: ChartBridgeStep[];
  /** `default`: each step in its own colour, the totals neutral. `change`: steps up in success, steps down in danger. */
  declare variant: "default" | "change";
  /** Plain-text heading. */
  declare heading: string | undefined;
  /** Heading level (default: no heading role, a figure caption). */
  declare level: number | undefined;
  /** A line under the heading. */
  declare description: string | undefined;
  /** Adds a total at the end with this name. It shows the end value. */
  declare endLabel: string | undefined;
  /** The value where the scale starts (default 0). The totals then are level lines, and a break mark shows the start. */
  declare min: number | undefined;
  /** Shows the data as a table instead of the plot. */
  declare table: boolean;
  /** No heading row, no toggle. */
  declare bare: boolean;
  /** `Intl.NumberFormat` options for the values (a currency, a unit). */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /** Replaces the generated one-line summary (the description of the figure). */
  declare summary: string | undefined;
  /** Shows the summary under the chart. */
  declare showSummary: boolean;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private hot = -1;
  private active = 0;
  private ring = false;

  constructor() {
    super();
    this.data = [];
    this.variant = "default";
    this.table = false;
    this.bare = false;
    this.showSummary = false;
  }

  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    .mark { fill: var(--_bk-chart-c); }
    .mark.total { fill: var(--bk-chart-bridge-total, var(--bk-text-muted)); }
    :host([variant="change"]) .mark.up { fill: var(--bk-chart-bridge-up, var(--bk-success-solid)); }
    :host([variant="change"]) .mark.down { fill: var(--bk-chart-bridge-down, var(--bk-danger-solid)); }
    .mark.hot { opacity: 0.85; }
    .connector { stroke: var(--bk-chart-bridge-connector, var(--bk-chart-axis)); stroke-width: 1; stroke-dasharray: 3 3; fill: none; }
    .baseline { stroke: var(--bk-chart-axis); stroke-width: 1; }
    .break { stroke: var(--bk-chart-bridge-connector, var(--bk-chart-axis)); stroke-width: 1.5; fill: none; }
    .value { fill: var(--bk-chart-value, var(--bk-text)); font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; }
    .value.end { font-weight: var(--bk-weight-bold, 700); }
    .name { fill: var(--bk-chart-label, var(--bk-text-muted)); }
    .scale { fill: var(--bk-chart-label, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    @media (forced-colors: active) { .mark, .mark.total { fill: CanvasText; } .connector, .baseline, .break { stroke: CanvasText; } }
  `, markStyles];

  private fmt(v: number, sign = false) {
    return formatValue(this.i18n.locale, v, sign ? { ...this.valueFormat, signDisplay: "exceptZero" } : this.valueFormat);
  }

  /** The columns with their sums: a step goes from the sum before it to the sum after it, a total from zero. */
  private columns(): Omit<Column, "x" | "w">[] {
    let sum = 0, step = 0;
    const rows = (this.data ?? []).filter((d) => d && (d.kind === "total" || Number.isFinite(d.value)));
    const cols = rows.map((d, i) => {
      if (d.kind === "total") return { i, label: d.label, total: true, change: 0, from: 0, to: sum, color: "", slot: 0 };
      const from = sum;
      sum += d.value!;
      // The first column is the start: a total. The steps after it count their colours from the first slot.
      if (i === 0) return { i, label: d.label, total: true, change: d.value!, from, to: sum, color: "", slot: 0 };
      const own = { color: d.color, slot: d.slot };
      const color = seriesColor(own, step), slot = seriesSlot(own, step);
      step++;
      return { i, label: d.label, total: false, change: d.value!, from, to: sum, color, slot };
    });
    if (this.endLabel && cols.length) cols.push({ i: cols.length, label: this.endLabel, total: true, change: 0, from: 0, to: sum, color: "", slot: 0 });
    return cols;
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("data")) this.active = Math.min(this.active, Math.max(0, this.columns().length - 1));
  }

  private name(c: Omit<Column, "x" | "w">) {
    return c.total ? `${c.label}: ${this.fmt(c.to)}` : `${c.label}: ${this.fmt(c.change, true)}, ${this.fmt(c.to)}`;
  }

  private tooltip(c: Column, y: number) {
    const t = (k: "chartChange" | "chartTotal") => chartT(this.i18n.locale, k);
    return {
      title: c.label,
      rows: c.total ? [{ label: t("chartTotal"), value: this.fmt(c.to) }]
        : [{ label: t("chartChange"), value: this.fmt(c.change, true), color: c.color, marker: "rect" as const }, { label: t("chartTotal"), value: this.fmt(c.to) }],
      x: c.x + c.w / 2, y,
    };
  }

  private async onKey(e: KeyboardEvent) {
    const n = this.columns().length;
    if (!n) return;
    const back = getComputedStyle(this).direction === "rtl" ? 1 : -1;
    let k = this.active;
    switch (e.key) {
      case "ArrowLeft": k = Math.min(n - 1, Math.max(0, k + back)); break;
      case "ArrowRight": k = Math.min(n - 1, Math.max(0, k - back)); break;
      case "Home": k = 0; break;
      case "End": k = n - 1; break;
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    this.active = k;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.hit[data-i="${k}"]`)?.focus();
  }

  /** The name of a column in at most two lines of the width of its band. A longer name ends with an ellipsis. */
  private nameLines(text: string, max: number, fs: number, font: string): string[] {
    if (measureText(text, fs, font) <= max) return [text];
    const words = text.split(/\s+/);
    let first = "";
    while (words.length && measureText(first ? `${first} ${words[0]}` : words[0], fs, font) <= max) first = first ? `${first} ${words.shift()}` : words.shift()!;
    if (!first) return [fitText(text, max, fs, font)];
    return words.length ? [first, fitText(words.join(" "), max, fs, font)] : [first];
  }

  private renderPlot() {
    const W = this.chart.width, H = this.chart.height, locale = this.i18n.locale;
    const base = this.columns();
    if (!W || !H) return html`<div class="plot" part="plot"></div>`;
    if (!base.length) return renderEmptyPlot(locale, W, H);
    const s = this.chart.specs, fs = s.labelSize, font = s.font;
    const marks = readMarks(this);
    const line = Math.round(fs * 1.3), big = Math.round(fs * 1.25);
    const floor = Number.isFinite(this.min) ? this.min! : 0;
    const level = floor !== 0;
    // A scale above zero names its start at the baseline, in a gutter before the columns.
    const gutter = level ? measureText(this.fmt(floor), fs, font) + 3 * s.clear : 0;
    const band = (W - gutter) / base.length;
    // The names and values stand above the columns: up to two lines of the name and one of the value.
    const names = base.map((c) => this.nameLines(c.label, band - s.clear, fs, font));
    const rows = Math.max(...names.map((n) => n.length));
    const top = rows * line + big + 2 * s.clear, bottom = s.clear + (level ? fs / 2 : 0);
    const ext = markExtent(marks);
    const values = base.flatMap((c) => (c.total && level ? [c.to] : [c.from, c.to]));
    const lo = Math.min(floor, ...values, ...(ext ? [ext[0]] : [])), hi = Math.max(floor, ...values, ...(ext ? [ext[1]] : []));
    const span = hi - lo || 1;
    const y = (v: number) => top + (hi - v) / span * (H - top - bottom);
    const w = Math.max(2, Math.min(band * 0.6, s.barMax * 3));
    const thick = Math.max(3, Math.round(s.lineWidth * 1.5));
    const last = base.length - 1;
    // A total stands on the start of the scale, or is a level line on a scale above zero.
    const cols: Column[] = base.map((c, i) => ({ ...c, from: c.total ? floor : c.from, x: gutter + i * band + (band - w) / 2, w }));
    const topOf = (c: Column) => (c.total && level ? y(c.to) - thick / 2 : y(Math.max(c.from, c.to)));
    const bottomOf = (c: Column) => (c.total && level ? topOf(c) + thick : y(Math.min(c.from, c.to)));
    const focusable = cols.some((c) => c.i === this.active) ? this.active : 0;
    const drawn = cols.map((c, i) => {
      const kind = c.total ? "total" : c.change >= 0 ? "up" : "down";
      const y0 = topOf(c), y1 = bottomOf(c);
      const end = c.total && i === last && i > 0;
      const value = c.total ? this.fmt(c.to) : this.fmt(c.change, true);
      const vy = y0 - s.clear, vs = end ? big : fs;
      const lines = names[i];
      const cx = c.x + c.w / 2;
      return svg`<g style=${styleMap({ "--_bk-chart-c": c.color || "currentColor" })}>
        <path class="mark ${kind} ${this.hot === c.i ? "hot" : ""}" data-slot=${c.slot || nothing}
          d=${roundRectPath(c.x, y0, c.w, Math.max(1, y1 - y0), Math.min(s.radius, c.w / 2, (y1 - y0) / 2))}></path>
        <text class="value ${end ? "end" : ""}" x=${cx} y=${vy} text-anchor="middle" font-size=${vs}>${value}</text>
        ${lines.map((t, k) => svg`<text class="name" x=${cx} y=${vy - vs - s.clear / 2 - (lines.length - 1 - k) * line} text-anchor="middle">${t}</text>`)}
      </g>`;
    });
    const connectors = cols.slice(0, -1).map((c, i) => {
      const next = cols[i + 1], at = y(c.to);
      return svg`<line class="connector" x1=${c.x + c.w} x2=${next.x} y1=${at} y2=${at}></line>`;
    });
    const by = y(floor);
    const baseline = svg`<line class="baseline" x1=${gutter ? gutter - s.clear : 0} x2=${W} y1=${by} y2=${by}></line>`;
    // The break mark: two short slashes across the baseline, the start of the scale before them.
    const bx = gutter - 2 * s.clear;
    const brk = level ? svg`<path class="break" d=${`M${bx},${by + 4}l4,-8M${bx + 4},${by + 4}l4,-8`}></path>
      <text class="scale" x="0" y=${by} dy="0.35em">${this.fmt(floor)}</text>` : nothing;
    const geo = renderMarks(marks, {
      vertical: true, x0: gutter, x1: W, y0: 0, y1: by, value: y,
      span: (raw) => { const k = cols.findIndex((c) => c.label === raw); return k < 0 ? null : [gutter + k * band, gutter + (k + 1) * band]; },
      // A rising bridge leaves its lower start free: the label of a line stands there, not on the columns at the end.
      fs, font, inset: s.clear, fmt: (v) => this.fmt(v), labelAt: cols.at(-1)!.to >= cols[0].to ? "start" : "end",
      labelMax: (cols[1]?.x ?? W) - gutter - 2 * s.clear,
    }, locale);
    const hits = cols.map((c) => svg`<rect class="hit" data-i=${c.i} role="img" aria-label=${this.name(c)} tabindex=${c.i === focusable ? 0 : -1}
      x=${gutter + c.i * band} y="0" width=${band} height=${H}
      @pointerenter=${() => { this.hot = c.i; this.chart.showTooltip(this.tooltip(c, topOf(c))); this.chart.repaint(); }}
      @focus=${(e: FocusEvent) => { this.active = c.i; this.hot = c.i; this.ring = (e.target as Element).matches(":focus-visible"); this.chart.showTooltip(this.tooltip(c, topOf(c))); this.chart.repaint(); }}
      @blur=${() => { this.ring = false; this.hot = -1; this.chart.hideTooltip(); this.chart.repaint(); }}></rect>`);
    const a = this.ring ? cols.find((c) => c.i === this.active) : undefined;
    const ring = a ? svg`<rect class="ring" x=${a.x - 3} y=${topOf(a) - 3} width=${a.w + 6} height=${Math.max(1, bottomOf(a) - topOf(a)) + 6} rx=${s.radius + 2}></rect>` : nothing;
    return html`<div class="plot" part="plot">
      <svg width=${W} height=${H} role="group" aria-label=${this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData")}
        @keydown=${this.onKey} @pointerleave=${() => { if (!this.renderRoot.querySelector(".hit:focus")) { this.hot = -1; this.chart.hideTooltip(); this.chart.repaint(); } }}>
        <g aria-hidden="true">${geo.back}${baseline}${brk}${connectors}${drawn}${geo.front}</g>
        <g>${hits}</g>
        ${ring}
      </svg>
    </div>`;
  }

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    return {
      caption: this.heading || this.getAttribute("aria-label") || chartT(locale, "chartData"),
      columns: [chartT(locale, "chartCategory"), chartT(locale, "chartChange"), chartT(locale, "chartTotal")],
      rows: this.columns().map((c) => [c.label, c.total ? "–" : this.fmt(c.change, true), this.fmt(c.to)]),
    };
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const cols = this.columns(), steps = cols.filter((c) => !c.total);
    if (!cols.length) return "";
    const locale = this.i18n.locale;
    const label = this.heading || this.getAttribute("aria-label") || chartT(locale, "chartTotal");
    const top = steps.reduce((m, c) => (Math.abs(c.change) > Math.abs(m.change) ? c : m), steps[0] ?? cols[0]);
    const text = chartT(locale, "chartSummaryBridge", {
      label, first: this.fmt(cols[0].to), last: this.fmt(cols.at(-1)!.to), count: Math.max(1, steps.length), top: top.label, change: this.fmt(top.change, true),
    });
    const marks = marksSummary(locale, readMarks(this), (v) => this.fmt(v), (raw) => String(raw));
    return marks ? `${text} ${marks}` : text;
  }

  render() {
    return renderFrame({
      locale: this.i18n.locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.chart.hideTooltip(); },
      legend: nothing, plot: this.renderPlot(), model: this.chart.keep("table", () => this.tableModel()), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.chart.keep("summary", () => this.summaryText()), showSummary: this.showSummary,
    });
  }
}

define("bk-chart-bridge", BkChartBridge);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-bridge": BkChartBridge; }
}
