/**
 * Reference marks of a chart (`<bk-chart-mark>` children): lines and bands on the value axis or
 * on the category axis. The chart reads them, draws them behind (bands) and in front of (lines)
 * its marks and lists them in its summary. Pure geometry, no DOM reads.
 */
import { css, svg, nothing, type TemplateResult } from "lit";
import { styleMap } from "../internal/style-map.js";
import { chartT } from "./i18n.js";
import { fitText, measureText, num } from "./frame.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/charts/marks.js";
import "#bk/i18n/parts/de/charts/marks.js";
import "#bk/i18n/parts/load/charts/marks.js";
// end of texts

export type MarkTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";

export interface ChartMarkSpec {
  /** `value` (default): a position on the value axis. `category`: a position on the x or category axis. */
  axis: "value" | "category";
  value?: unknown;
  from?: unknown;
  to?: unknown;
  label: string;
  /** A short visible label (for example a number) that the chart draws at the mark instead of `label`. */
  short: string;
  tone: MarkTone;
  /** The app highlights the mark. */
  active: boolean;
  /** The `bk-chart-mark` element of the spec. */
  el?: Element;
}

/** A mark that the user can reach: an event on the category axis, with the box of its label (px). */
export interface MarkPoint {
  spec: ChartMarkSpec;
  /** Position of the line. */
  x: number;
  box: { x: number; y: number; w: number; h: number };
}

/** Where a mark goes: the plot box and the scales of the chart. */
export interface MarkGeometry {
  /** The value axis runs vertically (lines, columns); false for horizontal bars. */
  vertical: boolean;
  x0: number; x1: number; y0: number; y1: number;
  /** Pixel position of a value. */
  value: (v: number) => number;
  /** Pixel extent [start, end] of a category-axis position (a point for lines, a band for bars); null when it is not in the data or not in view. */
  span: (raw: unknown) => [number, number] | null;
  fs: number;
  font: string;
  /** Clearance of a label from the plot edge and from its line (px). */
  inset: number;
  /** The smallest width of the hit area of a short label (px): the areas of two labels in one row do not overlap. */
  hitMin?: number;
  /** Formats a value for the label of a value-axis line. */
  fmt: (v: number) => string;
  /** Where the label of a horizontal line stands: above it at the `end` of the plot (default), or above it at the `start`, in lines into the room before the first mark of a rising chart. */
  labelAt?: "start" | "end";
  /** The widest room for the label at the start (px): a longer label breaks into lines at its spaces. */
  labelMax?: number;
}

/** The mark specs among the children of `host` (light DOM `bk-chart-mark` elements). */
export function readMarks(host: Element): ChartMarkSpec[] {
  const out: ChartMarkSpec[] = [];
  for (const el of host.children) {
    if (el.localName !== "bk-chart-mark") continue;
    const m = el as unknown as { axis?: string; value?: unknown; from?: unknown; to?: unknown; label?: string; short?: string; tone?: string; active?: boolean };
    const has = (v: unknown) => v !== undefined && v !== null && v !== "";
    if (!has(m.value) && !(has(m.from) && has(m.to))) continue;
    out.push({
      axis: m.axis === "category" ? "category" : "value",
      value: has(m.value) ? m.value : undefined,
      from: has(m.from) ? m.from : undefined,
      to: has(m.to) ? m.to : undefined,
      label: m.label ?? "",
      short: m.short ?? "",
      tone: (m.tone as MarkTone) || "neutral",
      active: !!m.active,
      el,
    });
  }
  return out;
}

/** The colour of a mark: neutral marks use the reference token, tones their derived text colour. */
export const markColor = (tone: MarkTone) => (tone === "neutral" ? "var(--bk-chart-reference)" : `var(--bk-${tone}-text)`);

/** Lowest and highest value of the value-axis marks, so the axis includes them; null without any. */
export function markExtent(marks: ChartMarkSpec[]): [number, number] | null {
  let lo = Infinity, hi = -Infinity;
  for (const m of marks) {
    if (m.axis !== "value") continue;
    for (const raw of [m.value, m.from, m.to]) {
      const v = num(raw);
      if (v !== null) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
    }
  }
  return lo <= hi ? [lo, hi] : null;
}

/** "Target at 70, Release at Oct 14": the marks for the summary. */
export function marksSummary(locale: string, marks: ChartMarkSpec[], fmtValue: (v: number) => string, fmtCategory: (raw: unknown) => string): string {
  if (!marks.length) return "";
  const fmt = (m: ChartMarkSpec, raw: unknown) => (m.axis === "value" ? fmtValue(num(raw) ?? NaN) : fmtCategory(raw));
  const parts = marks.map((m) => {
    const label = m.label || m.short || chartT(locale, "chartReference");
    return m.value !== undefined ? chartT(locale, "chartMarkAt", { label, value: fmt(m, m.value) })
      : chartT(locale, "chartMarkRange", { label, from: fmt(m, m.from), to: fmt(m, m.to) });
  });
  return chartT(locale, "chartSummaryMarks", { marks: parts.join("; ") });
}

