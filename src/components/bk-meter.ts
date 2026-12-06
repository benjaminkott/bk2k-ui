import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../charts/format.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-meter.js";
import "#bk/i18n/parts/de/components/bk-meter.js";
import "#bk/i18n/parts/load/components/bk-meter.js";
// end of texts

export type MeterTone = "info" | "success" | "warning" | "danger" | "attention";

/**
 * Tone of a value inside a range, as the native `<meter>` does: `low` and `high` split the range
 * into regions, and `optimum` shows which region is good. The optimum region is `success`, the
 * neighbouring region is `warning`, and the far region is `danger`. With the optimum in the middle, both outer
 * regions are `warning`.
 */
export function meterTone(o: { value: number; min?: number; max?: number; low?: number; high?: number; optimum?: number }): MeterTone {
  const min = o.min ?? 0;
  const max = Math.max(min, o.max ?? 1);
  const value = Math.min(max, Math.max(min, o.value));
  const low = Math.min(max, Math.max(min, o.low ?? min));
  const high = Math.min(max, Math.max(low, o.high ?? max));
  const optimum = Math.min(max, Math.max(min, o.optimum ?? (min + max) / 2));
  if (optimum < low) return value < low ? "success" : value <= high ? "warning" : "danger";
  if (optimum > high) return value > high ? "success" : value >= low ? "warning" : "danger";
  return value < low || value > high ? "warning" : "success";
}

/**
 * A gauge for a value within a known range (disk usage, quota, password strength), like the
 * native `<meter>`.
 *
 * `value`, `min`, `max`, `low`, `high` and `optimum` work as on the native element and select
 * the colour (`success`, `warning`, `danger`) automatically. Set `tone` to choose the colour yourself.
 *
 * For the progress of a task use `<bk-progress>` instead. Without a visible `label`, name it with
 * `aria-label` on the element.
 *
 * ```html
 * <bk-meter label="Storage" value="82" max="100" low="60" high="80" optimum="0" show-value></bk-meter>
 * ```
 *
 * `variant="ring"` draws the gauge as a small ring in the line of text (a context window in a
 * toolbar). The label names it for screen readers only. `show-value` shows the value after the ring
 * in the text colour of the tone. The default slot follows the value.
 *
 * @tag bk-meter
 * @slot - Extra text under the bar ("8.2 of 10 GB").
 * @csspart label - The label row.
 * @csspart track - The track (role="meter").
 * @csspart indicator - The filled part.
 * @cssprop --bk-meter-height - Bar height (default --bk-space-1-5; sm --bk-space-1, lg --bk-space-2-5).
 * @cssprop --bk-meter-track - Track colour (default --bk-track).
 * @cssprop --bk-meter-radius - Corner radius (default --bk-radius-full).
 * @cssprop --bk-meter-fill - Fill colour, overriding the tone.
 * @cssprop --bk-meter-{tone} - Fill per tone (default --bk-{tone}-solid; neutral --bk-text-muted).
 * @cssprop --bk-meter-label-color - Label colour (default --bk-text).
 * @cssprop --bk-meter-value-color - Value colour (default --bk-text-muted; ring: the tone's text colour).
 * @cssprop --bk-meter-{tone}-text - Value colour per tone in the ring (default --bk-{tone}-text; neutral --bk-text-muted).
 * @cssprop --bk-meter-ring-size - Diameter of the ring (default --bk-icon-sm; sm --bk-icon-xs, lg --bk-icon-md).
 * @cssprop --bk-meter-ring-width - Thickness of the ring (default a fifth of its size).
 * @a11y The track is a `meter` with `aria-valuenow`, the bounds and `aria-valuetext`. `label` names it, else `aria-label` on the element. The tone never conveys the meaning alone: the value is in the text.
 */
