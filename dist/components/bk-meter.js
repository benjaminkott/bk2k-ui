import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../internal/intl.js";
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
    mark: { type: Number },
    markText: { attribute: "mark-text" },
    tone: { reflect: true },
    label: {},
    showValue: { type: Boolean, attribute: "show-value" },
    valueText: { attribute: "value-text" },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true }
  };
  internals = this.attachInternals();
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
    .rail { position: relative; }
    /* The mark: a slim pill, higher than the bar, in a gap that the mask cuts out of the bar. The gap shows the surface
       below, whatever its colour. The pill stays inside the bar at both ends, on whole pixels. */
    :host(:state(mark)) {
      --_bk-meter-mark-w: var(--bk-meter-mark-width, var(--bk-indicator-width));
      --_bk-meter-mark-x: round(calc((100% - var(--_bk-meter-mark-w)) * var(--_bk-bar-mark-p)), 1px);
      --_bk-meter-mark-gap: var(--bk-meter-mark-gap, var(--bk-space-0));
      --_bk-meter-mark-to: right;
    }
    :host(:state(mark):dir(rtl)) { --_bk-meter-mark-to: left; }
    :host(:state(mark)) .track {
      mask: linear-gradient(to var(--_bk-meter-mark-to),
        currentColor calc(var(--_bk-meter-mark-x) - var(--_bk-meter-mark-gap)), transparent 0,
        transparent calc(var(--_bk-meter-mark-x) + var(--_bk-meter-mark-w) + var(--_bk-meter-mark-gap)), currentColor 0);
    }
    .mark {
      position: absolute; inset-block: calc(-1 * var(--bk-space-0) - var(--bk-border-width)); inset-inline-start: var(--_bk-meter-mark-x);
      inline-size: var(--_bk-meter-mark-w); border-radius: var(--bk-radius-full);
      background: var(--bk-meter-mark, var(--bk-text)); pointer-events: none;
    }
    /* A soft tint of the fill from the start to the mark: what is left up to the mark. */
    .reach {
      position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: calc(var(--_bk-bar-mark-p) * 100%);
      background: var(--bk-meter-fill, var(--_bk-bar-fill)); opacity: var(--bk-meter-reach-opacity, 0.22);
    }
    /* The text is centred below its mark: its box starts at the nearer end of the bar and has the mark in its middle.
       A text that is wider than this box stays at that end, so it never leaves the bar. */
    .mark-row { display: flex; font-size: var(--bk-text-xs); color: var(--bk-meter-mark-text, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    :host(:state(mark-late)) .mark-row { justify-content: end; }
    #mark-text { min-inline-size: calc(min(var(--_bk-bar-mark-p), 1 - var(--_bk-bar-mark-p)) * 200%); max-inline-size: 100%; text-align: center; overflow-wrap: anywhere; }
    @media (forced-colors: active) { .mark { background: CanvasText; } .reach { display: none; } }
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
    const share = (v) => max > min ? (Math.min(max, Math.max(min, v)) - min) / (max - min) : 0;
    return { min, max, value, fraction: share(value), mark: typeof this.mark === "number" && Number.isFinite(this.mark) ? share(this.mark) : void 0 };
  }
  /** The tone in effect: `tone` if set, else derived from the regions. */
  get currentTone() {
    if (this.tone)
      return this.tone;
    const { min, max, value } = this.range;
    return meterTone({ value, min, max, low: this.low, high: this.high, optimum: this.optimum });
  }
  willUpdate(changed) {
    if (!["value", "min", "max", "mark", "variant"].some((name) => changed.has(name)))
      return;
    const { fraction, mark } = this.range;
    setHostVars(this, { "--_bk-bar-p": String(fraction), "--_bk-bar-mark-p": mark === void 0 ? "" : String(mark) });
    const drawn = mark !== void 0 && this.variant !== "ring";
    for (const [state, on] of [["mark", drawn], ["mark-late", drawn && mark > 0.5]]) {
      if (on)
        this.internals.states.add(state);
      else
        this.internals.states.delete(state);
    }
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
      hasExtra: this.slots.has(),
      mark: this.range.mark !== void 0,
      markText: this.markText
    });
  }
}
define("bk-meter", BkMeter);
export {
  BkMeter,
  meterTone
};
//# sourceMappingURL=bk-meter.js.map