/**
 * The drawing of the marks: `back` goes under the data (bands), `front` over it (lines and labels).
 * `points` are the events on the category axis (a vertical line), in x order, with the box of their label.
 */
export function renderMarks(marks: ChartMarkSpec[], g: MarkGeometry, locale: string): { back: TemplateResult[]; front: TemplateResult[]; points: MarkPoint[] } {
  const back: TemplateResult[] = [], front: TemplateResult[] = [], points: MarkPoint[] = [];
  const rows: [number, number][][] = []; // label extents per row of the top labels
  // Short labels: a pill centred on its line at the top of the plot. Pills that overlap go into the next row, in the order of the marks.
  const pillRows: [number, number][][] = [];
  const pillH = Math.round(g.fs + 6);
  const pill = (text: string, x: number) => {
    const w = Math.max(pillH, Math.ceil(measureText(text, g.fs, g.font)) + 8);
    const a = Math.round(Math.min(Math.max(x - w / 2, g.x0), g.x1 - w)), b = a + w;
    // The extent in the row: the pill with 1px on each side, or its hit area where that is wider.
    const over = Math.max(1, ((g.hitMin ?? 0) - w) / 2);
    let row = 0;
    while ((pillRows[row] ?? []).some(([s, e]) => a - over < e && b + over > s)) row++;
    (pillRows[row] ??= []).push([a - over, b + over]);
    return { x: a, y: Math.round(g.y0) + row * (pillH + 2), w, h: pillH };
  };
  const topLabel = (text: string, x: number, flip: boolean) => {
    const w = measureText(text, g.fs, g.font);
    const a = flip ? x - 4 - w : x + 4, b = a + w;
    let row = 0;
    while ((rows[row] ?? []).some(([s, e]) => a < e + 4 && b > s - 4)) row++;
    (rows[row] ??= []).push([a, b]);
    return { y: g.y0 + g.fs + row * (g.fs + 4), flip };
  };
  for (const m of marks) {
    const style = { "--_bk-chart-c": markColor(m.tone) };
    const cls = m.active ? "mark active" : "mark";
    const label = m.label || (m.axis === "value" && m.value !== undefined ? chartT(locale, "chartReference") : "");
    // Pixel extent along the axis the mark sits on
    let a: number, b: number;
    if (m.axis === "value") {
      const v1 = num(m.value ?? m.from), v2 = num(m.value ?? m.to);
      if (v1 === null || v2 === null) continue;
      a = g.value(v1); b = g.value(v2);
    } else {
      const s1 = g.span(m.value ?? m.from), s2 = g.span(m.value ?? m.to);
      if (!s1 || !s2) continue;
      a = m.value !== undefined ? (s1[0] + s1[1]) / 2 : Math.min(s1[0], s2[0]);
      b = m.value !== undefined ? a : Math.max(s1[1], s2[1]);
    }
    const lo = Math.min(a, b), hi = Math.max(a, b);
    // A horizontal mark (value axis vertical, or category axis of horizontal bars) spans the plot width
    const horizontal = m.axis === "value" ? g.vertical : !g.vertical;
    const [p0, p1] = horizontal ? [g.y0, g.y1] : [g.x0, g.x1];
    if (hi < p0 - 0.5 || lo > p1 + 0.5) continue;
    const l = Math.max(p0, lo), h = Math.min(p1, hi);
    if (m.value !== undefined) {
      const at = Math.round((lo + hi) / 2) + 0.5;
      if (horizontal) {
        const text = fitText(m.axis === "value" ? `${label} ${g.fmt(num(m.value)!)}`.trim() : label, g.x1 - g.x0 - g.inset, g.fs, g.font);
        const start = g.labelAt === "start";
        if (start) {
          // Over the line at the start: the label breaks at its spaces into the room before the first mark of the chart.
          const full = m.axis === "value" ? `${label} ${g.fmt(num(m.value)!)}`.trim() : label;
          const lines = wrapText(full, g.labelMax ?? g.x1 - g.x0 - g.inset, g.fs, g.font);
          front.push(svg`<g style=${styleMap(style)}><line class="mark-line" x1=${g.x0} x2=${g.x1} y1=${at} y2=${at}></line>
            ${lines.map((t, k) => svg`<text class="mark-label" x=${g.x0 + g.inset} y=${at - g.inset - 2 - (lines.length - 1 - k) * Math.round(g.fs * 1.3)}>${t}</text>`)}</g>`);
          continue;
        }
        front.push(svg`<g style=${styleMap(style)}><line class="mark-line" x1=${g.x0} x2=${g.x1} y1=${at} y2=${at}></line>
          ${text ? svg`<text class="mark-label" x=${g.x1 - g.inset} y=${at - g.inset - 2} text-anchor="end">${text}</text>` : nothing}</g>`);
      } else if (m.short) {
        const p = pill(m.short, at);
        front.push(svg`<g class=${cls} style=${styleMap(style)}><line class="mark-line" x1=${at} x2=${at} y1=${g.y0} y2=${g.y1}></line>
          <rect class="mark-pill" x=${p.x + 0.5} y=${p.y + 0.5} width=${p.w - 1} height=${p.h - 1} rx=${(p.h - 1) / 2}></rect>
          <text class="mark-short" x=${p.x + p.w / 2} y=${p.y + p.h / 2} dy="0.35em" text-anchor="middle">${m.short}</text></g>`);
        if (m.axis === "category") points.push({ spec: m, x: at, box: p });
      } else {
        const text = label ? fitText(label, g.x1 - g.x0, g.fs, g.font) : "";
        const flip = at + 8 + measureText(text, g.fs, g.font) > g.x1;
        const t = text ? topLabel(text, at, flip) : null;
        front.push(svg`<g class=${cls} style=${styleMap(style)}><line class="mark-line" x1=${at} x2=${at} y1=${g.y0} y2=${g.y1}></line>
          ${t ? svg`<text class="mark-label" x=${flip ? at - 4 : at + 4} y=${t.y} text-anchor=${flip ? "end" : "start"}>${text}</text>` : nothing}</g>`);
        if (m.axis === "category") {
          const w = t ? measureText(text, g.fs, g.font) : 0;
          points.push({ spec: m, x: at, box: t ? { x: flip ? at - 4 - w : at, y: t.y - g.fs, w: w + 4, h: g.fs + 4 } : { x: at, y: g.y0, w: 0, h: 0 } });
        }
      }
    } else if (horizontal) {
      back.push(svg`<g style=${styleMap(style)}><rect class="mark-band" x=${g.x0} y=${l} width=${g.x1 - g.x0} height=${Math.max(1, h - l)}></rect>
        ${label ? svg`<text class="mark-label" x=${g.x1 - g.inset} y=${l + g.fs + g.inset} text-anchor="end">${fitText(label, g.x1 - g.x0 - 2 * g.inset, g.fs, g.font)}</text>` : nothing}</g>`);
    } else {
      const text = label ? fitText(label, Math.max(0, h - l - 8), g.fs, g.font) : "";
      const t = text ? topLabel(text, l, false) : null;
      back.push(svg`<g style=${styleMap(style)}><rect class="mark-band" x=${l} y=${g.y0} width=${Math.max(1, h - l)} height=${g.y1 - g.y0}></rect>
        ${t ? svg`<text class="mark-label" x=${l + 4} y=${t.y}>${text}</text>` : nothing}</g>`);
    }
  }
  points.sort((p, q) => p.x - q.x);
  return { back, front, points };
}

