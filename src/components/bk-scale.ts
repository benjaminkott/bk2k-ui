import { css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { setHostVars } from "../internal/host-vars.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-scale.js";
import "#bk/i18n/parts/de/components/bk-scale.js";
// end of texts

/**
 * A scale with a pointer: how far a value is from where it belongs. The eye reads the direction and the distance. Use it for a
 * value that the user adjusts by hand while the scale follows (an exposure, an angle, the tension of a string).
 * For how full something is, use `<bk-meter>`. To set a value, use `<bk-input-slider>`.
 *
 * ```html
 * <bk-scale label="Exposure" value="-0.3" min="-3" max="3" major="1" minor="0.333" show-value></bk-scale>
 * <bk-scale label="Level" value="1.8" min="-4" max="4" goal="0" tolerance="0.5"></bk-scale>
 * ```
 *
 * With a `goal`, a zone as wide as the `tolerance` shows where the value belongs, with the goal below it. Inside the zone the
 * pointer gets the colour of success. Without a goal, the scale shows a number at each main step.
 *
 * A value outside the range stays at the end of the scale. Set `value` as often as it changes: the pointer
 * moves smoothly, and nothing else moves.
 *
 * For a value that is not steady, `hold` keeps the goal reached until the value is that much outside the tolerance, so the colour does not
 * flicker at the edge. `value` without a number (`null`, `NaN`) is no value yet: the scale has no pointer. `stale` marks a value that
 * is out of date: the pointer is hollow, and the goal does not count as reached. `active` marks the scale that the user works on now.
 *
 * @csspart label - The row with the label and the value.
 * @csspart value - The printed value (`show-value`).
 * @csspart track - The scale (`role="meter"`).
 * @csspart pointer - The pointer at the value.
 * @csspart zone - The zone round the goal.
 * @csspart text - A number below the scale.
 * @cssprop --bk-scale-label-color - Colour of the label (default --bk-text-muted).
 * @cssprop --bk-scale-value-color - Colour of the printed value (default --bk-text).
 * @cssprop --bk-scale-tick - Colour of the small ticks (default --bk-line-strong).
 * @cssprop --bk-scale-major-tick - Colour of the main ticks (default --bk-text-muted).
 * @cssprop --bk-scale-tick-height - Height of a main tick (default --bk-space-3).
 * @cssprop --bk-scale-text-color - Colour of the numbers (default --bk-text-muted).
 * @cssprop --bk-scale-pointer - Colour of the pointer (default --bk-text; with a goal outside of it --bk-warning-text, inside of it --bk-success-text).
 * @cssprop --bk-scale-pointer-size - Width of the pointer (default --bk-space-3).
 * @cssprop --bk-scale-zone-bg - Fill of the zone (default --bk-success-soft).
 * @cssprop --bk-scale-zone-border - Colour of its two edges (default --bk-success-solid).
 * @cssprop --bk-scale-active-color - Colour of the label and the value while `active` (default --bk-accent-text).
 * @a11y With `active`, the scale has `aria-current`. With `stale`, `aria-valuetext` says so. Without a value the scale is an `img` whose name says it: a `meter` needs a value.
 * @a11y The scale is a `meter` with `aria-valuenow`, the bounds and `aria-valuetext`: the value, and with a goal the goal too. `label` names it, else `aria-label` on the element. The colour does not convey the meaning alone: the place of the pointer shows it.
 * @tag bk-scale
 */
export class BkScale extends BkElement {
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
    formatOptions: { attribute: false, hasChanged: dataChanged },
  };

  /** The value that the pointer shows. `null` or `NaN`: no value yet. */
  declare value: number | null;
  /** Start of the scale (default 0). */
  declare min: number;
  /** End of the scale (default 100). */
  declare max: number;
  /** The value to reach. */
  declare goal: number | undefined;
  /** How far from the goal the value is still right (default 0: a twentieth of the range). */
  declare tolerance: number;
  /** How far outside the tolerance a value that was at the goal still counts as reached (default 0). */
  declare hold: number;
  /** The scale that the user works on now. */
  declare active: boolean;
  /** The value is out of date, for example because the measurement stopped. */
  declare stale: boolean;
  /** `sm` (a tight row: lower ticks and no numbers below them), `md` (default), `lg` (readable from a distance). */
  declare size: "sm" | "md" | "lg";
  /** Distance between two main ticks (default: a quarter of the range). */
  declare major: number | undefined;
  /** Distance between two small ticks (default: a fifth of `major`). */
  declare minor: number | undefined;
  /** Visible label and accessible name. */
  declare label: string;
  /** Shows the value at the end of the label row. */
  declare showValue: boolean;
  /** Text for the value instead of the number ("−0.3 EV"). */
  declare valueText: string | undefined;
  /** `Intl.NumberFormat` options for the value and the numbers of the scale (a unit, a sign). */
  declare formatOptions: Intl.NumberFormatOptions | undefined;

  private internals = this.attachInternals();
  private i18n = new LocalizeController(this);
  /** The goal that the last rendered value reached. */
  private reachedGoal?: number;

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

  private get lo() { return Math.min(this.min, this.max); }
  private get hi() { return Math.max(this.min, this.max); }
  private get hasGoal() { return typeof this.goal === "number" && Number.isFinite(this.goal); }
  private get room() { return this.tolerance > 0 ? this.tolerance : (this.hi - this.lo) / 20; }

  private get hasValue() { return typeof this.value === "number" && Number.isFinite(this.value); }

  /** Whether the value is at the goal, within the tolerance. After that, `hold` more counts too. A `stale` value reaches nothing. */
  get reached() {
    if (!this.hasGoal || !this.hasValue || this.stale) return false;
    const more = this.reachedGoal === this.goal && this.hold > 0 ? this.hold : 0;
    return Math.abs(this.value! - this.goal!) <= this.room + more + 1e-9;
  }

  private share(v: number) {
    return this.hi > this.lo ? Math.min(1, Math.max(0, (v - this.lo) / (this.hi - this.lo))) : 0;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    setHostVars(this, { "--_bk-scale-now": String(this.share(this.hasValue ? this.value! : this.lo)) });
    this.reachedGoal = this.reached ? this.goal : undefined;
    for (const [state, on] of [["goal", this.hasGoal], ["reached", this.reached]] as const) {
      if (on) this.internals.states.add(state);
      else this.internals.states.delete(state);
    }
  }

  /** The steps of `size` inside the range, counted from 0 when 0 is in it. At most 200: a wrong step does not stop the page. */
  private steps(size: number) {
    if (!(size > 0) || (this.hi - this.lo) / size > 200) return [];
    const origin = this.lo <= 0 && this.hi >= 0 ? 0 : this.lo, near = size / 1000;
    const list: number[] = [];
    for (let k = Math.ceil((this.lo - origin - near) / size); origin + k * size <= this.hi + near; k++) list.push(origin + k * size);
    return list;
  }

  render() {
    const format = new Intl.NumberFormat(this.i18n.locale, this.formatOptions ?? { maximumFractionDigits: 2 });
    const name = this.label || this.getAttribute("aria-label") || this.i18n.t("meter");
    const text = this.valueText ?? (this.hasValue ? format.format(this.value!) : "–");
    const spoken = this.hasValue ? this.stale ? this.i18n.t("scaleStale", { value: text }) : text : this.i18n.t("scaleEmpty");
    const size = this.major && this.major > 0 ? this.major : (this.hi - this.lo) / 4;
    const major = this.steps(size), goal = this.hasGoal ? format.format(this.goal!) : undefined;
    const minor = this.steps(this.minor && this.minor > 0 ? this.minor : size / 5).filter((v) => !major.some((m) => Math.abs(m - v) < size / 50));
    const says = goal === undefined ? spoken : this.i18n.t("scaleGoal", { value: spoken, goal });
    const at = (v: number) => ({ "--_bk-scale-at": String(this.share(v)) });
    return html`
      ${this.label || this.showValue ? html`<div class="head" part="label"><span id="label">${this.label}</span>${this.showValue ? html`<span class="value" part="value" aria-hidden="true">${text}</span>` : nothing}</div>` : nothing}
      <div class="track" part="track" role=${this.hasValue ? "meter" : "img"} aria-label=${this.hasValue ? name : `${name}: ${says}`}
        aria-valuemin=${this.hasValue ? this.lo : nothing} aria-valuemax=${this.hasValue ? this.hi : nothing} aria-current=${this.active ? "true" : nothing}
        aria-valuenow=${this.hasValue ? Math.min(this.hi, Math.max(this.lo, this.value!)) : nothing} aria-valuetext=${this.hasValue ? says : nothing}>
        <div class="ticks">
          ${goal === undefined ? nothing : html`<span class="zone" part="zone" style=${styleMap({ "--_bk-scale-from": String(this.share(this.goal! - this.room)), "--_bk-scale-to": String(this.share(this.goal! + this.room)) })}></span>`}
          ${minor.map((v) => html`<span class="tick" style=${styleMap(at(v))}></span>`)}${major.map((v) => html`<span class="tick major" style=${styleMap(at(v))}></span>`)}
        </div>
        ${this.hasValue ? html`<span class="pointer" part="pointer"></span>` : nothing}
        ${this.size === "sm" ? nothing : html`<div class="texts" aria-hidden="true">${goal === undefined
          ? major.map((v) => html`<span class="text" part="text" style=${styleMap(at(v))}>${format.format(Object.is(v, -0) ? 0 : v)}</span>`)
          : html`<span class="text" part="text" style=${styleMap(at(this.goal!))}>${goal}</span>`}</div>`}
      </div>`;
  }
}

define("bk-scale", BkScale);

declare global {
  interface HTMLElementTagNameMap { "bk-scale": BkScale; }
}
