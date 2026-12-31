import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { formatValue } from "../charts/format.js";
import { niceStep } from "../charts/scale.js";
import "./bk-chart-bar.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-histogram.js";
import "#bk/i18n/parts/de/components/bk-chart-histogram.js";
import "#bk/i18n/parts/load/components/bk-chart-histogram.js";
// end of texts

adoptChartTokens();

export interface ChartHistogramBin {
  /** Lower edge (inclusive). */
  from: number;
  /** Upper edge (exclusive, inclusive for the last bin). */
  to: number;
  count: number;
}

/**
 * Puts `values` into about `count` equal-width bins on round edges (an empty list gives no bins).
 * The last bin includes its upper edge.
 */
export function binValues(values: readonly number[], count = 10): ChartHistogramBin[] {
  const vs = values.filter(Number.isFinite);
  if (!vs.length) return [];
  const min = Math.min(...vs), max = Math.max(...vs);
  if (min === max) return [{ from: min, to: min + 1, count: vs.length }];
  const step = niceStep(max - min, Math.max(1, count));
  const start = Math.floor(min / step) * step;
  const n = Math.max(1, Math.ceil((max - start) / step + 1e-9));
  const bins = Array.from({ length: n }, (_, i) => ({ from: +(start + i * step).toPrecision(12), to: +(start + (i + 1) * step).toPrecision(12), count: 0 }));
  for (const v of vs) bins[Math.min(n - 1, Math.floor((v - start) / step))].count++;
  return bins;
}

/**
 * The distribution of a measure: how many items are in each range. Bars touch up to the 2px
 * surface gap because the bins are continuous. `<bk-chart-bar>` provides everything else (axis, tooltip, keyboard, table
 * view).
 *
 * ```html
 * <bk-chart-histogram heading="Design Score" .bins=${[{ from: 0, to: 2, count: 4 }, …]}></bk-chart-histogram>
 * <bk-chart-histogram heading="Response time" .values=${samples} bin-count="12"></bk-chart-histogram>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-histogram
 * @csspart summary - The visible summary line (`show-summary`).
 * @csspart chart - The inner `<bk-chart-bar>` (you can reach its parts through it).
 * @cssprop --bk-chart-height - Plot height, including the axis labels (default 240px).
 * @cssprop --bk-chart-single - Bar colour (default --bk-accent-solid).
 */
export class BkChartHistogram extends BkElement {
  static properties = {
    bins: { attribute: false },
    values: { attribute: false, hasChanged: dataChanged },
    binCount: { attribute: "bin-count", type: Number },
    countLabel: { attribute: "count-label" },
    rangeLabel: { attribute: "range-label" },
    labels: { type: Boolean, reflect: true },
    heading: {},
    level: { type: Number },
    description: {},
    summary: {},
    showSummary: { attribute: "show-summary", type: Boolean, reflect: true },
    table: { type: Boolean, reflect: true },
    bare: { type: Boolean, reflect: true },
    valueFormat: { attribute: "value-format", type: Object },
  };

  /** Ready-made bins. They have priority over `values`. */
  declare bins: ChartHistogramBin[];
  /** Raw values. The chart puts them into about `bin-count` bins on round edges. */
  declare values: number[];
  /** Requested number of bins for `values` (default 10). */
  declare binCount: number;
  /** Name of the counted thing in tooltip and table ("Models"; default "Count"). */
  declare countLabel: string | undefined;
  /** Header of the range column in the table (default "Range"). */
  declare rangeLabel: string | undefined;
  /** Prints the count above each bar (when it fits). */
  declare labels: boolean;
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
  /** Intl.NumberFormat options for the bin edges. */
  declare valueFormat: Intl.NumberFormatOptions | undefined;

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.bins = [];
    this.values = [];
    this.binCount = 10;
    this.labels = false;
    this.showSummary = false;
    this.table = false;
    this.bare = false;
  }

  static styles = [base, css`:host { display: block; min-width: 0; }`];

  /** The bins in use. */
  get effectiveBins(): ChartHistogramBin[] {
    return this.bins?.length ? this.bins : binValues(this.values ?? [], this.binCount);
  }

  render() {
    const locale = this.i18n.locale;
    const f = (v: number) => formatValue(locale, v, this.valueFormat);
    const rows = this.effectiveBins.map((b) => ({ range: `${f(b.from)}–${f(b.to)}`, count: b.count }));
    return html`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || chartT(locale, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${rows} .series=${[{ key: "count", label: this.countLabel || chartT(locale, "chartCount") }]}></bk-chart-bar>`;
  }

  /** Mirrors the inner toggle, so `table` shows the state that the chart shows. */
  private syncTable = async () => {
    const inner = this.renderRoot.querySelector("bk-chart-bar");
    await inner?.updateComplete;
    if (inner && inner.table !== this.table) this.table = inner.table;
  };
}

define("bk-chart-histogram", BkChartHistogram);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-histogram": BkChartHistogram; }
}