/** A text in lines of at most `max` px, broken at spaces; a word that is longer keeps its own line and ends with an ellipsis. */
function wrapText(text: string, max: number, fs: number, font: string): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measureText(next, fs, font) > max) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines.map((l) => fitText(l, max, fs, font));
}

/** Styles for the drawing of renderMarks(): shared by the charts that take marks. */
export const markStyles = css`
  .mark-line { stroke: var(--_bk-chart-c); stroke-width: 1; stroke-dasharray: 4 3; shape-rendering: crispEdges; }
  .mark-band { fill: var(--_bk-chart-c); opacity: var(--bk-chart-band-opacity); stroke: none; }
  .mark-label { fill: var(--_bk-chart-c); paint-order: stroke; stroke: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke-width: 3px; stroke-linejoin: round; }
  .mark-pill { fill: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); stroke: var(--_bk-chart-c); stroke-width: 1; }
  .mark-short { fill: var(--_bk-chart-c); font-weight: var(--bk-weight-semibold); }
  .mark.active .mark-line { stroke-width: var(--bk-chart-line-width); stroke-dasharray: none; }
  .mark.active .mark-label { font-weight: var(--bk-weight-semibold); }
  .mark.active .mark-pill { fill: var(--_bk-chart-c); }
  .mark.active .mark-short { fill: var(--bk-chart-surface, var(--bk-ground, var(--bk-layer-raised-bg))); }
  @media (forced-colors: active) {
    .mark-line { stroke: GrayText; } .mark-band { fill: GrayText; } .mark-label { fill: CanvasText; stroke: Canvas; }
    .mark-pill { fill: Canvas; stroke: CanvasText; } .mark-short { fill: CanvasText; }
    .mark.active .mark-line { stroke: Highlight; } .mark.active .mark-pill { fill: Highlight; stroke: Highlight; } .mark.active .mark-short { fill: HighlightText; }
  }
`;
