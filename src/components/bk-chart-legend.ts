import { LitElement, css, html, nothing } from "lit";
import { styleMap } from "lit/directives/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { seriesColor } from "../charts/frame.js";

adoptChartTokens();

export interface ChartLegendItem {
  label: string;
  /** Any CSS colour; default the categorical slot of its position (or `slot`). */
  color?: string;
  /** Categorical slot 1–8. */
  slot?: number;
  /** A second, quieter line under the name ("12 tasks"). */
  caption?: string;
  /** A formatted figure after the name ("1,104", "92 %"), when the chart prints none itself. */
  value?: string;
  /** `hatched` stripes the swatch, as the chart draws a reserve; `dashed` breaks a line swatch and `outlined` hollows a rect swatch, as a chart draws a comparison. */
  pattern?: "hatched" | "dashed" | "outlined";
}

/**
 * The legend of a chart: a swatch that mirrors the mark (a rect for bars and areas, a short line for
 * lines, a dot for points) and the series name in text ink, never in the series colour.
 *
 * Every chart with two or more series shows one; the chart components render it themselves, use it
 * directly next to hand-built charts or for one legend shared by a table of sparklines.
 *
 * Content, no surface: place it inside the container that holds the chart.
 *
 * ```html
 * <bk-chart-legend .items=${[{ label: "Revenue" }, { label: "Costs" }]} marker="line"></bk-chart-legend>
 * ```
 *
 * @tag bk-chart-legend
 * @csspart list - The list of entries.
 * @csspart item - One entry.
 * @csspart swatch - The swatch of an entry.
 * @csspart value - The figure after an entry's name.
 * @csspart caption - The second line of an entry.
 * @cssprop --bk-chart-legend-gap - Space between entries (default --bk-space-1 --bk-space-4).
 * @cssprop --bk-chart-legend-color - Text colour (default --bk-text-muted).
 * @cssprop --bk-chart-legend-size - Text size (default --bk-text-xs).
 * @cssprop --bk-chart-legend-swatch - Swatch length (default --bk-space-3).
 * @cssprop --bk-chart-legend-value-color - Colour of an entry's figure (default --bk-text).
 * @cssprop --bk-chart-legend-caption-color - Colour of the second line of an entry (default --bk-text-faint).
 */
export class BkChartLegend extends LitElement {
  static properties = {
    items: { attribute: false },
    marker: { reflect: true },
    label: {},
  };

  /** The entries in series order. */
  declare items: ChartLegendItem[];
  /** Swatch shape: `rect` (bars, areas; default), `line` (lines), `dot` (points). */
  declare marker: "rect" | "line" | "dot";
  /** Accessible name of the list (default "Legend", translated). */
  declare label: string | undefined;

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.items = [];
    this.marker = "rect";
  }

  static styles = [base, css`
    :host { display: block; min-width: 0; }
    ul {
      display: flex; flex-wrap: wrap; align-items: start; gap: var(--bk-chart-legend-gap, var(--bk-space-1) var(--bk-space-4));
      margin: 0; padding: 0; list-style: none;
      font-size: var(--bk-chart-legend-size, var(--bk-text-xs)); color: var(--bk-chart-legend-color, var(--bk-text-muted));
      line-height: var(--bk-line-height-tight);
    }
    li { display: inline-flex; align-items: center; gap: var(--bk-space-1-5); min-width: 0; }
    .sw { flex: none; display: inline-block; background: var(--_bk-chart-c); width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }
    .value { color: var(--bk-chart-legend-value-color, var(--bk-text)); font-variant-numeric: tabular-nums; font-weight: var(--bk-weight-medium); }
    /* An entry with a caption: two lines, the swatch on the middle of the first line. */
    li.captioned { align-items: start; }
    li.captioned .sw { margin-block-start: round(calc((var(--bk-line-height-tight) - var(--bk-space-2-5)) / 2), 1px); }
    .text { display: flex; flex-direction: column; min-width: 0; }
    .name { display: flex; gap: var(--bk-space-1-5); }
    .caption { color: var(--bk-chart-legend-caption-color, var(--bk-text-faint)); }
    .sw.hatched { background: repeating-linear-gradient(135deg, var(--_bk-chart-c) 0 2px, transparent 2px 4px); }
    .sw.outlined { background: transparent; box-shadow: inset 0 0 0 1px var(--_bk-chart-c); }
    .sw.dashed { background: repeating-linear-gradient(90deg, var(--_bk-chart-c) 0 3px, transparent 3px 5px); }
    :host([marker="line"]) .sw { height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
    :host([marker="dot"]) .sw { width: var(--bk-chart-marker-size); height: var(--bk-chart-marker-size); border-radius: var(--bk-radius-full); }
    @media (forced-colors: active) { .sw { background: CanvasText; } }
  `];

  render() {
    return html`<ul part="list" aria-label=${this.label || chartT(this.i18n.locale, "chartLegend")}>
      ${this.items.map((it, i) => {
        const name = html`${it.value ? html`<span class="value" part="value">${it.value}</span>` : nothing}${it.label}`;
        return html`<li part="item" class=${it.caption ? "captioned" : ""}><span class="sw ${it.pattern ?? ""}" part="swatch" aria-hidden="true" style=${styleMap({ "--_bk-chart-c": seriesColor(it, i) })}></span>${it.caption
          ? html`<span class="text"><span class="name">${name}</span><span class="caption" part="caption">${it.caption}</span></span>`
          : name}</li>`;
      })}
    </ul>`;
  }
}

define("bk-chart-legend", BkChartLegend);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-legend": BkChartLegend; }
}
