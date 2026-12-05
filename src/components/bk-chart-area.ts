import { define } from "../internal/define.js";
import { BkChartLine } from "./bk-chart-line.js";

export type { ChartSelectDetail } from "./bk-chart-line.js";

/**
 * Stacked area for parts of a total over time (traffic by source, cost by service). There is one layer per
 * series, and the first layer is at the bottom. `variant="percent"` stacks to 100 % (the share of each part).
 * It is a `bk-chart-line` that stacks. It has the same data, x types, tooltip with every layer and the
 * total, keyboard (one tab stop, arrow keys), `bk-chart-mark` children, `selectable` zoom, summary
 * and data table (with a total column). A missing value counts as 0. The chart shows the layers by
 * order, the legend, direct labels and (forced colours) a texture per slot, never by colour alone.
 *
 * ```html
 * <bk-chart-area heading="Traffic by source" x="date" .data=${rows}
 *   .series=${[{ key: "direct", label: "Direct" }, { key: "search", label: "Search" }]}></bk-chart-area>
 * ```
 *
 * This is content without a surface. Put it in a `<bk-surface>` or `<bk-card>`.
 *
 * @tag bk-chart-area
 * @slot - `bk-chart-mark` elements.
 * @fires {CustomEvent<ChartSelectDetail>} select - The range of a `selectable` chart. The detail is `{ from, to, fromIndex, toIndex }`. The event is cancelable.
 * @cssprop --bk-chart-surface-gap - Gap between layers (default 2px).
 */
export class BkChartArea extends BkChartLine {
  static properties = {
    ...BkChartLine.properties,
    variant: { reflect: true, useDefault: true },
  };

  /** `stacked` (default): layers add up to the total. `percent`: stacked to 100 %. */
  declare variant: "stacked" | "percent";

  protected override get defaultVariant(): BkChartLine["variant"] { return "stacked"; }

  protected get filled(): boolean { return true; }
  protected get stackMode(): "stacked" | "percent" { return this.variant === "percent" ? "percent" : "stacked"; }
}

define("bk-chart-area", BkChartArea);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-area": BkChartArea; }
}
