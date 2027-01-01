import { css, html, nothing, svg } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../internal/intl.js";
import "#bk/i18n/parts/en/components/bk-progress.js";
import "#bk/i18n/parts/de/components/bk-progress.js";
const MAX_MOVE = 1e4;
class BkProgress extends BkElement {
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
    segments: { type: Number },
    parts: { attribute: false, hasChanged: dataChanged },
    running: { type: Boolean, reflect: true },
    waiting: { type: Boolean, reflect: true }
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
    this.running = false;
    this.waiting = false;
  }
  static styles = [base, barStyles("progress"), css`
    .indeterminate .bar { width: 40%; transform: none; animation: slide 1.4s var(--bk-ease) infinite; }
    @keyframes slide { from { translate: -100% 0; } to { translate: 250% 0; } }
    @media (prefers-reduced-motion: reduce) { .indeterminate .bar { animation-duration: 3s; } }

    /* A task that runs: an even move to the next value. */
    :host([running]) .bar {
      transition: transform var(--_bk-progress-part-time, var(--_bk-progress-time, var(--bk-duration))) linear var(--_bk-progress-part-wait, 0ms), background-color var(--bk-duration);
    }
    :host([running]) .rfill { transition: stroke-dasharray var(--_bk-progress-time, var(--bk-duration)) linear; }
    /* The band runs over the whole track, so it also shows at 0 %. Only the transform animates. */
    .track.working:not(.parts)::after, .track.working > .current::after {
      content: ""; position: absolute; inset: 0; pointer-events: none;
      background: linear-gradient(90deg, transparent 35%, var(--bk-progress-band, color-mix(in oklab, var(--bk-text) 18%, transparent)) 50%, transparent 65%);
      animation: band calc(var(--bk-progress-band-duration, 2s) * var(--bk-motion, 1)) linear infinite;
    }
    @keyframes band { from { transform: translateX(-100%); } to { transform: translateX(100%); } }
    :host(:dir(rtl)) .track.working::after, :host(:dir(rtl)) .track.working > .current::after { animation-direction: reverse; }
    .ring.working svg { animation: work calc(var(--bk-progress-band-duration, 2s) * var(--bk-motion, 1)) ease-in-out infinite; }
    @keyframes work { 50% { opacity: 0.6; } }
    /* No move: the bar steps to the value, and the track gets lighter and darker slowly. */
    @media (prefers-reduced-motion: reduce) {
      :host([running]) .bar, :host([running]) .rfill { transition: none; }
      .track.working:not(.parts)::after, .track.working > .current::after { background: var(--bk-progress-band, color-mix(in oklab, var(--bk-text) 18%, transparent)); animation: glow 4s ease-in-out infinite; }
      @keyframes glow { 0%, 100% { opacity: 0; } 50% { opacity: 0.6; } }
      .ring.working svg { animation-duration: 4s; }
    }

    /* A part that failed also shows how much of it is missing: with stripes, because the accent of an app can be red too. */
    .part.failed { background: repeating-linear-gradient(-45deg, var(--bk-danger-solid) 0 var(--bk-space-0), var(--bk-danger-soft) 0 var(--bk-space-1)); }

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
    /* 12 dashes of a path of 100: a round cap adds the width of the stroke to each one. */
    .ring.waiting .rtrack { stroke-dasharray: 2 6.333; stroke-linecap: round; stroke: var(--bk-progress-waiting, var(--bk-line-strong)); }
    .ring.waiting .rfill { visibility: hidden; }
    .ring.waiting svg { animation: none; }
    .rvalue { position: relative; font-size: var(--bk-progress-ring-value-size, clamp(0.5rem, calc(var(--_bk-progress-ring) * 0.24), var(--bk-text-xs))); color: var(--bk-progress-value-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    .reta { color: var(--bk-progress-value-color, var(--bk-text-muted)); }
    .rlabel { display: grid; gap: var(--bk-space-0); min-width: 0; font-size: var(--bk-type-small); color: var(--bk-progress-label-color, var(--bk-text)); }
    @media (forced-colors: active) {
      .rtrack { stroke: GrayText; } .rfill { stroke: Highlight; } .ring.waiting .rtrack { stroke: CanvasText; }
      .ring.working svg { animation: none; }
      .part.failed .bar { background: CanvasText; }
    }
  `];
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  /** The value and the maximum: from the attributes, or the sum of the parts. */
  get amounts() {
    if (!this.parts?.length)
      return { value: this.value ?? void 0, max: this.max || 100 };
    let value = 0, max = 0;
    for (const p of this.parts) {
      value += p.value;
      max += p.size;
    }
    return { value, max: max || 1 };
  }
  get pct() {
    const { value, max } = this.amounts;
    if (value === void 0 || Number.isNaN(value))
      return void 0;
    return Math.min(1, Math.max(0, value / max));
  }
  /** The fill of each part of a bar with `segments`: undefined without parts or without a value. */
  get fills() {
    if (this.parts?.length)
      return this.parts.map((p2) => p2.size > 0 ? Math.min(1, Math.max(0, p2.value / p2.size)) : 0);
    const n = Math.floor(this.segments ?? 0), p = this.pct;
    if (!(n >= 2) || p === void 0)
      return void 0;
    return Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, p * n - i)));
  }
  /** The band shows: the task runs, has a value and is not at its end. */
  get working() {
    return this.running && this.pct !== void 0 && this.pct < 1;
  }
  /** The first value and its time: the speed counts from here, so a task that resumes at 40 % does not count the 40 % as instant. */
  start;
  /** The last value and its time, and the usual time between two values: the length of the next move, ms. */
  last;
  gap = 0;
  partVars;
  /** Plans the even move to a new value. The first value, a value that goes back and the end do not wait. */
  plan() {
    const p = this.pct, last = this.last, t = performance.now();
    if (p === void 0 || !last || p < last.p)
      this.gap = 0;
    else if (p > last.p) {
      const gap = Math.min(MAX_MOVE, t - last.t);
      this.gap = this.gap ? (this.gap + gap) / 2 : gap;
    }
    const time = p !== void 0 && p < 1 && this.gap ? Math.round(this.gap * 1.1) : 0;
    setHostVars(this, { "--_bk-progress-time": time ? `${time}ms` : "" });
    const n = this.parts?.length ? 0 : Math.floor(this.segments ?? 0), from = last?.p ?? 0;
    this.partVars = time && n >= 2 ? Array.from({ length: n }, (_, i) => {
      const at = (x) => Math.min(i + 1, Math.max(i, x * n)), share = time / ((p - from) * n || 1);
      return { "--_bk-progress-part-time": `${Math.round((at(p) - at(from)) * share)}ms`, "--_bk-progress-part-wait": `${Math.round(Math.max(0, Math.min(i, p * n) - from * n) * share)}ms` };
    }) : void 0;
    this.last = p === void 0 ? void 0 : { t, p };
  }
  willUpdate(changed) {
    if (changed.has("value") || changed.has("max") || changed.has("segments") || changed.has("parts"))
      this.plan();
    if (changed.has("value") || changed.has("max") || changed.has("parts"))
      setHostVars(this, { "--_bk-bar-p": String(this.pct ?? 0) });
    if (changed.has("value") || changed.has("parts")) {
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
      const max = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit: this.unit, unitDisplay: "short" }).format(this.amounts.max);
      return this.i18n.t("progressAmount", { value: new Intl.NumberFormat(this.i18n.locale).format(this.amounts.value ?? 0), max });
    } catch {
      return void 0;
    }
  }
  /** The ring shows the percentage in its centre (an amount does not fit); its value text is the amount. */
  renderRing(p, percent, text, left) {
    const label = this.hideLabel ? "" : this.label;
    return html`<div class="ringrow">
      <div class="ring ${this.tone} ${this.waiting ? "waiting" : p === void 0 ? "indeterminate" : this.working ? "working" : ""}" part="track" role="progressbar"
        aria-labelledby=${label ? "label" : nothing} aria-label=${label ? nothing : this.hideLabel && this.label || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${p === void 0 ? nothing : this.amounts.max} aria-valuenow=${p === void 0 ? nothing : this.amounts.value ?? nothing}
        aria-valuetext=${this.waiting ? this.i18n.t("stepPending") : text === void 0 ? nothing : left ? `${text}, ${left}` : text}>
        ${svg`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5" pathLength="100"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.slots.has("center") ? html`<span class="rvalue"><slot name="center"></slot></span>` : this.showValue && percent && !this.waiting ? html`<span class="rvalue" aria-hidden="true">${percent}</span>` : nothing}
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
    const own = this.parts?.length ? this.parts : void 0;
    return barTemplate({
      role: "progressbar",
      label: this.hideLabel ? "" : this.label,
      fallbackName: this.hideLabel && this.label || this.i18n.t("progress"),
      shown,
      tone: this.tone,
      trackClass: this.waiting ? "" : p === void 0 ? "indeterminate" : this.working ? "working" : "",
      min: 0,
      max: p === void 0 ? void 0 : this.amounts.max,
      now: p === void 0 ? void 0 : this.amounts.value,
      valueText: text && left ? `${text}, ${left}` : text,
      hasExtra: this.slots.has(),
      parts: this.fills,
      partSize: own?.map((s) => s.size),
      partClass: own?.map((s) => s.state === "failed" ? "danger failed" : s.state === "stopped" ? "neutral" : s.state === "running" && this.running ? "current" : ""),
      current: !own && this.working && p !== void 0 ? Math.floor(p * Math.floor(this.segments ?? 0)) : void 0,
      partVars: this.running ? this.partVars : void 0
    });
  }
}
define("bk-progress", BkProgress);
export {
  BkProgress
};
//# sourceMappingURL=bk-progress.js.map
