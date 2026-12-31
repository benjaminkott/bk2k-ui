import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { linearScale } from "../charts/scale.js";
import { ChartController, barPath } from "../charts/frame.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-sparkline.js";
import "#bk/i18n/parts/de/components/bk-chart-sparkline.js";
import "#bk/i18n/parts/load/components/bk-chart-sparkline.js";
// end of texts

adoptChartTokens();

const parseValues = (v: string | null) => (v ?? "").split(/[\s,;]+/).filter(Boolean).map(Number).filter(Number.isFinite);

/**
 * A word-sized trend for table cells and stat tiles: a line over a soft fill, or bars, without axes,
 * in the single-series colour.
 *
 * It shows the shape, not the magnitude. The baseline is the lowest value in the data, for the line
 * and for the bars. Its end is the current value, so the number next to it needs no marker. Its
 * accessible name summarises the data ("Downloads: minimum 120, maximum 480, last 455"). Set
 * `decorative` when the text beside it already says that.
 *
 * ```html
 * <bk-chart-sparkline label="Downloads" values="120 180 160 240 310 290 455"></bk-chart-sparkline>
 * <bk-chart-sparkline variant="bar" .values=${[3, 5, 2, 8]}></bk-chart-sparkline>
 * ```
 *
 * There is no tooltip. A sparkline is for a quick look, and its numbers belong in the text or table next to it.
 *
 * @tag bk-chart-sparkline
 * @cssprop --bk-chart-sparkline-width - Width (default 100% of the container, minimum --bk-space-16).
 * @cssprop --bk-chart-sparkline-height - Height (default --bk-icon-lg).
 * @cssprop --bk-chart-sparkline-color - Line, fill and bar colour (default --bk-chart-single).
 * @cssprop --bk-chart-sparkline-area-opacity - Opacity at the top of the fill under the line, fading to
 *   0 at the bottom (default --bk-chart-area-fill-opacity).
 * @cssprop --bk-chart-line-width - Line width (default 2px).
 */
export class BkChartSparkline extends BkElement {
  static properties = {
    values: { converter: { fromAttribute: parseValues, toAttribute: (v: number[]) => v.join(" ") } },
    variant: { reflect: true, useDefault: true },
    label: {},
    decorative: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
  };

  /** The values, oldest first (attribute: space- or comma-separated numbers). */
  declare values: number[];
  /** `line` (default, always over its fill) or `bar`. */
  declare variant: "line" | "bar";
  /** What the chart measures. It starts the accessible summary (default "Trend"). */
  declare label: string | undefined;
  /** Hidden from assistive technology. The text next to the chart contains the data. */
  declare decorative: boolean;
  /** Intl.NumberFormat options for the summary values. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;

  private i18n = new LocalizeController(this);
  private chart = new ChartController(this, ".spark");

  constructor() {
    super();
    this.values = [];
    this.variant = "line";
    this.decorative = false;
  }

  static styles = [base, css`
    :host {
      display: inline-block; vertical-align: middle;
      width: var(--bk-chart-sparkline-width, 100%); min-width: var(--bk-space-16);
      --_bk-chart-c: var(--bk-chart-sparkline-color, var(--bk-chart-single));
    }
    /* The width comes from the host, never from the drawn SVG: the SVG has the measured width in px, and without the
       containment the min-content width of the host follows it, so a fluid sparkline never gets narrower again. */
    .spark { height: var(--bk-chart-sparkline-height, var(--bk-icon-lg)); contain: inline-size; }
    svg { display: block; overflow: visible; }
    .line { fill: none; stroke: var(--_bk-chart-c); stroke-width: var(--bk-chart-line-width); stroke-linejoin: round; stroke-linecap: round; }
    .fill-top { stop-color: var(--_bk-chart-c); stop-opacity: var(--bk-chart-sparkline-area-opacity, var(--bk-chart-area-fill-opacity)); }
    .fill-bottom { stop-color: var(--_bk-chart-c); stop-opacity: 0; }
    .bar { fill: var(--_bk-chart-c); }
    @media (forced-colors: active) {
      .line { stroke: CanvasText; } .area { fill: none; } .bar { fill: CanvasText; }
    }
  `];

  /** The accessible summary. */
  get summary(): string {
    const vs = (this.values ?? []).filter(Number.isFinite);
    const locale = this.i18n.locale;
    const label = this.label || chartT(locale, "chartTrend");
    if (!vs.length) return `${label}: ${chartT(locale, "chartNoData")}`;
    const f = (v: number) => formatValue(locale, v, this.valueFormat);
    return chartT(locale, "chartSummary", { label, min: f(Math.min(...vs)), max: f(Math.max(...vs)), last: f(vs[vs.length - 1]) });
  }

  private plot() {
    const W = this.chart.width, H = this.chart.height;
    const vs = (this.values ?? []).filter(Number.isFinite);
    if (!W || !H || !vs.length) return nothing;
    const s = this.chart.specs;
    const pad = s.lineWidth / 2, vpad = s.lineWidth;
    if (this.variant === "bar") {
      // Bars grow from the lowest value; the lowest keeps a line-width stub so its slot stays visible.
      const min = Math.min(...vs), max = Math.max(...vs);
      const Y = linearScale([min, max === min ? min + 1 : max], [H - s.lineWidth, 0]);
      const step = W / vs.length;
      const w = Math.max(1, step - s.gap);
      return svg`${vs.map((v, i) => {
        const y = Y(v), h = H - y;
        return svg`<path class="bar" d=${barPath(i * step, y, w, h, Math.min(s.radius, w / 2), "top")}></path>`;
      })}`;
    }
    const lo = Math.min(...vs), hi = Math.max(...vs);
    const Y = linearScale(lo === hi ? [lo - 1, hi + 1] : [lo, hi], [H - vpad, vpad]);
    const X = linearScale([0, Math.max(1, vs.length - 1)], [pad, W - pad]);
    const ps = vs.length > 1 ? vs.map((v, i) => [X(i), Y(v)]) : [[pad, Y(vs[0])], [W - pad, Y(vs[0])]];
    const pts = ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join("L");
    return svg`<defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
        <stop class="fill-top" offset="0"></stop><stop class="fill-bottom" offset="1"></stop></linearGradient></defs>
      <path class="area" d=${`M${ps[0][0]},${H}L${pts}L${ps[ps.length - 1][0]},${H}Z`} fill="url(#fill)"></path>
      <path class="line" d=${`M${pts}`}></path>`;
  }

  render() {
    const W = this.chart.width, H = this.chart.height;
    return html`<div class="spark" role=${this.decorative ? nothing : "img"} aria-label=${this.decorative ? nothing : this.summary}
      aria-hidden=${this.decorative ? "true" : nothing}>
      <svg width=${W || 0} height=${H || 0} aria-hidden="true">${this.plot()}</svg>
    </div>`;
  }
}

define("bk-chart-sparkline", BkChartSparkline);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-sparkline": BkChartSparkline; }
}
