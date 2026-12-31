import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { deltaDirection, deltaTone, formatDelta, formatFigure } from "../internal/delta.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/trending-down.js";
import "../icons/set/trending-up.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-stat.js";
import "#bk/i18n/parts/de/components/bk-stat.js";
import "#bk/i18n/parts/load/components/bk-stat.js";
// end of texts

adoptChartTokens();

/**
 * A KPI for a single current value, where a chart would be a bar chart with one bar. It is the stat tile or
 * hero number of the dataviz references.
 *
 * Label (sentence case, no colon), value (proportional figures in full: 242,118;
 * `notation="compact"` shortens to 242.1K), optional unit, a signed delta against a named period
 * with a trend icon and text, a note, and a `chart` slot for a sparkline or meter.
 *
 * ```html
 * <bk-stat label="Monthly active users" value="12940" delta="0.084" delta-format='{"style":"percent"}'
 *   delta-label="vs September"><bk-chart-sparkline slot="chart" label="Monthly active users" .values=${trend}></bk-chart-sparkline></bk-stat>
 * ```
 *
 * `value-text` shows ready text instead of the formatted `value`, for a figure that the app has already formatted
 * ("345.867"). A plain numeric string in `value` is still a number, and the stat formats it. `delta-text` does the same
 * for the change. The text is shown as it is, and screen readers read it. `value` and `delta` still give the number,
 * the direction and the tone.
 *
 * The colour of the delta shows whether the change is good. Up is good by default. Set `inverted` for
 * measures where down is good (costs, latency, error rate). Status colours show that meaning only
 * here, always with the icon and a word for screen readers, never with colour alone. `variant="chip"`
 * shows the change on a soft tone pill, for dense tiles where the change must stand out. `size="lg"` is
 * the hero figure (≥ 48px). Use exactly one per view. `size="xl"` is the highlight figure of a marketing page:
 * a huge value beside a picture, with one sentence under it in the lead register
 * (`<bk-stat size="xl" order="value-first" value="39 %" label="fewer support tickets in the first month.">`).
 *
 * `order="value-first"` puts the figure above the label (a big number with its name under it);
 * `order="delta-first"` puts the change on top, then the figure, then the label.
 * `tone` colours the value (a figure that needs attention), always with words that say why.
 * The `start` slot is for a visual before the figures, such as a `<bk-icon-tile>`.
 *
 * In a centred band (`<bk-page-section align="center">`) the stat centres all its rows: the value, the unit, the
 * label, the change and the note. The chart keeps the full width.
 *
 * It is content and has no surface. Put tiles in a `<bk-surface>` or `<bk-card>`, and rows of tiles in
 * `<bk-stat-group>` or `<bk-grid>`.
 *
 * @tag bk-stat
 * @slot - Note under the value (instead of `note`).
 * @slot start - A visual before the figures (an icon tile).
 * @slot label - Rich label instead of the `label` attribute, for example with a footnote marker.
 * @slot value - Rich value instead of the formatted `value`, for example "up to 155 €" with a footnote marker. `value` still gives the number.
 * @slot chart - A sparkline or meter under the figures.
 * @csspart start - The box around the `start` slot.
 * @csspart label - The label.
 * @csspart value - The value.
 * @csspart unit - The unit.
 * @csspart delta - The delta row.
 * @csspart change - The signed change inside the delta row.
 * @csspart note - The note.
 * @csspart chart - The box around the `chart` slot.
 * @cssprop --bk-stat-gap - Space between the rows (default --bk-space-1; xl --bk-space-4).
 * @cssprop --bk-stat-start-gap - Space between the `start` slot and the figures (default --bk-space-3).
 * @cssprop --bk-stat-label-color - Label colour (default --bk-text-muted).
 * @cssprop --bk-stat-label-transform - Label text transform (default none).
 * @cssprop --bk-stat-label-tracking - Label letter spacing (default normal; for uppercase use --bk-tracking-label).
 * @cssprop --bk-stat-label-size - Label size (default --bk-type-small; xl --bk-type-lead).
 * @cssprop --bk-stat-value-color - Value colour (default --bk-text; with `tone` --bk-{tone}-text).
 * @cssprop --bk-stat-value-size - Value size (default sm --bk-type-h3, md --bk-type-h2, lg --bk-chart-hero-size, xl twice --bk-type-display, at most 8/3 of --bk-text-3xl, 80px by default: a fluid display size does not make it larger).
 * @cssprop --bk-stat-value-weight - Value weight (default --bk-weight-semibold).
 * @cssprop --bk-stat-good - Colour of a good change (default --bk-success-text).
 * @cssprop --bk-stat-bad - Colour of a bad change (default --bk-danger-text).
 * @cssprop --bk-stat-flat - Colour of no change (default --bk-text-muted).
 * @cssprop --bk-stat-good-bg - Pill of a good change in `variant="chip"` (default --bk-success-soft).
 * @cssprop --bk-stat-bad-bg - Pill of a bad change in `variant="chip"` (default --bk-danger-soft).
 * @cssprop --bk-stat-flat-bg - Pill of no change in `variant="chip"` (default --bk-surface-3).
 * @cssprop --bk-stat-chip-radius - Pill radius (default --bk-radius-full).
 * @cssprop --bk-stat-chip-padding - Pill padding (default 0 --bk-space-1-5).
 */
