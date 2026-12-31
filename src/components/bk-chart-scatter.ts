import { css, html, nothing, svg, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { axisFormatter, formatValue } from "../charts/format.js";
import { linearScale, niceTicks } from "../charts/scale.js";
import {
  ChartController, chartStyles, measureText, num, renderEmptyPlot, renderFrame, seriesColor, seriesSlot, textureDefs,
  type ChartRow, type TableModel,
} from "../charts/frame.js";
import "./bk-chart-legend.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-scatter.js";
import "#bk/i18n/parts/de/components/bk-chart-scatter.js";
import "#bk/i18n/parts/load/components/bk-chart-scatter.js";
// end of texts

adoptChartTokens();

interface Point { i: number; x: number; y: number; size: number | null; group: string; name: string; j: number }

/**
 * Two measures against each other: one dot per row (latency against payload size, outlier
 * search). `x` and `y` name the numeric fields. `size` turns the dots into bubbles (the area changes
 * with the value, up to `--bk-chart-bubble-max`). `group` colours the dots by category (the
 * categorical slots in order of first appearance, with a legend), and `name` sets the title of the tooltip.
 * Dots overlap translucently with a surface ring.
 *
 * Hover selects the nearest dot. Keyboard: there is one tab stop. The arrow keys move to the nearest dot in
 * that direction, Home and End move to the first and last dot by x, and Esc closes the tooltip. A data
 * table with one row per dot is always there for screen readers. "Show as table" shows it.
 *
 * ```html
 * <bk-chart-scatter heading="Latency by payload" x="kb" y="ms" x-label="KB" y-label="ms" .data=${rows}></bk-chart-scatter>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-scatter
 * @csspart figure - The figure around the heading, the legend and the plot.
 * @csspart heading - The heading.
 * @csspart description - The description.
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart toggle - The "Show as table" button.
 * @csspart plot - The plot box.
 * @csspart table - The visible data table.
 * @csspart tooltip - The tooltip.
 * @cssprop --bk-chart-height - Plot height, including the axis labels (default 240px).
 * @cssprop --bk-chart-marker-size - Diameter of a dot without `size` (default 8px).
 * @cssprop --bk-chart-bubble-max - Diameter of the largest bubble (default 40px).
 * @cssprop --bk-chart-ring - Surface ring around dots (default 2px).
 * @cssprop --bk-chart-surface - Colour of the ring: the surface that the chart is on (default --bk-ground, the background of its card or panel).
 * @cssprop --bk-chart-single - Colour without `group` (default --bk-accent-solid).
 * @cssprop --bk-chart-1 - Categorical colours --bk-chart-1 … --bk-chart-8, by group.
 * @cssprop --bk-chart-grid - Gridlines (default --bk-line).
 * @cssprop --bk-chart-axis - Axis lines (default --bk-line-mid).
 * @cssprop --bk-chart-label - Tick and axis labels (default --bk-text-muted).
 * @cssprop --bk-chart-label-size - Label size (default --bk-text-xs).
 * @cssprop --bk-chart-gap - Space between the heading, the legend and the plot (default --bk-space-3).
 * @cssprop --bk-chart-summary-color - Colour of the visible summary (default --bk-text-muted).
 * @keyboard ←, →, ↑, ↓ - Move to the nearest point in that direction. The chart and its arrow keys use one direction in every writing direction.
 * @keyboard Home, End - Move to the first or last point along the x axis.
 * @keyboard Escape - Hide the tooltip.
 */
export class BkChartScatter extends BkElement {
  static properties = {
    data: { attribute: false, hasChanged: dataChanged },
    x: {},
    y: {},
    size: {},
    group: {},
    name: {},
    xLabel: { attribute: "x-label" },
    yLabel: { attribute: "y-label" },
    sizeLabel: { attribute: "size-label" },
    xFormat: { attribute: "x-format", type: Object },
    yFormat: { attribute: "y-format", type: Object },
    heading: {},
    level: { type: Number },
    description: {},
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
  };

  /** Rows, one per dot. */
  declare data: ChartRow[];
  /** Field of a row that contains the horizontal value (default `x`). */
  declare x: string;
  /** Field of a row that contains the vertical value (default `y`). */
  declare y: string;
  /** Field that contains the size. The dots become bubbles (default none). */
  declare size: string | undefined;
  /** Field that contains the group. The dots use the colour of their group (default none). */
  declare group: string | undefined;
  /** Field that contains the name of a dot, the title of its tooltip (default none). */
  declare name: string | undefined;
  /** Name of the horizontal measure (axis title, tooltip, table). */
  declare xLabel: string | undefined;
  /** Name of the vertical measure. */
  declare yLabel: string | undefined;
  /** Name of the size (default "Size"). */
  declare sizeLabel: string | undefined;
  /** Intl.NumberFormat options for x values. */
  declare xFormat: Intl.NumberFormatOptions | undefined;
  /** Intl.NumberFormat options for y values. */
  declare yFormat: Intl.NumberFormatOptions | undefined;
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

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this);
  private points: Point[] = [];
  private groups: string[] = [];
  private active = 0;
  private hot = -1;
  private ring = false;
  private layoutCache: ReturnType<BkChartScatter["layout"]> | null = null;

  constructor() {
    super();
    this.data = [];
    this.x = "x";
    this.y = "y";
    this.showSummary = false;
    this.table = false;
    this.bare = false;
  }

  static styles = [base, ...chartStyles, css`
    .plot { height: var(--bk-chart-height); }
    .mark { fill-opacity: 0.75; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: var(--bk-chart-ring); outline: none; }
    .axis-title { fill: var(--bk-chart-label); }
    @media (forced-colors: active) { .mark { stroke: Canvas; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (!["data", "x", "y", "size", "group", "name"].some((k) => changed.has(k))) return;
    const groups: string[] = [];
    this.points = [];
    (this.data ?? []).forEach((r, i) => {
      const x = num(r[this.x]), y = num(r[this.y]);
      if (x === null || y === null) return;
      const g = this.group && r[this.group] !== undefined && r[this.group] !== null ? String(r[this.group]) : "";
      if (g && !groups.includes(g)) groups.push(g);
      this.points.push({ i, x, y, size: this.size ? num(r[this.size]) : null, group: g, name: this.name && r[this.name] !== undefined ? String(r[this.name]) : "", j: g ? groups.indexOf(g) : 0 });
    });
    this.groups = groups;
    this.active = Math.min(this.active, Math.max(0, this.points.length - 1));
    this.hot = -1;
  }

  private fx(v: number) { return formatValue(this.i18n.locale, v, this.xFormat); }
  private fy(v: number) { return formatValue(this.i18n.locale, v, this.yFormat); }
  private colorOf(p: Point) { return seriesColor({}, p.j, this.groups.length || 1); }

  private layout() {
    const W = this.chart.width, H = this.chart.height;
    const s = this.chart.specs;
    const fs = s.labelSize, font = s.font, locale = this.i18n.locale;
    const pts = this.points;
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    const top = this.yLabel ? fs + 8 : fs / 2 + 2;
    const bottom = H - (fs + 10 + s.clear) - (this.xLabel ? fs + 6 : 0);
    const yTicks = niceTicks(Math.min(...ys), Math.max(...ys), Math.max(2, Math.round((bottom - top) / 48)), false);
    const fmtY = axisFormatter(locale, yTicks.ticks, this.yFormat);
    const x0 = Math.ceil(Math.max(...yTicks.ticks.map((t) => measureText(fmtY(t), fs, font))) + 8);
    const x1 = W - 12;
    const xTicks = niceTicks(Math.min(...xs), Math.max(...xs), Math.max(2, Math.floor((x1 - x0) / 90)), false);
    const fmtX = axisFormatter(locale, xTicks.ticks, this.xFormat);
    const X = linearScale([xTicks.min, xTicks.max], [x0, x1]);
    const Y = linearScale([yTicks.min, yTicks.max], [bottom, top]);
    // Bubble area follows the size; a dot without size has the marker size
    const sizes = pts.map((p) => p.size).filter((v): v is number => v !== null);
    const smin = Math.min(...sizes), smax = Math.max(...sizes);
    const rmin = s.marker / 2 + 1, rmax = Math.max(rmin, s.bubbleMax / 2);
    const radius = (p: Point) => p.size === null ? rmin : smax > smin ? rmin + (rmax - rmin) * Math.sqrt(Math.max(0, p.size - smin) / (smax - smin)) : (rmin + rmax) / 2;
    const placed = pts.map((p) => ({ p, px: X(p.x), py: Y(p.y), r: radius(p) }));
    return { W, H, X, Y, x0, x1, y0: top, y1: bottom, xTicks, yTicks, fmtX, fmtY, placed, fs, font };
  }

  private labelOf(p: Point): string {
    const locale = this.i18n.locale;
    const x = this.xLabel ? `${this.xLabel} ${this.fx(p.x)}` : this.fx(p.x);
    const y = this.yLabel ? `${this.yLabel} ${this.fy(p.y)}` : this.fy(p.y);
    const who = p.name || p.group;
    let text = chartT(locale, "chartPoint", { group: who ? `${who}: ` : "", x, y });
    if (p.size !== null) text += `, ${this.sizeLabel || chartT(locale, "chartSize")} ${formatValue(locale, p.size)}`;
    return text;
  }

  private show(idx: number) {
    const L = this.layoutCache;
    const q = L?.placed[idx];
    if (!L || !q) return;
    const locale = this.i18n.locale;
    const p = q.p, color = this.colorOf(p);
    const rows = [
      { label: this.xLabel || "x", value: this.fx(p.x), color, marker: "rect" as const },
      { label: this.yLabel || "y", value: this.fy(p.y) },
    ];
    if (p.size !== null) rows.push({ label: this.sizeLabel || chartT(locale, "chartSize"), value: formatValue(locale, p.size) });
    this.hot = idx;
    this.chart.showTooltip({ title: p.name || p.group, rows, x: q.px, y: q.py - q.r });
  }

  private onMove(e: PointerEvent) {
    const L = this.layoutCache;
    if (!L) return;
    const r = (e.currentTarget as SVGSVGElement).getBoundingClientRect();
    const mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = -1, bd = Infinity;
    L.placed.forEach((q, i) => {
      const d = Math.hypot(q.px - mx, q.py - my) - q.r;
      if (d < bd) { bd = d; best = i; }
    });
    if (best < 0 || bd > 12) { if (this.hot >= 0 && !this.renderRoot.querySelector(".mark:focus")) this.leave(); return; }
    if (best !== this.hot) this.show(best);
  }

  private leave() {
    this.hot = -1;
    this.chart.hideTooltip();
  }

  private onFocus(e: FocusEvent, idx: number) {
    this.active = idx;
    this.ring = (e.target as Element).matches(":focus-visible");
    this.show(idx);
  }

  private onBlur() {
    this.ring = false;
    this.leave();
  }

  private async onKey(e: KeyboardEvent) {
    const L = this.layoutCache;
    const n = this.points.length;
    if (!L || !n) return;
    const cur = L.placed[this.active];
    let next = this.active;
    const go = (dx: number, dy: number) => {
      let best = -1, bs = Infinity;
      L.placed.forEach((q, i) => {
        const ax = (q.px - cur.px) * dx, ay = (q.py - cur.py) * dy;
        const along = dx ? ax : ay, across = Math.abs(dx ? q.py - cur.py : q.px - cur.px);
        if (i === this.active || along <= 0.5) return;
        const score = along + 2 * across;
        if (score < bs) { bs = score; best = i; }
      });
      if (best >= 0) next = best;
    };
    switch (e.key) {
      case "ArrowRight": go(1, 0); break;
      case "ArrowLeft": go(-1, 0); break;
      case "ArrowUp": go(0, -1); break;
      case "ArrowDown": go(0, 1); break;
      case "Home": case "End": {
        const sorted = L.placed.map((_, i) => i).sort((a, b) => L.placed[a].px - L.placed[b].px || L.placed[a].py - L.placed[b].py);
        next = e.key === "Home" ? sorted[0] : sorted[n - 1];
        break;
      }
      case "Escape": this.chart.hideTooltip(); return;
      default: return;
    }
    e.preventDefault();
    this.active = next;
    this.requestUpdate();
    await this.updateComplete;
    this.renderRoot.querySelector<SVGElement>(`.mark[data-i="${next}"]`)?.focus();
  }

  private tableModel(): TableModel {
    const locale = this.i18n.locale;
    const columns = [this.name || chartT(locale, "chartCategory"), this.xLabel || "x", this.yLabel || "y"];
    if (this.size) columns.push(this.sizeLabel || chartT(locale, "chartSize"));
    if (this.group) columns.push(chartT(locale, "chartGroup"));
    const rows = this.points.map((p) => {
      const cells = [p.name || String(p.i + 1), this.fx(p.x), this.fy(p.y)];
      if (this.size) cells.push(p.size === null ? "–" : formatValue(locale, p.size));
      if (this.group) cells.push(p.group);
      return cells;
    });
    return { caption: this.heading || chartT(locale, "chartData"), columns, rows };
  }

  private summaryText(): string {
    if (this.summary !== undefined) return this.summary;
    const pts = this.points;
    if (!pts.length) return "";
    const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
    return chartT(this.i18n.locale, "chartSummaryPoints", {
      label: this.heading || chartT(this.i18n.locale, "chartData"), count: pts.length,
      xLabel: this.xLabel || "x", xMin: this.fx(Math.min(...xs)), xMax: this.fx(Math.max(...xs)),
      yLabel: this.yLabel || "y", yMin: this.fy(Math.min(...ys)), yMax: this.fy(Math.max(...ys)),
    });
  }

  private renderPlot(): TemplateResult {
    if (!this.chart.width || !this.chart.height) return html`<div class="plot" part="plot"></div>`;
    const locale = this.i18n.locale;
    if (!this.points.length) {
      this.layoutCache = null;
      return renderEmptyPlot(locale, this.chart.width, this.chart.height);
    }
    const L = this.chart.keep("layout", () => this.layout());
    this.layoutCache = L;
    const { fs } = L;
    const grid = [
      ...L.yTicks.ticks.map((t) => svg`<line class="grid" x1=${L.x0} x2=${L.x1} y1=${Math.round(L.Y(t)) + 0.5} y2=${Math.round(L.Y(t)) + 0.5}></line>
        <text class="tick" x=${L.x0 - 8} y=${L.Y(t)} dy="0.32em" text-anchor="end">${L.fmtY(t)}</text>`),
      ...L.xTicks.ticks.map((t) => svg`<line class="grid" x1=${Math.round(L.X(t)) + 0.5} x2=${Math.round(L.X(t)) + 0.5} y1=${L.y0} y2=${L.y1}></line>
        <text class="tick" x=${L.X(t)} y=${L.y1 + fs + 4 + this.chart.specs.clear} text-anchor="middle">${L.fmtX(t)}</text>`),
    ];
    const titles = [
      this.xLabel ? svg`<text class="axis-title" x=${(L.x0 + L.x1) / 2} y=${L.H - 2} text-anchor="middle">${this.xLabel}</text>` : nothing,
      this.yLabel ? svg`<text class="axis-title" x=${L.x0} y=${fs} text-anchor="start">${this.yLabel}</text>` : nothing,
    ];
    // Big bubbles first, so small ones stay on top
    const order = L.placed.map((_, i) => i).sort((a, b) => L.placed[b].r - L.placed[a].r);
    const dots = order.map((i) => {
      const q = L.placed[i];
      return svg`<circle class="mark ${this.hot === i ? "hot" : ""}" data-i=${i} data-slot=${seriesSlot({}, q.p.j)} style=${styleMap({ "--_bk-chart-c": this.colorOf(q.p) })}
        role="img" aria-label=${this.labelOf(q.p)} tabindex=${i === this.active ? 0 : -1} cx=${q.px} cy=${q.py} r=${q.r}
        @focus=${(e: FocusEvent) => this.onFocus(e, i)} @blur=${this.onBlur}></circle>`;
    });
    const a = L.placed[this.active];
    const ring = this.ring && a ? svg`<circle class="ring" cx=${a.px} cy=${a.py} r=${a.r + 3}></circle>` : nothing;
    return html`<div class="plot" part="plot">
      <svg width=${L.W} height=${L.H} role="group" aria-label=${this.heading || chartT(locale, "chartData")} @keydown=${this.onKey} @pointermove=${this.onMove} @pointerleave=${() => { if (!this.renderRoot.querySelector(".mark:focus")) this.leave(); }}>
        ${this.groups.length > 1 ? textureDefs() : nothing}
        <g aria-hidden="true">${grid}${titles}</g>
        <g>${dots}</g>
        ${ring}
      </svg>
    </div>`;
  }

  render() {
    const locale = this.i18n.locale;
    const legend = this.groups.length >= 2
      ? html`<bk-chart-legend marker="dot" .items=${this.groups.map((g, j) => ({ label: g, color: seriesColor({}, j, this.groups.length) }))}></bk-chart-legend>`
      : nothing;
    return renderFrame({
      locale,
      heading: this.heading, level: this.level, description: this.description, bare: this.bare,
      table: this.table, onToggle: () => { this.table = !this.table; this.leave(); },
      legend, plot: this.renderPlot(), model: this.chart.keep("table", () => this.tableModel()), tooltip: this.chart.renderTooltip(),
      label: this.getAttribute("aria-label") ?? undefined,
      summary: this.chart.keep("summary", () => this.summaryText()), showSummary: this.showSummary,
    });
  }
}

define("bk-chart-scatter", BkChartScatter);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-scatter": BkChartScatter; }
}
