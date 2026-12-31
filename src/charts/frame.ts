/**
 * The shared chart frame: everything a chart is made of apart from its plot.
 *
 *   ChartController  container width via ResizeObserver, mark specs read from the --bk-chart-*
 *                    tokens, the tooltip (top-layer popover, hover + keyboard), text measuring
 *   renderFrame()    heading, description, "Show as table" toggle, legend slot, plot or table,
 *                    and the visually hidden table that is always there for screen readers
 *   chartStyles      frame, axes, marks, focus, table, tooltip, forced colours
 *
 * Charts are content (AGENTS.md "Composition model"): no background, border, shadow, radius or
 * outer padding of their own. Put them in a `<bk-surface>` or `<bk-card>`.
 */
import { css, html, nothing, svg, type LitElement, type ReactiveController, type TemplateResult } from "lit";
import { currentLengths } from "../internal/resolve-length.js";
import { resizeObserver } from "../internal/server.js";
import { guard } from "lit/directives/guard.js";
import { styleMap } from "../internal/style-map.js";
import { srOnly, interactive, headingType } from "../internal/styles.js";
import { chartT } from "./i18n.js";
import { CHART_SLOTS, slotColor } from "./chart-tokens.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/charts/frame.js";
import "#bk/i18n/parts/de/charts/frame.js";
// end of texts

/* ------------------------------------------------------------------ data types */

/** One series of a chart: `key` is the row field holding its values. */
export interface ChartSeries {
  key: string;
  label: string;
  /** Any CSS colour instead of the categorical slot (for example `var(--bk-chart-other)` for context series). */
  color?: string;
  /** Categorical slot 1–8 to pin the colour to an entity (default: position in `series`). */
  slot?: number;
  /** In a `toggleable` `bk-chart-line`: the series starts hidden, and the user shows it through the legend. */
  hidden?: boolean;
  /** In a `bk-chart-line`: `break` or `connect` for this series. It overrides the `gaps` attribute of the chart. */
  gaps?: "break" | "connect";
  /** In a vertical `bk-chart-bar`: `line` draws the series as a line with dots over the bars (default `bar`). */
  type?: "bar" | "line";
  /** In a `bk-chart-bar`: `end` gives a line series the value axis at the end of the plot (default `start`, the axis of the bars). */
  axis?: "start" | "end";
  /** In a `bk-chart-bar`: Intl.NumberFormat options of the values of this series (default: the `value-format` of the chart). */
  format?: Intl.NumberFormatOptions;
}

export type ChartRow = Record<string, unknown>;

/** Anything coloured like a series: series, stacked-bar parts, legend items. */
type Colored = Pick<ChartSeries, "color" | "slot">;

export interface TableModel {
  caption: string;
  columns: string[];
  /** First cell of each row is the row header. */
  rows: string[][];
}

export interface TooltipRow {
  label: string;
  value: string;
  color?: string;
  marker?: "rect" | "line";
  active?: boolean;
}

export interface TooltipModel {
  title: string;
  rows: TooltipRow[];
  /** Anchor in plot coordinates (px from the plot's top left). */
  x: number;
  y: number;
  /** `above` the anchor (default, marks) or `beside` it (crosshairs: keeps the lines visible). */
  placement?: "above" | "beside";
}

/** Mark specs read from the tokens (px). */
export interface MarkSpecs {
  barMax: number;
  radius: number;
  gap: number;
  lineWidth: number;
  marker: number;
  ring: number;
  hitMin: number;
  /** Largest bubble diameter (scatter). */
  bubbleMax: number;
  labelSize: number;
  /** Clearance of labels from lines, bars and each other (--bk-space-1). */
  clear: number;
  /** Thickness of the mark of a chosen category (--bk-chart-indicator-width, default --bk-indicator-width). */
  indicator: number;
  font: string;
}

