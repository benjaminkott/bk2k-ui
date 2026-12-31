import { css, html, nothing, svg, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { setHostVars } from "../internal/host-vars.js";
import { LocalizeController } from "../i18n.js";
import { dataChanged } from "../internal/same-data.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../internal/intl.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-progress.js";
import "#bk/i18n/parts/de/components/bk-progress.js";
// end of texts

/** The longest even move, ms: after a long pause the bar still answers a new value in a useful time. */
const MAX_MOVE = 10_000;

/** One part of a job in `parts`: a part of `trackProgress()` has this form. */
export interface ProgressPartState {
  /** The work in the part, in one unit for all parts. */
  readonly size: number;
  readonly value: number;
  readonly state?: "waiting" | "running" | "done" | "failed" | "stopped";
}

/**
 * Progress of a task: a bar or a ring with a known `value`, or an indeterminate animation without one.
 *
 * `variant="ring"` draws a circle for tight places (a button row, a card corner, a file row): the
 * label is beside it and `show-value` shows the percentage in its centre.
 *
 * `unit` shows the amount instead of the percentage: "42 of 120 MB". Its value is a unit of `Intl.NumberFormat`
 * (`megabyte`, `second`, `kilometer`, …). The component formats the amount in the locale. For a count of things that are not a unit
 * (files, records), the app puts a plural message in the default slot.
 *
 * ```html
 * <bk-progress label="Export" value="42" max="120" unit="megabyte" show-value>Packing the attachments.</bk-progress>
 * ```
 *
 * `eta` estimates the time left from the speed since the first value of the bar: "About 20 seconds
 * left". The estimate shows after the bar has moved by 1 % and at least one second has passed. A value that goes back starts the
 * count again.
 *
 * `segments` shows the bar in parts of the same width, for a task with a known number of steps (the chunks of an
 * export, the files of an upload). The value fills the parts from the start: with `max="3"` and `segments="3"`, the
 * value 1.5 fills the first part and half of the second one. An indeterminate bar and the ring have no parts.
 *
 * ```html
 * <bk-progress label="Generating" value="1.5" max="3" segments="3">Part 2 of 3</bk-progress>
 * ```
 *
 * `parts` (a property) shows a job of parts with different sizes: each part is as wide as its work, fills by itself and has the colour of
 * its state (`failed` is red, `stopped` is grey). It takes `parts` of a tracker (`@bk2k/ui/progress.js`), and then `value` and `max` are not
 * necessary. The ring shows the whole.
 *
 * ```ts
 * bar.parts = film.parts; // [{ size: 48, value: 48, state: "done" }, { size: 90, value: 31, state: "failed" }, …]
 * ```
 *
 * `running` is for a task whose value comes in steps (a job that the app asks for every two seconds). The bar moves at an even
 * speed to each new value: the move takes as long as the time between the last values. A light band runs along the bar, so the
 * user sees that the task works while the value stays the same. The bar itself does not guess: it never goes past the value.
 * Remove `running` when the task waits, stops or fails. A full bar has no band. Keep the element on the page and set only
 * `value`: a new element starts without a move.
 *
 * ```html
 * <bk-progress label="Rendering" value="420" max="1300" running eta>Scene 4 of 13</bk-progress>
 * ```
 *
 * The slot `center` puts something else than the percentage into the ring: an icon, the place in a queue. `waiting` is for a task that
 * did not start: the track of the ring is dashed. It does not move: nothing works yet.
 *
 * ```html
 * <bk-progress variant="ring" waiting label="Dunes" hide-label><span slot="center">2</span></bk-progress>
 * ```
 *
 * A screen reader announces it as a progressbar with the name from `label`. With `hide-label` the label names the bar but is not visible.
 * Use it for a bar whose context already says what it is (a row in a job list, a card).
 *
 * @tag bk-progress
 * @slot - Extra text under the bar (for example "12 of 40 files").
 * @slot center - The centre of the ring, instead of the percentage.
 * @csspart track - The bar's track.
 * @csspart indicator - The filled part.
 * @csspart segment - One part of a bar with `segments`.
 * @csspart label - The label row.
 * @cssprop --bk-progress-height - Bar height (default --bk-space-1-5; sm --bk-space-1, lg --bk-space-2-5).
 * @cssprop --bk-progress-track - Track colour (default --bk-track).
 * @cssprop --bk-progress-radius - Corner radius (default --bk-radius-full).
 * @cssprop --bk-progress-segment-gap - Space between the parts of a bar with `segments` (default --bk-space-1).
 * @cssprop --bk-progress-fill - Fill colour, overriding the tone. The ring takes only a colour, no gradient.
 * @cssprop --bk-progress-{tone} - Fill per tone (default --bk-{tone}-solid; accent --bk-accent-fill, a gradient with --bk-gradient, in the ring --bk-accent-solid; neutral --bk-text-muted). The ring takes only a colour, no gradient.
 * @cssprop --bk-progress-ring-size - Ring diameter (default from `size`: --bk-control-sm, --bk-control-md, --bk-control-lg).
 * @cssprop --bk-progress-ring-width - Ring stroke width in units of a 24 box (default 3).
 * @cssprop --bk-progress-ring-track - Ring track colour (default --bk-progress-track, else --bk-track).
 * @cssprop --bk-progress-ring-value-size - Size of the percentage in the ring (default 24% of the ring, at most --bk-text-xs, so "100%" stays inside).
 * @cssprop --bk-progress-waiting - Colour of the dashes of a `waiting` ring (default --bk-line-strong).
 * @cssprop --bk-progress-band - Colour of the band of a `running` bar (default --bk-text at 18 %).
 * @cssprop --bk-progress-band-duration - One pass of the band (default 2s, scaled by --bk-motion).
 * @cssprop --bk-progress-label-color - Label colour (default --bk-text).
 * @cssprop --bk-progress-value-color - Value colour (default --bk-text-muted).
 * i18n keys: `progress` (the name without a label), `progressAmount`, `progressEta`.
 * @a11y A `progressbar` with a name from `label` (`hide-label` keeps the name and hides the text). It has `aria-valuenow`, `aria-valuemax` and `aria-valuetext` (with the time left of `eta`); an indeterminate bar has no value.
 */
export class BkProgress extends BkElement {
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
    waiting: { type: Boolean, reflect: true },
  };

  /** Current value; omit for an indeterminate bar. */
  declare value: number | undefined;
  /** Maximum (default 100). */
  declare max: number;
  /** Visible label and accessible name. */
  declare label: string;
  /** A unit of `Intl.NumberFormat` (`megabyte`, `second`, …): the value reads as an amount, "42 of 120 MB". */
  declare unit: string | undefined;
  /** Shows the value next to the label: the percentage, or the amount with `unit`. */
  declare showValue: boolean;
  /** Uses `label` as the accessible name but does not show it. */
  declare hideLabel: boolean;
  /** `accent` (default), `neutral`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** Shows the estimated time left, from the speed since the first value. */
  declare eta: boolean;
  /** Number of parts of the bar (2 or more). The value fills them from the start. */
  declare segments: number | undefined;
  /** The parts of the task, each with its size, value and state. They give the value and the maximum of the bar. */
  declare parts: readonly ProgressPartState[] | undefined;
  /** The task works now: the bar moves evenly between the values, and a band shows the work while the value stays the same. */
  declare running: boolean;
  /** The task did not start yet: a dashed ring. A bar is empty. */
  declare waiting: boolean;
  /** Bar height: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** `bar` (default) or `ring`. */
  declare variant: "bar" | "ring";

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

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  /** The value and the maximum: from the attributes, or the sum of the parts. */
  private get amounts() {
    if (!this.parts?.length) return { value: this.value ?? undefined, max: this.max || 100 };
    let value = 0, max = 0;
    for (const p of this.parts) { value += p.value; max += p.size; }
    return { value, max: max || 1 };
  }

  private get pct() {
    const { value, max } = this.amounts;
    if (value === undefined || Number.isNaN(value)) return undefined;
    return Math.min(1, Math.max(0, value / max));
  }

  /** The fill of each part of a bar with `segments`: undefined without parts or without a value. */
  private get fills() {
    if (this.parts?.length) return this.parts.map((p) => (p.size > 0 ? Math.min(1, Math.max(0, p.value / p.size)) : 0));
    const n = Math.floor(this.segments ?? 0), p = this.pct;
    if (!(n >= 2) || p === undefined) return undefined;
    return Array.from({ length: n }, (_, i) => Math.min(1, Math.max(0, p * n - i)));
  }

  /** The band shows: the task runs, has a value and is not at its end. */
  private get working() { return this.running && this.pct !== undefined && this.pct < 1; }

  /** The first value and its time: the speed counts from here, so a task that resumes at 40 % does not count the 40 % as instant. */
  private start?: { t: number; v: number };

  /** The last value and its time, and the usual time between two values: the length of the next move, ms. */
  private last?: { t: number; p: number };
  private gap = 0;
  private partVars?: Record<string, string>[];

  /** Plans the even move to a new value. The first value, a value that goes back and the end do not wait. */
  private plan() {
    const p = this.pct, last = this.last, t = performance.now();
    if (p === undefined || !last || p < last.p) this.gap = 0;
    else if (p > last.p) {
      const gap = Math.min(MAX_MOVE, t - last.t);
      this.gap = this.gap ? (this.gap + gap) / 2 : gap;
    }
    // A little longer than the gap: the bar still moves when the next value comes a moment late.
    const time = p !== undefined && p < 1 && this.gap ? Math.round(this.gap * 1.1) : 0;
    setHostVars(this, { "--_bk-progress-time": time ? `${time}ms` : "" });
    // The parts fill one after the other: each one moves in its share of the time.
    const n = this.parts?.length ? 0 : Math.floor(this.segments ?? 0), from = last?.p ?? 0;
    this.partVars = time && n >= 2 ? Array.from({ length: n }, (_, i) => {
      const at = (x: number) => Math.min(i + 1, Math.max(i, x * n)), share = time / ((p! - from) * n || 1);
      return { "--_bk-progress-part-time": `${Math.round((at(p!) - at(from)) * share)}ms`, "--_bk-progress-part-wait": `${Math.round(Math.max(0, Math.min(i, p! * n) - from * n) * share)}ms` };
    }) : undefined;
    this.last = p === undefined ? undefined : { t, p };
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("value") || changed.has("max") || changed.has("segments") || changed.has("parts")) this.plan();
    if (changed.has("value") || changed.has("max") || changed.has("parts")) setHostVars(this, { "--_bk-bar-p": String(this.pct ?? 0) });
    if (changed.has("value") || changed.has("parts")) {
      const v = this.pct;
      if (v === undefined || (this.start && v < this.start.v)) this.start = undefined;
      if (v !== undefined && !this.start) this.start = { t: performance.now(), v };
    }
  }

  /** "About 20 seconds left", from the speed since the first value; undefined while there is too little to go on. */
  private timeLeft() {
    const p = this.pct, s = this.start;
    if (!this.eta || p === undefined || !s || p >= 1 || p - s.v < 0.0099) return undefined;
    const elapsed = performance.now() - s.t;
    if (elapsed < 1000) return undefined;
    const sec = (elapsed / (p - s.v)) * (1 - p) / 1000;
    const [n, unit, digits] = sec < 60 ? [Math.max(1, Math.round(sec)), "second", 0] : sec < 3600 ? [Math.round(sec / 60), "minute", 0] : [sec / 3600, "hour", 1];
    const time = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit: unit as string, unitDisplay: "long", maximumFractionDigits: digits as number }).format(n as number);
    return this.i18n.t("progressEta", { time });
  }

  /** "42 of 120 MB" with `unit`; undefined without one or with a unit that Intl does not know. */
  private amount() {
    if (!this.unit) return undefined;
    try {
      const max = new Intl.NumberFormat(this.i18n.locale, { style: "unit", unit: this.unit, unitDisplay: "short" }).format(this.amounts.max);
      return this.i18n.t("progressAmount", { value: new Intl.NumberFormat(this.i18n.locale).format(this.amounts.value ?? 0), max });
    } catch {
      return undefined;
    }
  }

  /** The ring shows the percentage in its centre (an amount does not fit); its value text is the amount. */
  private renderRing(p: number | undefined, percent: string | undefined, text: string | undefined, left: string | undefined) {
    const label = this.hideLabel ? "" : this.label;
    return html`<div class="ringrow">
      <div class="ring ${this.tone} ${this.waiting ? "waiting" : p === undefined ? "indeterminate" : this.working ? "working" : ""}" part="track" role="progressbar"
        aria-labelledby=${label ? "label" : nothing} aria-label=${label ? nothing : (this.hideLabel && this.label) || this.i18n.t("progress")}
        aria-valuemin="0" aria-valuemax=${p === undefined ? nothing : this.amounts.max} aria-valuenow=${p === undefined ? nothing : this.amounts.value ?? nothing}
        aria-valuetext=${this.waiting ? this.i18n.t("stepPending") : text === undefined ? nothing : left ? `${text}, ${left}` : text}>
        ${svg`<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rtrack" cx="12" cy="12" r="10.5" pathLength="100"></circle><circle class="rfill" part="indicator" cx="12" cy="12" r="10.5" pathLength="100"></circle></svg>`}
        ${this.slots.has("center") ? html`<span class="rvalue"><slot name="center"></slot></span>` : this.showValue && percent && !this.waiting ? html`<span class="rvalue" aria-hidden="true">${percent}</span>` : nothing}
      </div>
      ${label || left || this.slots.has() ? html`<div class="rlabel"><span id="label" part="label">${label}</span>${left ? html`<span class="reta" aria-hidden="true">${left}</span>` : nothing}<span class="extra" ?hidden=${!this.slots.has()}><slot></slot></span></div>` : nothing}
    </div>`;
  }

  render() {
    const p = this.pct;
    const percent = p === undefined ? undefined : formatPercent(this.i18n.locale, p);
    const text = p === undefined ? undefined : this.amount() ?? percent;
    const left = this.timeLeft();
    if (this.variant === "ring") return this.renderRing(p, percent, text, left);
    const shown = [this.showValue ? text : undefined, left].filter(Boolean).join(" · ") || undefined;
    const own = this.parts?.length ? this.parts : undefined;
    return barTemplate({
      role: "progressbar", label: this.hideLabel ? "" : this.label, fallbackName: (this.hideLabel && this.label) || this.i18n.t("progress"),
      shown, tone: this.tone, trackClass: this.waiting ? "" : p === undefined ? "indeterminate" : this.working ? "working" : "",
      min: 0, max: p === undefined ? undefined : this.amounts.max, now: p === undefined ? undefined : this.amounts.value,
      valueText: text && left ? `${text}, ${left}` : text,
      hasExtra: this.slots.has(),
      parts: this.fills,
      partSize: own?.map((s) => s.size),
      partClass: own?.map((s) => (s.state === "failed" ? "danger failed" : s.state === "stopped" ? "neutral" : s.state === "running" && this.running ? "current" : "")),
      current: !own && this.working && p !== undefined ? Math.floor(p * Math.floor(this.segments ?? 0)) : undefined,
      partVars: this.running ? this.partVars : undefined,
    });
  }
}

define("bk-progress", BkProgress);

declare global {
  interface HTMLElementTagNameMap { "bk-progress": BkProgress; }
}
