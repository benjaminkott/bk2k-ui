import { css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { translate, type MessageKey } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { asciiDigits } from "../internal/date-field.js";
import { TextField } from "../internal/text-field.js";
import { formatDuration } from "../format.js";
import "./bk-icon.js";
import { submitImplicitly } from "../internal/submit.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-duration.js";
import "#bk/i18n/parts/de/components/bk-input-duration.js";
import "#bk/i18n/parts/load/components/bk-input-duration.js";
// end of texts

type Segment = "hour" | "minute";

const DURATION_RE = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/i;

/**
 * Whole minutes of an ISO 8601 duration (`PT1H30M`, `PT90M`, `P1DT2H`), else null. A day counts as
 * 24 hours. The function drops seconds. It does not accept years, months and weeks, because their length varies.
 */
export function parseIsoDuration(s: string | null | undefined): number | null {
  const m = s ? DURATION_RE.exec(s.trim()) : null;
  if (!m || s!.trim().toUpperCase() === "P" || /T$/i.test(s!.trim())) return null;
  const [, d, h, mi, se] = m;
  return (+(d ?? 0)) * 1440 + (+(h ?? 0)) * 60 + (+(mi ?? 0)) + Math.floor(+(se?.replace(",", ".") ?? 0) / 60);
}

/** The ISO 8601 duration of a number of whole minutes: `PT1H30M`, `PT2H`, `PT45M`, `PT0M`. */
export function formatIsoDuration(minutes: number): string {
  const total = Math.max(0, Math.floor(minutes));
  const h = Math.floor(total / 60), m = total % 60;
  return h && m ? `PT${h}H${m}M` : h ? `PT${h}H` : `PT${m}M`;
}

const NAMES: Record<Segment, MessageKey> = { hour: "timeHours", minute: "timeMinutes" };
const SEPARATORS = new Set([":", ".", ",", " ", "/", "-", "h"]);
/** The highest number of hours without `max`. */
const MAX_HOURS = 99;

/**
 * A field for a length of time in hours and minutes, for example the length of a visit or of a task.
 *
 * ```html
 * <bk-input-duration name="length" label="Length of the visit" value="PT1H30M" step="PT15M"></bk-input-duration>
 * ```
 *
 * The box contains two segments, hours and minutes, each with its unit in the locale
 * (`Intl.NumberFormat`, for example "1 hr 30 min"). Each segment is a `role="spinbutton"` with
 * its own name (i18n `timeHours`, `timeMinutes`) inside a group named by the label. A time of day
 * is a different value: use `<bk-input-time>` for it.
 *
 * - **Keyboard** on a segment: ↑/↓ step the segment. On the minutes the step is `step` (when it
 *   is less than an hour), and the minutes carry into the hours: 1 hr 45 min + 15 min is 2 hr 0 min.
 *   The duration stops at 0 and at `max`. PageUp/PageDown step the minutes by 10 steps. Home/End
 *   go to the lowest and highest value of the segment. ←/→ go to the previous or next segment.
 *   Digits fill the segment and move to the next segment when no further digit fits. Backspace and
 *   Delete clear the segment. Tab moves through the segments.
 * - **Value** is an ISO 8601 duration: `PT1H30M`, `PT2H`, `PT45M`, `PT0M`. It is "" while both
 *   segments are empty. An empty segment counts as 0 while the other one has a value. The field
 *   accepts `PT90M` and `P1DT2H` too and shows them as hours and minutes. It drops seconds.
 *   `valueAsNumber` is the duration in milliseconds (NaN when empty). `parseIsoDuration()` and
 *   `formatIsoDuration()` convert between the value and whole minutes.
 * - **Form-associated**: `name`, `required`, reset, a disabled `<fieldset>`, `<label for>`, state
 *   restore. Validity: `valueMissing`, `rangeUnderflow` / `rangeOverflow` (`min`/`max`, ISO
 *   durations), `stepMismatch` (`step`, an ISO duration, counted from `min`, else from 0).
 *
 * Extras in the box (the shared text field extras of `bk-input-text`): `prefix`, `suffix`, `clearable`,
 * and the `start` and `end` slots.
 *
 * i18n keys: `timeHours`, `timeMinutes`, `timeEmpty` (the names and the empty value of the segments),
 * `durationUnderflow`, `durationOverflow`, `durationStep` (the validation messages with `{duration}`).
 *
 * @slot start - Content in the box before the duration, for example a `<bk-icon>`.
 * @slot end - Content in the box after the duration.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box (`role="group"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart segment - Each segment (`role="spinbutton"`); also `segment-hour` and `segment-minute`.
 * @csspart unit - Each unit after a segment ("hr", "min").
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-duration-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-duration-segment-padding - Inline padding of a segment (default --bk-space-0).
 * @cssprop --bk-input-duration-segment-radius - Corners of a segment (default --bk-radius-xs).
 * @cssprop --bk-input-duration-segment-focus-bg - Background of the focused segment (default --bk-accent-solid).
 * @cssprop --bk-input-duration-segment-focus-fg - Text of the focused segment (default --bk-on-accent).
 * @cssprop --bk-input-duration-placeholder - Colour of empty segments (default --bk-field-placeholder, else --bk-text-faint).
 * @cssprop --bk-input-duration-unit-color - Colour of the units (default --bk-text-muted).
 * @cssprop --bk-input-duration-unit-gap - Space between a segment and its unit (default --bk-space-1).
 * @cssprop --bk-input-duration-gap - Space between the unit of the hours and the minutes (default --bk-space-2).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of a segment, and when the field is cleared.
 * @fires {Event} change - When the value changes, and when the field is cleared.
 *
 * @tag bk-input-duration
 * @keyboard ←, → - Move to the previous or next segment.
 * @keyboard ↑, ↓ - Increase or decrease the segment by one step. The minutes carry into the hours.
 * @keyboard PageUp, PageDown - Increase or decrease the minutes by 10 steps, the hours by 10.
 * @keyboard Home, End - Set the segment to its lowest or highest value.
 * @keyboard 0–9 - Type the value of the segment. A complete value moves to the next segment.
 * @keyboard Backspace, Delete - Clear the segment. Backspace in an empty segment moves to the segment before it.
 * @keyboard Enter - In a form, submit the form.
 * @a11y The box is a `group` with the name of the field. A disabled field sets `aria-disabled` on the group. Each segment is a `spinbutton` with its own name (hours, minutes), `aria-valuenow`, the bounds and `aria-valuetext` with the unit ("1 hour"). The segments have the same order in every writing direction.
 */
export class BkInputDuration extends TextField {
  static properties = {
    ...TextField.properties,
    value: { noAccessor: true },
    min: {},
    max: {},
    step: {},
    readonly: { type: Boolean, reflect: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    locale: {},
    segs: { state: true },
  };

  /** The shortest duration, an ISO 8601 duration (`PT15M`). */
  declare min: string | undefined;
  /** The longest duration, an ISO 8601 duration (`PT8H`). Without it the hours go to 99. */
  declare max: string | undefined;
  /** Granularity, an ISO 8601 duration (default `PT1M`). `PT15M` steps the minutes by 15. */
  declare step: string | undefined;
  /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint` (default `next`: Enter moves to the next segment). */
  declare enterKeyHint: string;
  /** The user cannot change the value, but can still focus and select it. */
  declare readonly: boolean;
  /** BCP 47 locale for the units, digits and texts. Defaults to the nearest `lang`. */
  declare locale: string | undefined;
  private declare segs: Record<Segment, number | null>;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  private buffer = "";
  private lastValue = "";

  constructor() {
    super();
    this.readonly = false;
    this.enterKeyHint = "";
    this.segs = { hour: null, minute: null };
  }

  /* ---------- value ---------- */

  /** Whole minutes from the segments, or null while both are empty. An empty segment counts as 0. */
  private get minutes(): number | null {
    const { hour, minute } = this.segs;
    if (hour === null && minute === null) return null;
    return (hour ?? 0) * 60 + (minute ?? 0);
  }

  private fromMinutes(total: number | null): Record<Segment, number | null> {
    return total === null ? { hour: null, minute: null } : { hour: Math.floor(total / 60), minute: total % 60 };
  }

  /** The duration as ISO 8601 (`PT1H30M`), "" while both segments are empty. */
  get value() {
    const t = this.minutes;
    return t === null ? "" : formatIsoDuration(t);
  }

  set value(v: string) {
    const old = this.value;
    this.segs = this.fromMinutes(parseIsoDuration(v));
    this.lastValue = this.value;
    this.requestUpdate("value", old);
  }

  /** The duration in milliseconds, NaN when empty. */
  get valueAsNumber() {
    const t = this.minutes;
    return t === null ? Number.NaN : t * 60000;
  }

  set valueAsNumber(ms: number) {
    this.value = Number.isFinite(ms) && ms >= 0 ? formatIsoDuration(ms / 60000) : "";
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
  }

  /* ---------- form ---------- */

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".segment") ?? null;
  }

  protected formValue() {
    return this.value || null;
  }

  protected resetValue() {
    this.value = this.defaultValue;
  }

  protected restoreValue(state: string) {
    this.value = state;
  }

  private get localeName() {
    return this.locale || this.i18n.locale;
  }

  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  private tr(key: MessageKey, params?: Record<string, string | number>) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }

  /** A number with its unit in the locale: "1 hr" (short) or "1 hour" (long). */
  private unitText(n: number, unit: "hour" | "minute", display: "short" | "long") {
    return numberFormat(this.localeName, unit, display).format(n);
  }

  /** A duration for messages: "1 hr, 30 min" (Intl.DurationFormat in the locale). */
  private formatMinutes(total: number) {
    return formatDuration(total * 60000, { locale: this.localeName });
  }

  private get stepMinutes() {
    const s = parseIsoDuration(this.step);
    return s && s > 0 ? s : 1;
  }

  protected computeValidity(): { flags: ValidityStateFlags; message: string } {
    const t = this.minutes;
    if (t === null) {
      if (!this.required) return { flags: {}, message: "" };
      return { flags: { valueMissing: true }, message: this.tr("valueRequired") };
    }
    const min = parseIsoDuration(this.min), max = parseIsoDuration(this.max);
    if (min !== null && t < min) return { flags: { rangeUnderflow: true }, message: this.tr("durationUnderflow", { duration: this.formatMinutes(min) }) };
    if (max !== null && t > max) return { flags: { rangeOverflow: true }, message: this.tr("durationOverflow", { duration: this.formatMinutes(max) }) };
    const step = this.stepMinutes, base0 = min ?? 0;
    if ((t - base0) % step !== 0) {
      const near = base0 + Math.round((t - base0) / step) * step;
      return { flags: { stepMismatch: true }, message: this.tr("durationStep", { duration: this.formatMinutes(near) }) };
    }
    return { flags: {}, message: "" };
  }

  /* ---------- public ---------- */

  /** Focuses the first empty segment, else the first one. */
  focus(options?: FocusOptions) {
    const segs = this.segments;
    (segs.find((s) => this.segs[s.dataset.seg as Segment] === null) ?? segs[0])?.focus(options);
  }

  blur() {
    (this.shadowRoot?.activeElement as HTMLElement | null)?.blur();
  }

  /* ---------- editing ---------- */

  private get segments() {
    return [...(this.renderRoot?.querySelectorAll<HTMLElement>(".segment") ?? [])];
  }

  /** The highest number of hours: from `max`, else 99. */
  private get maxHours() {
    const max = parseIsoDuration(this.max);
    return max === null ? MAX_HOURS : Math.floor(max / 60);
  }

  /** Lowest and highest value of a segment. */
  private bounds(seg: Segment): [number, number] {
    return seg === "hour" ? [0, this.maxHours] : [0, 59];
  }

  /** Sets a segment. The first value in an empty field fills the other segment with 0. */
  private set(seg: Segment, v: number | null) {
    if (this.segs[seg] === v) return;
    const segs = { ...this.segs, [seg]: v };
    if (v !== null && this.minutes === null) for (const k of Object.keys(segs) as Segment[]) segs[k] ??= 0;
    this.segs = segs;
    this.changed();
  }

  /** Sets both segments from a number of minutes. */
  private setMinutes(total: number) {
    const next = this.fromMinutes(total);
    if (next.hour === this.segs.hour && next.minute === this.segs.minute) return;
    this.segs = next;
    this.changed();
  }

  private changed() {
    emit(this, "input");
    const value = this.value;
    if (value !== this.lastValue) {
      this.lastValue = value;
      emit(this, "change");
    }
  }

  /** Steps a segment. Minutes carry into the hours. The duration stops at 0 and at `max`. */
  private stepSegment(seg: Segment, dir: number, big = false) {
    const max = parseIsoDuration(this.max) ?? MAX_HOURS * 60 + 59;
    const unit = seg === "hour" ? 60 : this.stepMinutes < 60 ? this.stepMinutes : 1;
    const inc = unit * (big ? 10 : 1);
    const cur = this.minutes;
    if (cur === null) return this.setMinutes(dir > 0 ? Math.min(unit, max) : 0);
    const rest = seg === "minute" ? cur % unit : 0;
    const next = dir > 0 ? cur - rest + inc : rest ? cur - rest : cur - inc;
    this.setMinutes(Math.min(max, Math.max(0, next)));
  }

  private move(from: HTMLElement, dir: number) {
    const segs = this.segments;
    const next = segs[segs.indexOf(from) + dir];
    next?.focus();
    return !!next;
  }

  private onSegmentFocus() {
    this.buffer = "";
  }

  private typeDigit(el: HTMLElement, seg: Segment, d: number) {
    const [, hi] = this.bounds(seg);
    const more = this.buffer ? +(this.buffer + d) : NaN;
    if (this.buffer && more <= hi) {
      this.buffer += String(d);
      this.set(seg, more);
      if (more * 10 > hi) {
        this.buffer = "";
        this.move(el, 1);
      }
      return;
    }
    this.buffer = String(d);
    this.set(seg, Math.min(d, hi));
    if (d * 10 > hi) {
      this.buffer = "";
      this.move(el, 1);
    }
  }

  private typeText(el: HTMLElement, seg: Segment, text: string) {
    for (const ch of asciiDigits(text)) {
      const digit = "0123456789".indexOf(ch);
      if (digit >= 0) this.typeDigit(el, seg, digit);
      else if (SEPARATORS.has(ch.toLowerCase()) && this.segs[seg] !== null) {
        this.buffer = "";
        this.move(el, 1);
      }
    }
  }

  private onSegmentKeydown(e: KeyboardEvent) {
    const el = e.currentTarget as HTMLElement;
    const seg = el.dataset.seg as Segment;
    if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Enter") {
      e.preventDefault();
      const form = this.internals.form;
      if (form) setTimeout(() => submitImplicitly(form));
      return;
    }
    const editable = !this.readonly && !this.isDisabled;
    const [lo, hi] = this.bounds(seg);
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowRight":
        // The segments always run left to right (dir="ltr"), also in right-to-left pages.
        this.move(el, e.key === "ArrowRight" ? 1 : -1);
        break;
      case "ArrowUp":
      case "ArrowDown":
        if (editable) this.stepSegment(seg, e.key === "ArrowUp" ? 1 : -1);
        this.buffer = "";
        break;
      case "PageUp":
      case "PageDown":
        if (editable) this.stepSegment(seg, e.key === "PageUp" ? 1 : -1, true);
        this.buffer = "";
        break;
      case "Home":
      case "End":
        if (editable) this.set(seg, e.key === "Home" ? lo : hi);
        this.buffer = "";
        break;
      case "Backspace":
      case "Delete":
        this.buffer = "";
        if (!editable) break;
        if (this.segs[seg] === null && e.key === "Backspace") this.move(el, -1);
        else this.set(seg, null);
        break;
      default:
        if (e.key.length !== 1) return;
        if (editable) this.typeText(el, seg, e.key);
    }
    e.preventDefault();
  }

  /** Touch keyboards send text through beforeinput (keydown reports "Unidentified"). Handle the text here and leave the DOM unchanged. */
  private onBeforeInput(e: InputEvent) {
    e.preventDefault();
    if (this.readonly || this.isDisabled) return;
    const el = e.currentTarget as HTMLElement;
    const seg = el.dataset.seg as Segment;
    if (e.inputType.startsWith("delete")) {
      this.buffer = "";
      this.set(seg, null);
    } else if (e.data) this.typeText(el, seg, e.data);
  }

  /* ---------- clear ---------- */

  protected get filled() {
    return this.minutes !== null;
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  protected emptyValue() {
    this.buffer = "";
    this.segs = { hour: null, minute: null };
    this.lastValue = "";
  }

  private onLabelClick(e: Event) {
    if ((e.target as Element).closest("label")) this.focus();
  }

  /* ---------- rendering ---------- */

  static styles = [TextField.styles, css`
    :host { --_bk-text-field-font-size: var(--bk-input-duration-font-size); }
    .box { cursor: text; }
    :host .box:has(.action) { padding-inline-end: var(--bk-space-1); }
    .segments {
      flex: 1; min-width: 0; display: flex; align-items: center; white-space: nowrap;
      font-size: var(--_bk-text-field-fs); font-variant-numeric: tabular-nums;
      --_bk-input-duration-seg-pad: var(--bk-input-duration-segment-padding, var(--bk-space-0));
    }
    /* The first text lines up with the text of the other fields; the focus box of the segment reaches into the field padding. */
    .segments > .segment:first-child { margin-inline-start: calc((2ch - var(--_bk-input-duration-seg-w)) / 2); }
    .segment {
      display: inline-flex; align-items: center; justify-content: center; position: relative; min-block-size: var(--bk-space-6);
      padding-inline: var(--_bk-input-duration-seg-pad);
      /* A segment is a target of at least --bk-target-floor (WCAG 2.5.8). */
      --_bk-input-duration-seg-w: max(calc(2ch + 2 * var(--_bk-input-duration-seg-pad)), var(--bk-target-floor));
      min-inline-size: var(--_bk-input-duration-seg-w);
      border-radius: var(--bk-input-duration-segment-radius, var(--bk-radius-xs));
      caret-color: transparent; outline: none; text-align: center; -webkit-tap-highlight-color: transparent;
    }
    .segment::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .segment::selection { background: transparent; }
    .segment.empty { color: var(--bk-input-duration-placeholder, var(--bk-field-placeholder, var(--bk-text-faint))); }
    .segment:focus {
      background: var(--bk-input-duration-segment-focus-bg, var(--bk-accent-solid));
      color: var(--bk-input-duration-segment-focus-fg, var(--bk-on-accent));
    }
    .unit {
      color: var(--bk-input-duration-unit-color, var(--bk-text-muted)); white-space: pre;
      margin-inline-start: var(--bk-input-duration-unit-gap, var(--bk-space-1));
    }
    .unit:not(:last-child) { margin-inline-end: var(--bk-input-duration-gap, var(--bk-space-2)); }
    :host([disabled]) .box { cursor: not-allowed; }
    @media (forced-colors: active) {
      .segment:focus { background: Highlight; color: HighlightText; forced-color-adjust: none; }
    }
  `];

  /** The unit of a segment as the locale writes it after a number ("hr", "Std."). */
  private unitLabel(seg: Segment, n: number) {
    const parts = numberFormat(this.localeName, seg, "short").formatToParts(n);
    return parts.find((p) => p.type === "unit")?.value ?? "";
  }

  private renderSegment(seg: Segment, invalid: boolean) {
    const v = this.segs[seg];
    const [lo, hi] = this.bounds(seg);
    const shown = v ?? (this.minutes !== null ? 0 : null);
    const digits = seg === "minute" ? 2 : 1;
    const text = v === null ? "-".repeat(digits) : digitFormat(this.localeName, digits).format(v);
    const off = this.isDisabled;
    const editable = !off && !this.readonly;
    return html`<span role="spinbutton" part="segment segment-${seg}" class="segment ${v === null ? "empty" : ""}" data-seg=${seg}
      id=${ifDefined(seg === "hour" ? "control" : undefined)} tabindex=${off ? "-1" : "0"}
      contenteditable=${editable ? "true" : "false"} inputmode="numeric" spellcheck="false"
      autocapitalize="off" autocorrect="off" enterkeyhint=${this.enterKeyHint || "next"} aria-label=${this.tr(NAMES[seg])}
      aria-valuenow=${ifDefined(shown === null ? undefined : shown)} aria-valuemin=${lo} aria-valuemax=${hi}
      aria-valuetext=${shown === null ? this.tr("timeEmpty") : this.unitText(shown, seg, "long")} aria-invalid=${invalid ? "true" : "false"}
      aria-required=${this.required ? "true" : "false"} aria-readonly=${ifDefined(this.readonly ? "true" : undefined)}
      aria-disabled=${ifDefined(off ? "true" : undefined)}
      .textContent=${live(text)} @keydown=${this.onSegmentKeydown} @beforeinput=${this.onBeforeInput} @focus=${this.onSegmentFocus}></span>
      <span class="unit" part="unit" aria-hidden="true">${this.unitLabel(seg, v ?? 2)}</span>`;
  }

  render() {
    const desc = this.descriptionIds();
    const invalid = this.showInvalid;
    return html`<div class="field-root" @click=${this.onLabelClick}>
      ${this.renderField(html`<div class=${this.boxClass} part="box" role="group"
            aria-labelledby=${ifDefined(this.label ? "label" : undefined)} aria-label=${ifDefined(this.label ? undefined : this.forwardedName)}
            aria-describedby=${ifDefined(desc)} aria-disabled=${ifDefined(this.isDisabled ? "true" : undefined)}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="segments" dir="ltr">
            ${this.renderSegment("hour", invalid)}${this.renderSegment("minute", invalid)}
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
    </div>`;
  }
}

const formats = new Map<string, Intl.NumberFormat>();

/** A cached `Intl.NumberFormat` for a unit; English when the locale is not valid. */
function numberFormat(locale: string, unit: "hour" | "minute", display: "short" | "long") {
  const key = `${locale}|${unit}|${display}`;
  let f = formats.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: display });
    } catch {
      f = new Intl.NumberFormat("en", { style: "unit", unit, unitDisplay: display });
    }
    formats.set(key, f);
  }
  return f;
}

const digitFormats = new Map<string, Intl.NumberFormat>();

/** A cached `Intl.NumberFormat` with a minimum number of digits, in the digits of the locale. */
function digitFormat(locale: string, digits: number) {
  const key = `${locale}|${digits}`;
  let f = digitFormats.get(key);
  if (!f) {
    try {
      f = new Intl.NumberFormat(locale, { minimumIntegerDigits: digits, useGrouping: false });
    } catch {
      f = new Intl.NumberFormat("en", { minimumIntegerDigits: digits, useGrouping: false });
    }
    digitFormats.set(key, f);
  }
  return f;
}

define("bk-input-duration", BkInputDuration);

declare global {
  interface HTMLElementTagNameMap { "bk-input-duration": BkInputDuration; }
}