const DEFAULT_SPECS: MarkSpecs = { barMax: 24, radius: 4, gap: 2, lineWidth: 2, marker: 8, ring: 2, hitMin: 24, bubbleMax: 40, labelSize: 12, clear: 4, indicator: 2, font: "system-ui, sans-serif" };

/* ------------------------------------------------------------------ helpers */

/**
 * The colour of series `i` of `count`: its own `color`, its pinned `slot`, the app accent
 * (--bk-chart-single) when it is the only series, else slot i + 1; past 8 the "other" grey.
 */
export function seriesColor(s: Colored, i: number, count = 2): string {
  if (s.color) return s.color;
  if (count === 1 && s.slot === undefined) return "var(--bk-chart-single)";
  return slotColor((s.slot ?? i + 1) - 1);
}

/** The slot number for forced-colours textures (1–8, 0 for custom colours or past 8). */
export function seriesSlot(s: Colored, i: number): number {
  if (s.color) return 0;
  const slot = s.slot ?? i + 1;
  return slot >= 1 && slot <= CHART_SLOTS ? slot : 0;
}

/** The colour of a part of a whole: its `color`, then its `slot`, then the solid colour of its `tone`, then the slot of its position. */
export function partColor(p: Colored & { tone?: string }, i: number): string {
  if (p.color || p.slot !== undefined || !p.tone) return seriesColor(p, i);
  return `var(--bk-${p.tone}-solid)`;
}

/** The slot of a part for the textures in forced colours: a part with a tone has none. */
export function partSlot(p: Colored & { tone?: string }, i: number): number {
  return !p.color && p.slot === undefined && p.tone ? 0 : seriesSlot(p, i);
}

/** The series in effect: the given ones, else every numeric field of the first row except `x`. */
export function inferSeries(series: ChartSeries[] | undefined, data: ChartRow[] | undefined, x: string): ChartSeries[] {
  if (series?.length) return series;
  const first = data?.[0];
  if (!first) return [];
  return Object.keys(first).filter((k) => k !== x && num(first[k]) !== null).map((k) => ({ key: k, label: k }));
}

/** A number out of a row field (numbers and numeric strings), else null. */
export function num(v: unknown): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

let ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null | undefined;
const widths = new Map<string, number>();

/** True when the faces of `font` are loaded (or need no loading): only then is a measured width final. */
function fontReady(font: string) {
  try { return globalThis.document?.fonts?.check(font) ?? true; } catch { return true; }
}

/**
 * Rendered width of `text` in px (canvas measureText: no layout read). A width measured while the
 * font still loads is the fallback font's: the chart does not cache it, and the charts render again when the
 * fonts are in (ChartController).
 */
export function measureText(text: string, size: number, font: string, weight = 400): number {
  const key = `${weight}|${size}|${font}|${text}`;
  let w = widths.get(key);
  if (w !== undefined) return w;
  if (ctx === undefined) {
    try { ctx = typeof OffscreenCanvas !== "undefined" ? new OffscreenCanvas(1, 1).getContext("2d") : document.createElement("canvas").getContext("2d"); } catch { ctx = null; }
  }
  if (ctx) {
    ctx.font = `${weight} ${size}px ${font}`;
    w = ctx.measureText(text).width;
    if (!fontReady(ctx.font)) return w;
  } else w = text.length * size * 0.6;
  if (widths.size > 5000) widths.clear();
  widths.set(key, w);
  return w;
}

/** Shortens `text` with an ellipsis to fit `max` px. */
export function fitText(text: string, max: number, size: number, font: string): string {
  if (measureText(text, size, font) <= max) return text;
  let lo = 0, hi = text.length;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (measureText(text.slice(0, mid) + "…", size, font) <= max) lo = mid; else hi = mid - 1;
  }
  return lo ? text.slice(0, lo) + "…" : "";
}

/**
 * Path of a bar with a rounded data end and a square baseline end. `end` is the side away from
 * the baseline; the function clamps `r` to the bar size.
 */
