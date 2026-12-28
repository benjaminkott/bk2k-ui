import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { deltaDirection, deltaTone, formatDelta, formatFigure } from "../internal/delta.js";
import "./bk-icon.js";
import "../icons/set/trending-down.js";
import "../icons/set/trending-up.js";
import "#bk/i18n/parts/en/components/bk-stat.js";
import "#bk/i18n/parts/de/components/bk-stat.js";
import "#bk/i18n/parts/load/components/bk-stat.js";
adoptChartTokens();
class BkStat extends LitElement {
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
    tone: { reflect: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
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
  formattedValue() {
    if (this.valueText)
      return this.valueText;
    const v = this.value;
    if (v === void 0 || v === null || v === "")
      return "\u2013";
    const n = typeof v === "number" ? v : Number(v);
    if (typeof v === "string" && (v.trim() === "" || !Number.isFinite(n)))
      return v;
    return formatFigure(this.i18n.locale, n, this.notation === "compact", this.valueFormat);
  }
  renderDelta() {
    const d = this.delta;
    if (d === void 0 || d === null || !Number.isFinite(d))
      return nothing;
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
export {
  BkStat
};
//# sourceMappingURL=bk-stat.js.map
