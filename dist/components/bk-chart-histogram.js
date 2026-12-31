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
import "#bk/i18n/parts/en/components/bk-chart-histogram.js";
import "#bk/i18n/parts/de/components/bk-chart-histogram.js";
adoptChartTokens();
function binValues(values, count = 10) {
  const vs = values.filter(Number.isFinite);
  if (!vs.length)
    return [];
  const min = Math.min(...vs), max = Math.max(...vs);
  if (min === max)
    return [{ from: min, to: min + 1, count: vs.length }];
  const step = niceStep(max - min, Math.max(1, count));
  const start = Math.floor(min / step) * step;
  const n = Math.max(1, Math.ceil((max - start) / step + 1e-9));
  const bins = Array.from({ length: n }, (_, i) => ({ from: +(start + i * step).toPrecision(12), to: +(start + (i + 1) * step).toPrecision(12), count: 0 }));
  for (const v of vs)
    bins[Math.min(n - 1, Math.floor((v - start) / step))].count++;
  return bins;
}
class BkChartHistogram extends BkElement {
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
    valueFormat: { attribute: "value-format", type: Object }
  };
  i18n = new LocalizeController(this);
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
  get effectiveBins() {
    return this.bins?.length ? this.bins : binValues(this.values ?? [], this.binCount);
  }
  render() {
    const locale = this.i18n.locale;
    const f = (v) => formatValue(locale, v, this.valueFormat);
    const rows = this.effectiveBins.map((b) => ({ range: `${f(b.from)}\u2013${f(b.to)}`, count: b.count }));
    return html`<bk-chart-bar part="chart" contiguous x="range" x-label=${this.rangeLabel || chartT(locale, "chartRange")}
      .heading=${this.heading} .level=${this.level} .description=${this.description} ?labels=${this.labels} ?bare=${this.bare}
      .summary=${this.summary} ?show-summary=${this.showSummary} .table=${this.table} @click=${this.syncTable}
      .data=${rows} .series=${[{ key: "count", label: this.countLabel || chartT(locale, "chartCount") }]}></bk-chart-bar>`;
  }
  /** Mirrors the inner toggle, so `table` shows the state that the chart shows. */
  syncTable = async () => {
    const inner = this.renderRoot.querySelector("bk-chart-bar");
    await inner?.updateComplete;
    if (inner && inner.table !== this.table)
      this.table = inner.table;
  };
}
define("bk-chart-histogram", BkChartHistogram);
export {
  BkChartHistogram,
  binValues
};
//# sourceMappingURL=bk-chart-histogram.js.map