export class BkMeter extends LitElement {
  static properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    low: { type: Number },
    high: { type: Number },
    optimum: { type: Number },
    tone: { reflect: true },
    label: {},
    showValue: { type: Boolean, attribute: "show-value" },
    valueText: { attribute: "value-text" },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
  };

  /** The measured value, clamped to the range. */
  declare value: number;
  /** Lower bound (default 0). */
  declare min: number;
  /** Upper bound (default 1, as on the native element; set 100 for percentages). */
  declare max: number;
  /** Upper end of the low region. */
  declare low: number | undefined;
  /** Lower end of the high region. */
  declare high: number | undefined;
  /** The ideal value; it decides which region is good (default: the middle). */
  declare optimum: number | undefined;
  /** Fixed colour instead of the automatic one: `success`, `warning`, `danger`, `attention`, or `accent`/`neutral`. */
  declare tone: MeterTone | "accent" | "neutral" | undefined;
  /** Visible label and accessible name. */
  declare label: string;
  /** Shows the value (as a locale percentage of the range) next to the label. */
  declare showValue: boolean;
  /** Text for the value instead of the percentage, shown and announced ("8.2 of 10 GB"). */
  declare valueText: string | undefined;
  /** Bar height: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** `bar` (default) or `ring`: a small ring in the line of text. */
  declare variant: "bar" | "ring";

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 1;
    this.label = "";
    this.showValue = false;
    this.size = "md";
    this.variant = "bar";
  }

  static styles = [base, barStyles("meter"), css`
    :host([variant="ring"]) { display: inline-flex; vertical-align: middle; }
    .ring-wrap { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    .ring {
      --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-sm));
      flex: none; inline-size: var(--_bk-meter-size); block-size: var(--_bk-meter-size); border-radius: var(--bk-radius-full);
      background: conic-gradient(var(--bk-meter-fill, var(--_bk-bar-fill)) calc(var(--_bk-bar-p, 0) * 360deg), var(--bk-meter-track, var(--bk-track)) 0);
      /* The hole: a mask (only its alpha counts, so any opaque colour works). */
      mask: radial-gradient(farthest-side, transparent calc(100% - var(--bk-meter-ring-width, calc(var(--_bk-meter-size) / 5))), currentColor calc(100% - var(--bk-meter-ring-width, calc(var(--_bk-meter-size) / 5)) + var(--bk-border-width)));
    }
    /* The accent fill can be a gradient; the ring needs a colour. */
    .ring.accent { --_bk-bar-fill: var(--bk-meter-accent, var(--bk-accent-solid)); }
    :host([size="sm"]) .ring { --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-xs)); }
    :host([size="lg"]) .ring { --_bk-meter-size: var(--bk-meter-ring-size, var(--bk-icon-md)); }
    .ring-value { font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; color: var(--bk-meter-value-color, var(--_bk-meter-tone-text)); white-space: nowrap; }
    .ring-wrap.neutral { --_bk-meter-tone-text: var(--bk-meter-neutral-text, var(--bk-text-muted)); }
    .ring-wrap.accent { --_bk-meter-tone-text: var(--bk-meter-accent-text, var(--bk-accent-text)); }
    .ring-wrap.info { --_bk-meter-tone-text: var(--bk-meter-info-text, var(--bk-info-text)); }
    .ring-wrap.success { --_bk-meter-tone-text: var(--bk-meter-success-text, var(--bk-success-text)); }
    .ring-wrap.warning { --_bk-meter-tone-text: var(--bk-meter-warning-text, var(--bk-warning-text)); }
    .ring-wrap.danger { --_bk-meter-tone-text: var(--bk-meter-danger-text, var(--bk-danger-text)); }
    .ring-wrap.attention { --_bk-meter-tone-text: var(--bk-meter-attention-text, var(--bk-attention-text)); }
    @media (forced-colors: active) { .ring { background: conic-gradient(Highlight calc(var(--_bk-bar-p, 0) * 360deg), CanvasText 0); } }
  `];

  private get range() {
    const min = Number.isFinite(this.min) ? this.min : 0;
    const max = Number.isFinite(this.max) ? Math.max(min, this.max) : Math.max(min, 1);
    const value = Math.min(max, Math.max(min, Number.isFinite(this.value) ? this.value : min));
    return { min, max, value, fraction: max > min ? (value - min) / (max - min) : 0 };
  }

  /** The tone in effect: `tone` if set, else derived from the regions. */
  get currentTone() {
    if (this.tone) return this.tone;
    const { min, max, value } = this.range;
    return meterTone({ value, min, max, low: this.low, high: this.high, optimum: this.optimum });
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("value") || changed.has("min") || changed.has("max")) setHostVars(this, { "--_bk-bar-p": String(this.range.fraction) });
  }

  private text() {
    return this.valueText || formatPercent(this.i18n.locale, this.range.fraction);
  }

  render() {
    const { min, max, value } = this.range;
    const text = this.text();
    if (this.variant === "ring") {
      const tone = this.currentTone;
      return html`<span class="ring-wrap ${tone}">
        <span class="ring ${tone}" part="track" role="meter" aria-label=${this.label || this.getAttribute("aria-label") || this.i18n.t("meter")}
          aria-valuemin=${min} aria-valuemax=${max} aria-valuenow=${value} aria-valuetext=${text}></span>
        ${this.showValue ? html`<span class="ring-value" part="label" aria-hidden="true">${text}</span>` : nothing}
        <span ?hidden=${!this.slots.has()}><slot></slot></span>
      </span>`;
    }
    return barTemplate({
      role: "meter", label: this.label, fallbackName: this.getAttribute("aria-label") || this.i18n.t("meter"),
      shown: this.showValue ? text : undefined, tone: this.currentTone,
      min, max, now: value, valueText: text, hasExtra: this.slots.has(),
    });
  }
}

define("bk-meter", BkMeter);

declare global {
  interface HTMLElementTagNameMap { "bk-meter": BkMeter; }
}
