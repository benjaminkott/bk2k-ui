import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, interactive } from "../internal/styles.js";
import { emitDetail } from "../internal/events.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { seriesColor } from "../charts/frame.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-legend.js";
import "#bk/i18n/parts/de/components/bk-chart-legend.js";
import "#bk/i18n/parts/load/components/bk-chart-legend.js";
// end of texts

adoptChartTokens();

export interface ChartLegendItem {
  label: string;
  /** Any CSS colour. Default: the categorical slot of its position (or `slot`). */
  color?: string;
  /** Categorical slot 1–8. */
  slot?: number;
  /** A second, quieter line under the name ("12 tasks"). */
  caption?: string;
  /** A formatted figure after the name ("1,104", "92 %"), when the chart prints none itself. */
  value?: string;
  /** `hatched` stripes the swatch, as the chart draws a reserve. `dashed` breaks a line swatch, and `outlined` hollows a rect swatch, as a chart draws a comparison. */
  pattern?: "hatched" | "dashed" | "outlined";
  /** The swatch of this entry, when it differs from the `marker` of the legend (a line in a chart of bars). */
  marker?: "rect" | "line" | "dot";
  /** Makes the entry a toggle button (`aria-pressed`): `true` shows the series, and `false` hides it. Leave it out for a plain entry. */
  pressed?: boolean;
}

/** The detail of the `change` event: the entry that the user switched and its new state. */
export interface ChartLegendChangeDetail {
  index: number;
  pressed: boolean;
}

/**
 * The legend of a chart. It shows a swatch that matches the mark (a rect for bars and areas, a short line for
 * lines, a dot for points) and the series name in the text colour, never in the series colour.
 *
 * Every chart with two or more series shows a legend. The chart components render it themselves. Use this element
 * directly next to hand-built charts, or for one legend that a table of sparklines shares.
 *
 * This is content without a surface. Place it inside the container of the chart.
 *
 * ```html
 * <bk-chart-legend .items=${[{ label: "Revenue" }, { label: "Costs" }]} marker="line"></bk-chart-legend>
 * ```
 *
 * An entry with `pressed` is a toggle button. The user shows and hides its series. The legend switches
 * the entry and fires `change`. The app (or the chart) draws the series that are on. At least one toggle
 * entry stays on. The last one is `aria-disabled` and gives the reason.
 *
 * @fires {CustomEvent<ChartLegendChangeDetail>} change - The user switches a toggle entry. The detail is `{ index, pressed }`.
 * @keyboard Tab - Move to the next toggle entry.
 * @keyboard Enter, Space - Show or hide the series of the toggle entry.
 * @a11y A list named "Legend". A toggle entry is a button with `aria-pressed`; the last entry that is on is `aria-disabled` and describes the reason.
 *
 * @tag bk-chart-legend
 * @csspart list - The list of entries.
 * @csspart item - One entry.
 * @csspart swatch - The swatch of an entry.
 * @csspart value - The figure after the name of an entry.
 * @csspart caption - The second line of an entry.
 * @csspart toggle - The button of a toggle entry.
 * @cssprop --bk-chart-legend-gap - Space between entries (default --bk-space-1 --bk-space-4).
 * @cssprop --bk-chart-legend-color - Text colour (default --bk-text-muted).
 * @cssprop --bk-chart-legend-size - Text size (default --bk-text-xs).
 * @cssprop --bk-chart-legend-swatch - Swatch length (default --bk-space-3).
 * @cssprop --bk-chart-legend-value-color - Colour of the figure of an entry (default --bk-text).
 * @cssprop --bk-chart-legend-caption-color - Colour of the second line of an entry (default --bk-text-faint).
 * @cssprop --bk-chart-legend-off - Swatch colour of a toggle entry that is off (default --bk-line-mid).
 * @cssprop --bk-chart-legend-radius - Corner radius of a toggle entry (default --bk-radius-sm).
 */