export class BkStat extends BkElement {
  static properties = {
    label: {},
    value: {},
    valueText: { attribute: "value-text" },
    unit: {},
    valueFormat: { attribute: "value-format", type: Object },
    notation: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    delta: { type: Number },
    deltaFormat: { attribute: "delta-format", type: Object },
    deltaText: { attribute: "delta-text" },
    deltaLabel: { attribute: "delta-label" },
    inverted: { type: Boolean, reflect: true },
    note: {},
    size: { reflect: true, useDefault: true },
    order: { reflect: true, useDefault: true },
    tone: { reflect: true },
  };

  /** What is measured. */
  declare label: string;
  /** The value: a number (formatted in full in the locale) or ready text. */
  declare value: number | string | undefined;
  /** Ready text for the value, shown as it is instead of the formatted `value` (like `aria-valuetext`). Use it for a figure that the app has formatted. */
  declare valueText: string | undefined;
  /** Unit after the value ("ms", "GB"); for currencies and percent use `value-format`. */
  declare unit: string | undefined;
  /** Intl.NumberFormat options for the value (`{"minimumFractionDigits":2}` shows 13.10). */
  declare valueFormat: Intl.NumberFormatOptions | undefined;
  /** `standard` (default) shows the full number; `compact` shortens from 10,000 (12.9K). */
  declare notation: "standard" | "compact";
  /** `default` (the change as coloured text) or `chip` (the change on a soft tone pill). */
  declare variant: "default" | "chip";
  /** Change against the comparison period; its sign sets the direction. */
  declare delta: number | undefined;
  /** Intl.NumberFormat options for the delta (`{"style":"percent"}` reads 0.084 as +8.4 %). */
  declare deltaFormat: Intl.NumberFormatOptions | undefined;
  /** Ready text for the change, shown as it is instead of the formatted `delta`. The sign of `delta` still sets the direction and the tone. */
  declare deltaText: string | undefined;
  /** The comparison period ("vs last month"). */
  declare deltaLabel: string | undefined;
  /** Down is good (costs, latency, error rate). */
  declare inverted: boolean;
  /** A short note under the figures. */
  declare note: string | undefined;
  /** `sm`, `md` (default), `lg` (the hero figure, ≥ 48px) or `xl` (the highlight figure of a marketing page, twice the display size, at most 8/3 of --bk-text-3xl; the label and the note in the lead register). */
  declare size: "sm" | "md" | "lg" | "xl";
  /** `label-first` (default): label, value, change. `value-first`: value, label, change. `delta-first`: change, value, label. */
  declare order: "label-first" | "value-first" | "delta-first";
  /** Colour of the value: `accent`, `info`, `success`, `warning`, `danger`, `attention` (default: plain text). */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention" | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  constructor() {
    super();
    this.label = "";
    this.inverted = false;
    this.size = "md";
    this.notation = "standard";
    this.variant = "default";
    this.order = "label-first";
  }

  static styles = [base, srOnly, css`
    :host { display: block; min-width: 0; --_bk-stat-size: var(--bk-stat-value-size, var(--bk-type-h2)); }
    :host([size="sm"]) { --_bk-stat-size: var(--bk-stat-value-size, var(--bk-type-h3)); }
    :host([size="lg"]) { --_bk-stat-size: var(--bk-stat-value-size, var(--bk-chart-hero-size)); }
    /* Twice the display size, at most twice the display step (8/3 of the 3xl step): a fluid display (--bk-type-fluid) does not grow the figure. */
    :host([size="xl"]) { --_bk-stat-size: var(--bk-stat-value-size, round(min(calc(2 * var(--bk-type-display)), calc(var(--bk-text-3xl) * 8 / 3)), 1px)); }
    /* The stat fills a host that a row makes taller than its content: the charts of one row stand on one line. */
    .root { display: flex; align-items: center; gap: var(--bk-stat-start-gap, var(--bk-space-3)); min-width: 0; block-size: 100%; }
    .start { display: flex; flex: none; }
    /* A centred band (\`bk-page-section align="center"\`) centres the rows: the value, the label, the change and the note. */
    .stat { flex: 1; align-self: stretch; display: flex; flex-direction: column; align-items: var(--_bk-page-section-items, stretch); gap: var(--bk-stat-gap, var(--bk-space-1)); min-width: 0; }
    .label { text-transform: var(--bk-stat-label-transform, none); letter-spacing: var(--bk-stat-label-tracking, normal); font-size: var(--bk-stat-label-size, var(--bk-type-small)); color: var(--bk-stat-label-color, var(--bk-text-muted)); line-height: var(--bk-line-height-tight); }
    .figure { display: flex; align-items: baseline; flex-wrap: wrap; gap: var(--bk-space-1); min-width: 0; }
    .value {
      font-size: var(--_bk-stat-size); font-weight: var(--bk-stat-value-weight, var(--bk-weight-semibold));
      line-height: var(--bk-leading-solid); letter-spacing: var(--bk-tracking-heading); color: var(--bk-stat-value-color, var(--bk-text));
      font-variant-numeric: proportional-nums;
    }
    :host(:is([size="lg"], [size="xl"])) .value { letter-spacing: var(--bk-tracking-display); }
    /* The highlight figure: one sentence under the value in the lead register. */
    :host([size="xl"]) .stat { gap: var(--bk-stat-gap, var(--bk-space-4)); }
    :host([size="xl"]) .label { font-size: var(--bk-stat-label-size, var(--bk-type-lead)); line-height: var(--bk-line-height-body); text-wrap: pretty; }
    :host([size="xl"]) :is(.note, .delta) { font-size: var(--bk-type-lead); line-height: var(--bk-line-height-body); }
    :host([size="xl"]) .unit { font-size: var(--bk-type-h2); }
    :host([tone="accent"]) { --bk-stat-value-color: var(--bk-accent-text); }
    :host([tone="info"]) { --bk-stat-value-color: var(--bk-info-text); }
    :host([tone="success"]) { --bk-stat-value-color: var(--bk-success-text); }
    :host([tone="warning"]) { --bk-stat-value-color: var(--bk-warning-text); }
    :host([tone="danger"]) { --bk-stat-value-color: var(--bk-danger-text); }
    :host([tone="attention"]) { --bk-stat-value-color: var(--bk-attention-text); }
    /* The line of the unit is not taller than the value: a stat with a unit is as tall as one without. */
    .unit { font-size: var(--bk-type-small); line-height: var(--bk-leading-solid); color: var(--bk-text-muted); }
    :host([size="lg"]) .unit { font-size: var(--bk-type-lead); }
    .delta { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-1); font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight); }
    .change { display: inline-flex; align-items: center; gap: var(--bk-space-0); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; }
    .good { color: var(--bk-stat-good, var(--bk-success-text)); }
    .bad { color: var(--bk-stat-bad, var(--bk-danger-text)); }
    .flat { color: var(--bk-stat-flat, var(--bk-text-muted)); }
    :host([variant="chip"]) .change { padding: var(--bk-stat-chip-padding, 0 var(--bk-space-1-5)); border-radius: var(--bk-stat-chip-radius, var(--bk-radius-full)); font-size: var(--bk-text-xs); }
    :host([variant="chip"]) .good { background: var(--bk-stat-good-bg, var(--bk-success-soft)); }
    :host([variant="chip"]) .bad { background: var(--bk-stat-bad-bg, var(--bk-danger-soft)); }
    :host([variant="chip"]) .flat { background: var(--bk-stat-flat-bg, var(--bk-surface-3)); }
    .period { color: var(--bk-text-muted); }
    .note { font-size: var(--bk-text-xs); color: var(--bk-text-muted); }
    .chart { align-self: stretch; margin-block-start: auto; padding-block-start: var(--bk-space-1); min-width: 0; }
  `];

  private formattedValue(): string {
    if (this.valueText) return this.valueText;
    const v = this.value;
    if (v === undefined || v === null || v === "") return "–";
    const n = typeof v === "number" ? v : Number(v);
    if (typeof v === "string" && (v.trim() === "" || !Number.isFinite(n))) return v;
    return formatFigure(this.i18n.locale, n, this.notation === "compact", this.valueFormat);
  }

  private renderDelta() {
    const d = this.delta;
    if (d === undefined || d === null || !Number.isFinite(d)) return nothing;
    const locale = this.i18n.locale;
    const dir = deltaDirection(d);
    const tone = deltaTone(dir, this.inverted);
    const text = this.deltaText || formatDelta(locale, d, this.deltaFormat);
    const word = chartT(locale, dir === "up" ? "statUp" : dir === "down" ? "statDown" : "statFlat");
    const icon = dir === "up" ? "trending-up" : "trending-down";
    return html`<div class="delta" part="delta">
      <span class="change ${tone}" part="change">${dir === "flat" ? nothing : html`<bk-icon name=${icon} size="sm"></bk-icon>`}<span class="sr-only">${word} </span>${text}</span>
      ${this.deltaLabel ? html`<span class="period">${this.deltaLabel}</span>` : nothing}
    </div>`;
  }

  render() {
    const hasNote = !!this.note || this.slots.has("");
    const label = html`<span class="label" part="label"><slot name="label">${this.label}</slot></span>`;
    const figure = html`<span class="figure"><span class="value" part="value"><slot name="value">${this.formattedValue()}</slot></span>${this.unit ? html`<span class="unit" part="unit">${this.unit}</span>` : nothing}</span>`;
    const delta = this.renderDelta();
    const rows = this.order === "value-first" ? [figure, label, delta] : this.order === "delta-first" ? [delta, figure, label] : [label, figure, delta];
    return html`<div class="root">
      <div class="start" part="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></div>
      <div class="stat">
        ${rows}
        <div class="note" part="note" ?hidden=${!hasNote}>${this.note ?? nothing}<slot></slot></div>
        <div class="chart" part="chart" ?hidden=${!this.slots.has("chart")}><slot name="chart"></slot></div>
      </div>
    </div>`;
  }
}

define("bk-stat", BkStat);

declare global {
  interface HTMLElementTagNameMap { "bk-stat": BkStat; }
}
