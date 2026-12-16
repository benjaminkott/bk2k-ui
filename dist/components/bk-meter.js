import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../charts/format.js";
import "#bk/i18n/parts/en/components/bk-meter.js";
import "#bk/i18n/parts/de/components/bk-meter.js";
import "#bk/i18n/parts/load/components/bk-meter.js";
function meterTone(o) {
  const min = o.min ?? 0;
  const max = Math.max(min, o.max ?? 1);
  const value = Math.min(max, Math.max(min, o.value));
  const low = Math.min(max, Math.max(min, o.low ?? min));
  const high = Math.min(max, Math.max(low, o.high ?? max));
  const optimum = Math.min(max, Math.max(min, o.optimum ?? (min + max) / 2));
  if (optimum < low)
    return value < low ? "success" : value <= high ? "warning" : "danger";
  if (optimum > high)
    return value > high ? "success" : value >= low ? "warning" : "danger";
  return value < low || value > high ? "warning" : "success";
}
class BkMeter extends LitElement {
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
    variant: { reflect: true, useDefault: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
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
  get range() {
    const min = Number.isFinite(this.min) ? this.min : 0;
    const max = Number.isFinite(this.max) ? Math.max(min, this.max) : Math.max(min, 1);
    const value = Math.min(max, Math.max(min, Number.isFinite(this.value) ? this.value : min));
    return { min, max, value, fraction: max > min ? (value - min) / (max - min) : 0 };
  }
  /** The tone in effect: `tone` if set, else derived from the regions. */
  get currentTone() {
    if (this.tone)
      return this.tone;
    const { min, max, value } = this.range;
    return meterTone({ value, min, max, low: this.low, high: this.high, optimum: this.optimum });
  }
  willUpdate(changed) {
    if (changed.has("value") || changed.has("min") || changed.has("max"))
      setHostVars(this, { "--_bk-bar-p": String(this.range.fraction) });
  }
  text() {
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
      role: "meter",
      label: this.label,
      fallbackName: this.getAttribute("aria-label") || this.i18n.t("meter"),
      shown: this.showValue ? text : void 0,
      tone: this.currentTone,
      min,
      max,
      now: value,
      valueText: text,
      hasExtra: this.slots.has()
    });
  }
}
define("bk-meter", BkMeter);
export {
  BkMeter,
  meterTone
};
//# sourceMappingURL=bk-meter.js.map