export class BkChartLegend extends BkElement {
  static properties = {
    items: { attribute: false, hasChanged: dataChanged },
    marker: { reflect: true, useDefault: true },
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

  /** Switches toggle entry `i`. The last entry that is on stays on. */
  private toggleItem(i: number) {
    const it = this.items[i];
    if (!it || it.pressed === undefined) return;
    const on = this.items.filter((x) => x.pressed === true).length;
    if (it.pressed && on <= 1) return;
    const pressed = !it.pressed;
    this.items = this.items.map((x, k) => (k === i ? { ...x, pressed } : x));
    emitDetail<ChartLegendChangeDetail>(this, "change", { index: i, pressed });
  }

  static styles = [base, interactive, css`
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
    .sw.rect { width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-space-2-5); border-radius: var(--bk-space-0); }
    .sw.line { width: var(--bk-chart-legend-swatch, var(--bk-space-3)); height: var(--bk-chart-line-width); border-radius: var(--bk-radius-full); }
    .sw.dot { width: var(--bk-chart-marker-size); height: var(--bk-chart-marker-size); border-radius: var(--bk-radius-full); }
    /* A toggle entry: the text keeps its place, the tint of hover and press reaches past it; the hit area is at least --bk-target-min. */
    .entry {
      position: relative; display: inline-flex; align-items: center; gap: var(--bk-space-1-5); min-width: 0;
      font: inherit; color: inherit; text-align: start; background: none; border: 0;
      padding: var(--bk-space-0) var(--bk-space-1-5); margin: calc(-1 * var(--bk-space-0)) calc(-1 * var(--bk-space-1-5));
      border-radius: var(--bk-chart-legend-radius, var(--bk-radius-sm));
    }
    .entry::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .entry[aria-pressed="false"] .sw { background: var(--bk-chart-legend-off, var(--bk-line-mid)); }
    .entry[aria-pressed="false"] .label { text-decoration: line-through; }
    /* The last entry that is on stays as it is: it shows a series. */
    .entry[aria-disabled="true"] { opacity: 1; cursor: default; }
    @media (forced-colors: active) { .sw { background: CanvasText; } .entry[aria-pressed="false"] .sw { background: GrayText; } }
  `];

  render() {
    const locale = this.i18n.locale;
    const on = this.items.filter((x) => x.pressed === true).length;
    const toggles = this.items.some((x) => x.pressed !== undefined);
    return html`<ul part="list" aria-label=${this.label || chartT(locale, "chartLegend")}>
      ${this.items.map((it, i) => {
        const name = html`${it.value ? html`<span class="value" part="value">${it.value}</span>` : nothing}<span class="label">${it.label}</span>`;
        const content = html`<span class="sw ${it.pattern ?? ""} ${it.marker ?? ""}" part="swatch" aria-hidden="true" style=${styleMap({ "--_bk-chart-c": seriesColor(it, i) })}></span>${it.caption
          ? html`<span class="text"><span class="name">${name}</span><span class="caption" part="caption">${it.caption}</span></span>`
          : name}`;
        if (it.pressed === undefined) return html`<li part="item" class=${it.caption ? "captioned" : ""}>${content}</li>`;
        const last = it.pressed && on <= 1;
        return html`<li part="item" class=${it.caption ? "captioned" : ""}><button type="button" class="entry interactive" part="toggle"
          aria-pressed=${it.pressed ? "true" : "false"} aria-disabled=${last ? "true" : nothing} aria-describedby=${last ? "last" : nothing}
          title=${last ? chartT(locale, "chartLegendLast") : nothing} @click=${() => this.toggleItem(i)}>${content}</button></li>`;
      })}
    </ul>${toggles ? html`<span id="last" hidden>${chartT(locale, "chartLegendLast")}</span>` : nothing}`;
  }
}

define("bk-chart-legend", BkChartLegend);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-legend": BkChartLegend; }
}