export function barPath(x: number, y: number, w: number, h: number, r: number, end: "top" | "bottom" | "left" | "right" | "none"): string {
  if (w <= 0 || h <= 0) return "";
  const rr = end === "none" ? 0 : Math.max(0, Math.min(r, end === "top" || end === "bottom" ? Math.min(w / 2, h) : Math.min(h / 2, w)));
  if (!rr) return `M${x},${y}h${w}v${h}h${-w}Z`;
  switch (end) {
    case "top": return `M${x},${y + h}V${y + rr}Q${x},${y} ${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h}Z`;
    case "bottom": return `M${x},${y}H${x + w}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x + rr}Q${x},${y + h} ${x},${y + h - rr}Z`;
    case "right": return `M${x},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x}Z`;
    default: return `M${x + w},${y}V${y + h}H${x + rr}Q${x},${y + h} ${x},${y + h - rr}V${y + rr}Q${x},${y} ${x + rr},${y}Z`;
  }
}

/** Rounded rectangle path (all corners), for segmented bars. */
export function roundRectPath(x: number, y: number, w: number, h: number, r: number): string {
  if (w <= 0 || h <= 0) return "";
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${x + rr},${y}H${x + w - rr}Q${x + w},${y} ${x + w},${y + rr}V${y + h - rr}Q${x + w},${y + h} ${x + w - rr},${y + h}H${x + rr}Q${x},${y + h} ${x},${y + h - rr}V${y + rr}Q${x},${y} ${x + rr},${y}Z`;
}

/* ------------------------------------------------------------------ controller */

type Host = LitElement;

/**
 * Size, mark specs and tooltip of a chart. Observes the element matching `selector` in the
 * shadow root (the plot box) and re-renders the host when its size changes, and when fonts finish
 * loading (the fallback font measured the earlier labels).
 */
export class ChartController implements ReactiveController {
  width = 0;
  height = 0;
  specs: MarkSpecs = DEFAULT_SPECS;
  tooltip: TooltipModel | null = null;
  /** The extra tokens of the host in px (the `extra` of the constructor), read with the mark specs. */
  extra: Record<string, number> = {};
  private ro?: ResizeObserver;
  private el?: Element | null;
  private tipPos = { left: 0, top: 0, below: false, beside: false, align: "center" as "start" | "center" | "end" };
  private readonly host: Host;
  private readonly selector: string;
  private readonly extraTokens: Record<string, number>;

  /**
   * `extra` maps more length tokens of the host to their fallbacks in px (`{ "--bk-chart-donut-width": 24 }`). `ownHeight` tells that
   * the chart makes the height of its plot from its width and its data. Then a new height is its own work and renders nothing.
   */
  constructor(host: Host, selector = ".plot", extra: Record<string, number> = {}, private ownHeight: () => boolean = () => false) {
    this.host = host;
    this.selector = selector;
    this.extraTokens = extra;
    this.extra = { ...extra };
    const request = host.requestUpdate;
    host.requestUpdate = (...options: Parameters<LitElement["requestUpdate"]>) => {
      if (!this.quiet) this.kept.clear();
      request.apply(host, options);
    };
    host.addController(this);
  }

  private kept = new Map<string, unknown>();
  /** The host renders only for the tooltip or the highlight of a mark. */
  private quiet = false;

  /** Renders the host for the tooltip or the highlight of a mark: everything from `keep()` stays. */
  repaint() {
    this.quiet = true;
    try { this.host.requestUpdate(); } finally { this.quiet = false; }
  }

  /**
   * What does not depend on the pointer (the layout, the data table, the summary). The chart computes it again only when
   * something else than the tooltip changes: a move of the pointer over 1000 points then costs no work on the 1000 points.
   */
  keep<T>(name: string, make: () => T): T {
    if (!this.kept.has(name)) this.kept.set(name, make());
    return this.kept.get(name) as T;
  }

  hostUpdated() {
    const el = this.host.renderRoot.querySelector(this.selector);
    if (el !== this.el) {
      this.ro ??= resizeObserver((entries) => this.resized(entries));
      if (this.el) this.ro.unobserve(this.el);
      this.el = el;
      if (el) this.ro.observe(el);
    }
    const tip = this.host.renderRoot.querySelector<HTMLElement>(".tip");
    if (tip?.showPopover) {
      const open = tip.matches(":popover-open");
      if (this.tooltip && !open) tip.showPopover();
      else if (!this.tooltip && open) tip.hidePopover();
    }
  }

  hostConnected() {
    globalThis.document?.fonts?.addEventListener("loadingdone", this.fontsLoaded);
  }

  hostDisconnected() {
    globalThis.document?.fonts?.removeEventListener("loadingdone", this.fontsLoaded);
    this.ro?.disconnect();
    this.el = undefined;
    this.tooltip = null;
    this.syncEscape();
  }

  /** Text was measured in the fallback font while the fonts loaded: lay the chart out again. */
  private fontsLoaded = () => this.host.requestUpdate();

  private resized(entries: ResizeObserverEntry[]) {
    const r = entries[entries.length - 1].contentRect;
    const w = Math.round(r.width), h = Math.round(r.height);
    if (w === this.width && h === this.height) return;
    const own = w === this.width && this.ownHeight();
    this.width = w;
    this.height = h;
    if (own && !this.el?.querySelector("text.empty")) return;
    this.readSpecs();
    this.host.requestUpdate();
  }

  /** Reads the mark-spec tokens once per resize (not in a hot path), as resolved lengths in px. */
  private readSpecs() {
    const px = currentLengths(this.host, {
      "--bk-chart-bar-max": 24, "--bk-chart-bar-radius": 4, "--bk-chart-surface-gap": 2, "--bk-chart-line-width": 2, "--bk-chart-marker-size": 8, "--bk-chart-ring": 2,
      "--bk-chart-hit-min": 24, "--bk-chart-bubble-max": 40, "--bk-chart-label-size": 12, "--bk-space-1": 4, "--bk-indicator-width": 2, "--bk-chart-indicator-width": NaN, ...this.extraTokens,
    });
    const cs = getComputedStyle(this.host);
    this.specs = {
      barMax: px["--bk-chart-bar-max"],
      radius: px["--bk-chart-bar-radius"],
      gap: px["--bk-chart-surface-gap"],
      lineWidth: px["--bk-chart-line-width"],
      marker: px["--bk-chart-marker-size"],
      ring: px["--bk-chart-ring"],
      hitMin: px["--bk-chart-hit-min"],
      bubbleMax: px["--bk-chart-bubble-max"],
      labelSize: px["--bk-chart-label-size"] || parseFloat(cs.fontSize) * 0.85,
      clear: px["--bk-space-1"],
      indicator: Math.max(1, px["--bk-chart-indicator-width"] || px["--bk-indicator-width"]),
      font: cs.fontFamily || DEFAULT_SPECS.font,
    };
    this.extra = Object.fromEntries(Object.keys(this.extraTokens).map((name) => [name, (px as Record<string, number>)[name]]));
  }

  /** Shows the tooltip for a model in plot coordinates (null hides it). */
  showTooltip(model: TooltipModel | null) {
    if (model && this.el) {
      const r = this.el.getBoundingClientRect();
      const left = r.left + model.x, top = r.top + model.y;
      const vw = document.documentElement.clientWidth;
      const beside = model.placement === "beside";
      this.tipPos = { left, top, below: top < 96, beside, align: beside ? (left > vw - 240 ? "end" : "start") : left < 120 ? "start" : left > vw - 120 ? "end" : "center" };
    }
    this.tooltip = model;
    this.syncEscape();
    this.repaint();
  }

  hideTooltip() {
    if (!this.tooltip) return;
    this.tooltip = null;
    this.syncEscape();
    this.repaint();
  }

  /** Esc closes a shown tooltip without moving the pointer (WCAG 1.4.13). The listener exists only while it shows. */
  private onEscape = (e: KeyboardEvent) => {
    if (e.key === "Escape") this.hideTooltip();
  };
  private escapeOn = false;
  private syncEscape() {
    const want = !!this.tooltip;
    if (want === this.escapeOn) return;
    this.escapeOn = want;
    if (want) document.addEventListener("keydown", this.onEscape);
    else document.removeEventListener("keydown", this.onEscape);
  }

  /** The tooltip popover (aria-hidden: the focused mark's name carries the same text). */
  renderTooltip(): TemplateResult {
    const t = this.tooltip;
    const p = this.tipPos;
    const tx = p.beside ? (p.align === "end" ? "calc(-100% - 12px)" : "12px") : p.align === "start" ? "-12px" : p.align === "end" ? "calc(-100% + 12px)" : "-50%";
    const ty = p.beside ? "0" : p.below ? "12px" : "calc(-100% - 12px)";
    const style = { left: `${p.left}px`, top: `${p.top}px`, transform: `translate(${tx}, ${ty})` };
    return html`<div class="tip" part="tooltip" popover="manual" aria-hidden="true" style=${styleMap(style)}>
      ${t ? html`<div class="tip-title">${t.title}</div>
        ${t.rows.map((r) => html`<div class="tip-row ${r.active ? "active" : ""}">
          ${r.color ? html`<span class="key ${r.marker ?? "line"}" style=${styleMap({ "--_bk-chart-c": r.color })}></span>` : nothing}
          <span class="tip-value">${r.value}</span><span class="tip-label">${r.label}</span>
        </div>`)}` : nothing}
    </div>`;
  }
}

/* ------------------------------------------------------------------ frame */

export interface FrameOptions {
  locale: string;
  heading?: string;
  level?: number;
  description?: string;
  bare?: boolean;
  table: boolean;
  onToggle: () => void;
  legend?: TemplateResult | typeof nothing;
  plot: TemplateResult;
  model: TableModel;
  tooltip?: TemplateResult;
  /** Accessible name of the figure when there is no heading. */
  label?: string;
  /** The one-line summary of the data: the description of the figure; visible with `showSummary`. */
  summary?: string;
  showSummary?: boolean;
  /** Controls above the plot (reset zoom). */
  tools?: TemplateResult | typeof nothing;
  /** A status text for screen readers (polite live region), for example the range being selected. */
  status?: string;
}

export function renderTable(model: TableModel, hidden: boolean): TemplateResult {
  const table = html`<table class=${hidden ? nothing : "data"} part=${hidden ? nothing : "table"}>
    <caption class=${hidden ? nothing : "sr-only"}>${model.caption}</caption>
    <thead><tr>${model.columns.map((c, i) => html`<th scope="col" class=${i ? "num" : ""}>${c}</th>`)}</tr></thead>
    <tbody>${model.rows.map((r) => html`<tr>${r.map((c, i) => (i ? html`<td class="num">${c}</td>` : html`<th scope="row">${c}</th>`))}</tr>`)}</tbody>
  </table>`;
  // A table is never narrower than its content: the 1px box around it keeps a hidden table out of the layout.
  return hidden ? html`<div class="sr-only">${table}</div>` : table;
}

/** The plot box of a chart without data: "No data" in the middle. */
export function renderEmptyPlot(locale: string, width: number, height: number): TemplateResult {
  return html`<div class="plot" part="plot"><svg width=${width} height=${height} aria-hidden="true">
    <text class="empty" x=${width / 2} y=${height / 2} text-anchor="middle">${chartT(locale, "chartNoData")}</text></svg></div>`;
}

/**
 * Heading row (heading, description and the table toggle; only with a heading or description and
 * not `bare`), legend, plot or table, the hidden table, the tooltip.
 */
export function renderFrame(o: FrameOptions): TemplateResult {
  const hasHead = !o.bare && (o.heading || o.description);
  const heading = o.heading
    ? o.level ? html`<div class="heading" id="heading" role="heading" aria-level=${o.level} part="heading">${o.heading}</div>`
      : html`<div class="heading" id="heading" part="heading">${o.heading}</div>`
    : nothing;
  const toggle = o.bare ? nothing : html`<button type="button" class="toggle interactive" part="toggle" @click=${o.onToggle}>
    ${chartT(o.locale, o.table ? "chartShowChart" : "chartShowTable")}</button>`;
  const labelled = hasHead && !!o.heading;
  const name = labelled ? undefined : o.label || o.heading;
  return html`<figure part="figure" aria-labelledby=${labelled ? "heading" : nothing} aria-label=${name || nothing}
    aria-describedby=${[hasHead && o.description ? "description" : "", o.summary ? "summary" : ""].filter(Boolean).join(" ") || nothing}>
    ${hasHead ? html`<div class="head">
      <div class="titles">${heading}${o.description ? html`<p class="description" id="description" part="description">${o.description}</p>` : nothing}</div>
      ${toggle}
    </div>` : nothing}
    ${o.tools ?? nothing}
    ${o.table ? renderTable(o.model, false) : html`${o.legend ?? nothing}${o.plot}${guard([o.model], () => renderTable(o.model, true))}`}
    ${o.summary ? html`<p class=${o.showSummary ? "summary" : "sr-only"} id="summary" part=${o.showSummary ? "summary" : nothing}>${o.summary}</p>` : nothing}
    ${o.status !== undefined ? html`<div class="sr-only" role="status">${o.status}</div>` : nothing}
    ${o.tooltip ?? nothing}
  </figure>`;
}

/**
 * SVG patterns for forced-colours mode, where hue can't carry identity: one directional line fill
 * per slot (45° / 135° only, spacing steps), inked in CanvasText. Slot 1 stays solid.
 */
export const textureDefs = () => svg`<defs aria-hidden="true">${[2, 3, 4, 5, 6, 7, 8].map((slot) => {
  const size = [0, 0, 4, 4, 6, 6, 8, 8, 3][slot];
  const angle = slot % 2 ? 135 : 45;
  return svg`<pattern id="bk-tex-${slot}" width=${size} height=${size} patternUnits="userSpaceOnUse" patternTransform="rotate(${angle})">
    <rect class="tex-bg" width=${size} height=${size}></rect><line class="tex-line" x1="0" y1="0" x2="0" y2=${size}></line></pattern>`;
})}</defs>`;

export const chartStyles = [srOnly, interactive, css`
  :host { display: block; min-width: 0; color: var(--bk-text); }
  figure { margin: 0; display: grid; gap: var(--bk-chart-gap, var(--bk-space-3)); min-width: 0; }
  .head { display: flex; align-items: flex-start; justify-content: space-between; gap: var(--bk-space-3); min-width: 0; }
  .titles { display: grid; gap: var(--bk-space-0); min-width: 0; }
  /* The heading has the type of a card heading: a chart in a card reads like the card next to it. */
  .heading {
    font-size: var(--bk-chart-heading-size, var(--bk-type-lead));
    font-weight: var(--bk-chart-heading-weight, var(--bk-weight-heading, var(--bk-weight-semibold))); ${headingType}
    line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); color: var(--bk-chart-heading-color, var(--bk-text));
  }
  .description { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-description-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
  .summary { margin: 0; font-size: var(--bk-type-small); color: var(--bk-chart-summary-color, var(--bk-text-muted)); line-height: var(--bk-line-height-body); }
  .tools { display: flex; justify-content: flex-end; }
  .toggle {
    flex: none; font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium);
    color: var(--bk-chart-toggle-color, var(--bk-link)); background: none; border: 0;
    min-height: var(--bk-chart-hit-min); padding: 0 var(--bk-space-2); border-radius: var(--bk-radius-sm);
  }
  .plot { position: relative; min-width: 0; }
  svg { display: block; overflow: visible; font-family: inherit; }
  svg text { font-size: var(--bk-chart-label-size); fill: var(--bk-chart-label); }
  .tick { font-variant-numeric: tabular-nums; }
  .value-label { fill: var(--bk-chart-value); font-variant-numeric: tabular-nums; }
  .grid { stroke: var(--bk-chart-grid); stroke-width: 1; shape-rendering: crispEdges; }
  .axis { stroke: var(--bk-chart-axis); stroke-width: 1; shape-rendering: crispEdges; }
  .mark { fill: var(--_bk-chart-c); transition: fill var(--bk-duration-fast); }
  .mark.hot { fill: oklch(from var(--_bk-chart-c) calc(l + 0.07) c h); }
  .hit { fill: transparent; outline: none; cursor: default; }
  .hit:focus-visible { stroke: none; } /* a .ring drawn around the focused mark shows focus */
  .ring { fill: none; stroke: var(--bk-accent-solid); stroke-width: var(--bk-focus-width); pointer-events: none; }
  .empty { fill: var(--bk-text-muted); }
  .tex-bg { fill: Canvas; } .tex-line { stroke: CanvasText; stroke-width: 1.5; }

  table.data { width: 100%; border-collapse: collapse; font-size: var(--bk-type-small); }
  table.data th, table.data td {
    text-align: start; padding: var(--bk-space-1) var(--bk-space-2);
    border-bottom: var(--bk-border-width) solid var(--bk-line); font-weight: var(--bk-weight-regular);
  }
  /* Like bk-table: lines separate the rows, the last row has none (the container gives the end). */
  table.data tbody tr:last-child > * { border-bottom: 0; }
  table.data thead th { color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); }
  table.data .num { text-align: end; font-variant-numeric: tabular-nums; }

  .tip {
    position: fixed; inset: auto; margin: 0; pointer-events: none; z-index: var(--bk-z-dropdown);
    min-width: max-content; max-width: var(--bk-chart-tooltip-max-width, var(--bk-popup-width-md));
    padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--bk-radius-md);
    background: var(--bk-chart-tooltip-bg, var(--bk-layer-overlay-bg)); color: var(--bk-text);
    border: var(--bk-border-width) solid var(--bk-chart-tooltip-border, var(--bk-layer-overlay-border));
    box-shadow: var(--bk-chart-tooltip-shadow, var(--bk-layer-overlay-shadow));
    font-size: var(--bk-text-xs); line-height: var(--bk-line-height-tight);
  }
  .tip:not(:popover-open) { display: none; }
  .tip-title { color: var(--bk-text-muted); margin-bottom: var(--bk-space-1); }
  .tip-row { display: flex; align-items: center; gap: var(--bk-space-1-5); padding-block: var(--bk-space-0); }
  .tip-value { font-weight: var(--bk-weight-semibold); font-variant-numeric: tabular-nums; color: var(--bk-text); }
  .tip-label { color: var(--bk-text-muted); }
  .tip-row.active .tip-label { color: var(--bk-text); }
  .key { flex: none; display: inline-block; width: var(--bk-space-3); background: var(--_bk-chart-c); }
  .key.line { height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
  .key.rect { height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }

  @media (forced-colors: active) {
    .mark, .mark.hot { fill: CanvasText; }
    .mark[data-slot="2"] { fill: url(#bk-tex-2); } .mark[data-slot="3"] { fill: url(#bk-tex-3); }
    .mark[data-slot="4"] { fill: url(#bk-tex-4); } .mark[data-slot="5"] { fill: url(#bk-tex-5); }
    .mark[data-slot="6"] { fill: url(#bk-tex-6); } .mark[data-slot="7"] { fill: url(#bk-tex-7); }
    .mark[data-slot="8"] { fill: url(#bk-tex-8); }
    .grid, .axis { stroke: GrayText; }
    svg text { fill: CanvasText; }
    .ring { stroke: Highlight; }
    .key { background: CanvasText; }
  }
`];
