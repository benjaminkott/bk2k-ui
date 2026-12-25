import { LitElement, css, html, nothing, svg } from "lit";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../internal/intl.js";
import "#bk/i18n/parts/en/components/bk-progress.js";
import "#bk/i18n/parts/de/components/bk-progress.js";
import "#bk/i18n/parts/load/components/bk-progress.js";
class BkProgress extends LitElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    label: {},
    showValue: { type: Boolean, attribute: "show-value" },
    hideLabel: { type: Boolean, attribute: "hide-label", reflect: true },
    tone: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    unit: {},
    eta: { type: Boolean },
    segments: { type: Number }
  };
  constructor() {
    super();
    this.max = 100;
    this.label = "";
    this.showValue = false;
    this.hideLabel = false;
    this.tone = "accent";
    this.size = "md";
    this.variant = "bar";
    this.eta = false;
  }
  static styles = [base, barStyles("progress"), css`
    .indeterminate .bar { width: 40%; transform: none; animation: slide 1.4s var(--bk-ease) infinite; }
    @keyframes slide { from { translate: -100% 0; } to { translate: 250% 0; } }
    @media (prefers-reduced-motion: reduce) { .indeterminate .bar { animation-duration: 3s; } }

    /* Ring: an SVG circle drawn with pathLength 100, so the fill is a dash of --_bk-bar-p * 100. */
    :host([variant="ring"]) { display: inline-block; --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-md)); }
    :host([variant="ring"][size="sm"]) { --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-sm)); }
    :host([variant="ring"][size="lg"]) { --_bk-progress-ring: var(--bk-progress-ring-size, var(--bk-control-lg)); }
    .ringrow { display: flex; align-items: center; gap: var(--bk-space-2); }
    .ring { position: relative; flex: none; display: grid; place-items: center; inline-size: var(--_bk-progress-ring); block-size: var(--_bk-progress-ring); }
    .ring svg { position: absolute; inset: 0; inline-size: 100%; block-size: 100%; transform: rotate(-90deg); overflow: visible; }
    /* The accent fill of the bar is a gradient. A stroke takes only a colour. */
    .ring.accent { --_bk-bar-fill: var(--bk-progress-accent, var(--bk-accent-solid)); }
    .ring circle { fill: none; stroke-width: var(--bk-progress-ring-width, 3); }
    .rtrack { stroke: var(--bk-progress-ring-track, var(--bk-progress-track, var(--bk-track))); }
    .rfill {
      stroke: var(--bk-progress-fill, var(--_bk-bar-fill)); stroke-linecap: round;
      stroke-dasharray: calc(var(--_bk-bar-p, 0) * 100) 100; transition: stroke-dasharray var(--bk-duration) var(--bk-ease);
    }
    .ring.indeterminate svg { animation: spin 1.2s linear infinite; }
    .ring.indeterminate .rfill { stroke-dasharray: 25 75; transition: none; }
    @keyframes spin { to { transform: rotate(270deg); } }
    @media (prefers-reduced-motion: reduce) { .ring.indeterminate svg { animation-duration: 4s; } }
    .rvalue { position: relative; font-size: var(--bk-progress-ring-value-size, clamp(0.5rem, calc(var(--_bk-progress-ring) * 0.24), var(--bk-text-xs))); color: var(--bk-progress-value-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .reta { color: var(--bk-progress-value-color, var(--bk-text-muted)); }
    .rlabel { display: grid; gap: var(--bk-space-0); min-width: 0; font-size: var(--bk-type-small); color: var(--bk-progress-label-color, var(--bk-text)); }
    @media (forced-colors: active) { .rtrack { stroke: GrayText; } .rfill { stroke: Highlight; } }
  `];
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  get pct() {
    if (this.value === void 0 || this.value === null || Number.isNaN(this.value))
      return void 0;
    return Math.min(1, Math.max(0, this.value / (this.max || 100)));
  }
  /** The fill of each part of a bar with `segments`: undefined without parts or without a value. */
  get parts() {
    const n = Math.floor(this.segments ?? 0), p = this.pct;
    if (!(n >= 2) || p === void 0)
      return void 0;
    return Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, p * n - i)));
  }
  /** The first value and its time: the speed counts from here, so a task that resumes at 40 % does not count the 40 % as instant. */
  start;
  willUpdate(changed) {
    if (changed.has("value") || changed.has("max"))
      setHostVars(this, { "--_bk-bar-p": String(this.pct ?? 0) });
    if (changed.has("value")) {
      const v = this.pct;
      if (v === void 0 || this.start && v < this.start.v)
        this.start = void 0;
      if (v !== void 0 && !this.start)
        this.start = { t: performance.now(), v };
    }
  }
  /** "About 20 seconds left", from the speed since the first value; undefined while there is too little to go on. */
  timeLeft() {
    const p = this.pct, s = this.start;
    if (!this.eta || p === void 0 || !s || p >= 1 || p - s.v < 99e-4)
      return void 0;
    const elapsed = performance.now() - s.t;
    if (elapsed < 1e3)
      return void 0;
    const sec = elapsed / (p - s.v) * (1 - p) / 1e3;
    const [n, unit, digits] = sec < 60 ? [Math.max(1, Math.round(sec)), "second", 0] : sec < 3600 ? [Math.round(sec / 60), "minute", 0] : [sec / 3600, "hour", 1];
    const time = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit, unitDisplay: "long", maximumFractionDigits: digits }).format(n);
    return this.i18n.t("progressEta", { time });
  }
  /** "42 of 120 MB" with `unit`; undefined without one or with a unit that Intl does not know. */
  amount() {
    if (!this.unit)
      return void 0;
    try {
      const max = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit: this.unit, unitDisplay: "short" }).format(this.max || 100);
      return this.i18n.t("progressAmount", { value: new Intl.NumberFormat(this.i18n.locale).format(this.value ?? 0), max });
    } catch {
      return void 0;
    }
  }
  /** The ring shows the percentage in its centre (an amount does not fit); its value text is the amount. */
  renderRing(p, percent, text, left) {
    const label = this.hideLabel ? "" : this.label;
    return html`<div class="ringrow">
      <div class="ring ${this.tone} ${p === void 0 ? "indeterminate" : ""}" part="track" role="progressbar"
        aria-labelledby=${label ? "label" : nothing} aria-label=${label ? nothing : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${p === void 0 ? nothing : this.max} aria-valuenow=${p === void 0 ? nothing : this.value ?? nothing}
        aria-valuetext=${text === void 0 ? nothing : left ? `${text}, ${left}` : text}>
        ${svg`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.showValue && percent ? html`<span class="rvalue" aria-hidden="true">${percent}</span>` : nothing}
      </div>
      ${label || left || this.slots.has() ? html`<div class="rlabel"><span id="label" part="label">${label}</span>${left ? html`<span class="reta" aria-hidden="true">${left}</span>` : nothing}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : nothing}
    </div>`;
  }
  render() {
    const p = this.pct;
    const percent = p === void 0 ? void 0 : formatPercent(this.i18n.locale, p);
    const text = p === void 0 ? void 0 : this.amount() ?? percent;
    const left = this.timeLeft();
    if (this.variant === "ring")
      return this.renderRing(p, percent, text, left);
    const shown = [this.showValue ? text : void 0, left].filter(Boolean).join(" \xB7 ") || void 0;
    return barTemplate({
      role: "progressbar",
      label: this.hideLabel ? "" : this.label,
      fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
      shown,
      tone: this.tone,
      trackClass: p === void 0 ? "indeterminate" : "",
      min: 0,
      max: p === void 0 ? void 0 : this.max,
      now: p === void 0 ? void 0 : this.value,
      valueText: text && left ? `${text}, ${left}` : text,
      hasExtra: this.slots.has(),
      parts: this.parts
    });
  }
}
define("bk-progress", BkProgress);
export {
  BkProgress
};
//# sourceMappingURL=bk-progress.js.map
