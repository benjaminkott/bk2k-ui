import { css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { setHostVars } from "../internal/host-vars.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-scale.js";
import "#bk/i18n/parts/de/components/bk-scale.js";
class BkScale extends BkElement {
  static properties = {
    value: { type: Number },
    min: { type: Number },
    max: { type: Number },
    goal: { type: Number },
    tolerance: { type: Number },
    hold: { type: Number },
    active: { type: Boolean, reflect: true },
    stale: { type: Boolean, reflect: true },
    size: { reflect: true, useDefault: true },
    major: { type: Number },
    minor: { type: Number },
    label: {},
    showValue: { type: Boolean, attribute: "show-value" },
    valueText: { attribute: "value-text" },
    formatOptions: { attribute: false, hasChanged: dataChanged }
  };
  internals = this.attachInternals();
  i18n = new LocalizeController(this);
  /** The goal that the last rendered value reached. */
  reachedGoal;
  constructor() {
    super();
    this.value = 0;
    this.min = 0;
    this.max = 100;
    this.tolerance = 0;
    this.hold = 0;
    this.active = false;
    this.stale = false;
    this.size = "md";
    this.label = "";
    this.showValue = false;
  }
  static styles = [base, css`
    :host { display: block; overflow-x: clip; --_bk-scale-h: var(--bk-scale-tick-height, var(--bk-space-3)); --_bk-scale-p: var(--bk-scale-pointer, var(--bk-text)); --_bk-scale-size: var(--bk-scale-pointer-size, var(--bk-space-3)); }
    :host(:state(goal)) { --_bk-scale-p: var(--bk-scale-pointer, var(--bk-warning-text)); }
    :host(:state(reached)) { --_bk-scale-p: var(--bk-scale-pointer, var(--bk-success-text)); }
    .head { display: flex; align-items: baseline; justify-content: space-between; gap: var(--bk-space-inline); margin-block-end: var(--bk-space-1-5); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); color: var(--bk-scale-label-color, var(--bk-text-muted)); }
    :host([active]) .head, :host([active]) .value { color: var(--bk-scale-active-color, var(--bk-accent-text)); }
    .value { color: var(--bk-scale-value-color, var(--bk-text)); font-weight: var(--bk-weight-medium); font-variant-numeric: tabular-nums; white-space: nowrap; }
    :host([stale]) .value { color: var(--bk-text-muted); }
    /* Room at the sides for half a number and half the pointer. */
    .track { position: relative; margin-inline: var(--bk-space-4); padding-block-start: var(--bk-space-3); }
    .ticks { position: relative; block-size: var(--_bk-scale-h); }
    .tick { position: absolute; inset-block-end: 0; inset-inline-start: calc(var(--_bk-scale-at) * (100% - var(--bk-border-width))); inline-size: var(--bk-border-width); block-size: round(calc(var(--_bk-scale-h) * 0.5), 1px); background: var(--bk-scale-tick, var(--bk-line-strong)); }
    .tick.major { block-size: 100%; background: var(--bk-scale-major-tick, var(--bk-text-muted)); }
    .zone {
      position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-scale-from) * 100%); inline-size: calc((var(--_bk-scale-to) - var(--_bk-scale-from)) * 100%);
      background: var(--bk-scale-zone-bg, var(--bk-success-soft)); border-inline: var(--bk-indicator-width) solid var(--bk-scale-zone-border, var(--bk-success-solid));
    }
    /* The box is as wide as the scale and moves by its own width: only the compositor works while the value changes. */
    .pointer { position: absolute; inset-block-start: 0; inset-inline: 0; block-size: var(--bk-space-2-5); pointer-events: none; translate: calc(var(--_bk-scale-dir, 1) * var(--_bk-scale-now) * 100%) 0; transition: translate var(--bk-duration) var(--bk-ease); }
    :host(:dir(rtl)) { --_bk-scale-dir: -1; }
    .pointer::before { content: ""; position: absolute; inset-block: 0; inset-inline-start: calc(var(--_bk-scale-size) / -2); inline-size: var(--_bk-scale-size); background: var(--_bk-scale-p); clip-path: polygon(0 0, 100% 0, 50% 100%); transition: background-color var(--bk-duration); }
    /* Out of date: a hollow pointer, so the colour is not the only sign. */
    :host([stale]) { --_bk-scale-p: var(--bk-scale-pointer, var(--bk-text-muted)); }
    :host([stale]) .pointer::before { clip-path: polygon(evenodd, 0 0, 100% 0, 50% 100%, 0 0, 25% 15%, 75% 15%, 50% 65%, 25% 15%); }
    :host([size="sm"]) { --_bk-scale-h: var(--bk-scale-tick-height, var(--bk-space-2)); --_bk-scale-size: var(--bk-scale-pointer-size, var(--bk-space-2-5)); }
    :host([size="sm"]) .head { font-size: var(--bk-text-xs); margin-block-end: var(--bk-space-1); }
    :host([size="sm"]) .track { margin-inline: var(--bk-space-1-5); padding-block-start: var(--bk-space-2-5); }
    :host([size="sm"]) .pointer { block-size: var(--bk-space-2); }
    :host([size="lg"]) { --_bk-scale-h: var(--bk-scale-tick-height, var(--bk-space-5)); --_bk-scale-size: var(--bk-scale-pointer-size, var(--bk-space-4)); }
    :host([size="lg"]) .head { font-size: var(--bk-type-lead); }
    :host([size="lg"]) .track { padding-block-start: var(--bk-space-4); }
    :host([size="lg"]) .pointer { block-size: var(--bk-space-3); }
    .texts { position: relative; block-size: var(--bk-line-height-body); margin-block-start: var(--bk-space-1); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-scale-text-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums; }
    :host([size="lg"]) .texts { font-size: var(--bk-type-body); }
    .text { position: absolute; inset-inline-start: calc(var(--_bk-scale-at) * 100%); inline-size: 0; display: flex; justify-content: center; white-space: nowrap; }
    @media (forced-colors: active) { .tick { background: CanvasText; } .zone { border-color: Highlight; } .pointer::before { background: CanvasText; forced-color-adjust: none; } }
  `];
  get lo() {
    return Math.min(this.min, this.max);
  }
  get hi() {
    return Math.max(this.min, this.max);
  }
  get hasGoal() {
    return typeof this.goal === "number" && Number.isFinite(this.goal);
  }
  get room() {
    return this.tolerance > 0 ? this.tolerance : (this.hi - this.lo) / 20;
  }
  get hasValue() {
    return typeof this.value === "number" && Number.isFinite(this.value);
  }
  /** Whether the value is at the goal, within the tolerance. After that, `hold` more counts too. A `stale` value reaches nothing. */
  get reached() {
    if (!this.hasGoal || !this.hasValue || this.stale)
      return false;
    const more = this.reachedGoal === this.goal && this.hold > 0 ? this.hold : 0;
    return Math.abs(this.value - this.goal) <= this.room + more + 1e-9;
  }
  share(v) {
    return this.hi > this.lo ? Math.min(1, Math.max(0, (v - this.lo) / (this.hi - this.lo))) : 0;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    setHostVars(this, { "--_bk-scale-now": String(this.share(this.hasValue ? this.value : this.lo)) });
    this.reachedGoal = this.reached ? this.goal : void 0;
    for (const [state, on] of [["goal", this.hasGoal], ["reached", this.reached]]) {
      if (on)
        this.internals.states.add(state);
      else
        this.internals.states.delete(state);
    }
  }
  /** The steps of `size` inside the range, counted from 0 when 0 is in it. At most 200: a wrong step does not stop the page. */
  steps(size) {
    if (!(size > 0) || (this.hi - this.lo) / size > 200)
      return [];
    const origin = this.lo <= 0 && this.hi >= 0 ? 0 : this.lo, near = size / 1e3;
    const list = [];
    for (let k = Math.ceil((this.lo - origin - near) / size); origin + k * size <= this.hi + near; k++)
      list.push(origin + k * size);
    return list;
  }
  render() {
    const format = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? { maximumFractionDigits: 2 });
    const name = this.label || this.getAttribute("aria-label") || this.i18n.t("meter");
    const text = this.valueText ?? (this.hasValue ? format.format(this.value) : "\u2013");
    const spoken = this.hasValue ? this.stale ? this.i18n.t("scaleStale", { value: text }) : text : this.i18n.t("scaleEmpty");
    const size = this.major && this.major > 0 ? this.major : (this.hi - this.lo) / 4;
    const major = this.steps(size), goal = this.hasGoal ? format.format(this.goal) : void 0;
    const minor = this.steps(this.minor && this.minor > 0 ? this.minor : size / 5).filter((v) => !major.some((m) => Math.abs(m - v) < size / 50));
    const says = goal === void 0 ? spoken : this.i18n.t("scaleGoal", { value: spoken, goal });
    const at = (v) => ({ "--_bk-scale-at": String(this.share(v)) });
    return html`
      ${this.label || this.showValue ? html`<div class="head" part="label"><span id="label">${this.label}</span>${this.showValue ? html`<span class="value" part="value" aria-hidden="true">${text}</span>` : nothing}</div>` : nothing}
      <div class="track" part="track" role=${this.hasValue ? "meter" : "img"} aria-label=${this.hasValue ? name : `${name}: ${says}`}
        aria-valuemin=${this.hasValue ? this.lo : nothing} aria-valuemax=${this.hasValue ? this.hi : nothing} aria-current=${this.active ? "true" : nothing}
        aria-valuenow=${this.hasValue ? Math.min(this.hi, Math.max(this.lo, this.value)) : nothing} aria-valuetext=${this.hasValue ? says : nothing}>
        <div class="ticks">
          ${goal === void 0 ? nothing : html`<span class="zone" part="zone" style=${styleMap({ "--_bk-scale-from": String(this.share(this.goal - this.room)), "--_bk-scale-to": String(this.share(this.goal + this.room)) })}></span>`}
          ${minor.map((v) => html`<span class="tick" style=${styleMap(at(v))}></span>`)}${major.map((v) => html`<span class="tick major" style=${styleMap(at(v))}></span>`)}
        </div>
        ${this.hasValue ? html`<span class="pointer" part="pointer"></span>` : nothing}
        ${this.size === "sm" ? nothing : html`<div class="texts" aria-hidden="true">${goal === void 0 ? major.map((v) => html`<span class="text" part="text" style=${styleMap(at(v))}>${format.format(Object.is(v, -0) ? 0 : v)}</span>`) : html`<span class="text" part="text" style=${styleMap(at(this.goal))}>${goal}</span>`}</div>`}
      </div>`;
  }
}
define("bk-scale", BkScale);
export {
  BkScale
};
//# sourceMappingURL=bk-scale.js.map
