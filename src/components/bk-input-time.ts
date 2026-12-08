import { css, html, type PropertyValues } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { translate, type MessageKey } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { asciiDigits } from "../internal/date-field.js";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import { submitImplicitly } from "../internal/submit.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-time.js";
import "#bk/i18n/parts/de/components/bk-input-time.js";
import "#bk/i18n/parts/load/components/bk-input-time.js";
// end of texts

type Segment = "hour" | "minute" | "second" | "dayPeriod";
type Cycle = "h11" | "h12" | "h23";

interface TimeLocale {
  /** Segments and the literals between them, in the locale's order. */
  parts: { type: Segment | "literal"; value: string }[];
  cycle: Cycle;
  am: string;
  pm: string;
  /** Two-digit numbers in the locale's digits. */
  num: Intl.NumberFormat;
  /** Formats a time for messages. */
  format: Intl.DateTimeFormat;
}

const cache = new Map<string, TimeLocale>();

/** Segment order, literals, hour cycle and day period names of a locale (cached). */
function timeLocale(locale: string, seconds: boolean, cycle?: Cycle): TimeLocale {
  const key = `${locale}|${seconds}|${cycle ?? ""}`;
  let data = cache.get(key);
  if (data) return data;
  const opts: Intl.DateTimeFormatOptions = { hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}), timeZone: "UTC", ...(cycle ? { hourCycle: cycle } : {}) };
  let f: Intl.DateTimeFormat;
  try {
    f = new Intl.DateTimeFormat(locale, opts);
  } catch {
    f = new Intl.DateTimeFormat("en", opts);
  }
  const hc = f.resolvedOptions().hourCycle;
  const resolved: Cycle = hc === "h11" ? "h11" : hc === "h12" ? "h12" : "h23";
  const at = (h: number) => f.formatToParts(Date.UTC(2000, 0, 1, h, 5, 7));
  const parts = at(13).filter((p) => ["hour", "minute", "second", "dayPeriod", "literal"].includes(p.type))
    .map((p) => ({ type: p.type as Segment | "literal", value: p.value }));
  const period = (h: number) => at(h).find((p) => p.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
  data = {
    parts, cycle: resolved, am: period(1), pm: period(13),
    num: new Intl.NumberFormat(f.resolvedOptions().locale, { minimumIntegerDigits: 2, useGrouping: false }),
    format: new Intl.DateTimeFormat(f.resolvedOptions().locale, { hour: "2-digit", minute: "2-digit", ...(seconds ? { second: "2-digit" } : {}), timeZone: "UTC", ...(cycle ? { hourCycle: cycle } : {}) }),
  };
  cache.set(key, data);
  return data;
}

const TIME_RE = /^(\d{2}):(\d{2})(?::(\d{2})(?:\.\d{1,3})?)?$/;
const pad = (n: number) => String(n).padStart(2, "0");

/** Seconds since midnight of a valid "HH:MM[:SS]" string, else null. */
export function parseTime(s: string | null | undefined): number | null {
  const m = s ? TIME_RE.exec(s) : null;
  if (!m) return null;
  const h = +m[1], mi = +m[2], se = m[3] ? +m[3] : 0;
  return h < 24 && mi < 60 && se < 60 ? h * 3600 + mi * 60 + se : null;
}

const NAMES: Record<Segment, MessageKey> = { hour: "timeHours", minute: "timeMinutes", second: "timeSeconds", dayPeriod: "timeDayPeriod" };
const SEPARATORS = new Set([":", ".", ",", " ", "/", "-", "h"]);

/** A native time input that the component uses for the `valueMissing` message of the browser. */

/**
 * A time-of-day field like `<input type="time">`, styled the same in every browser.
 *
 * The box contains one segment per part of the time in the locale's order: hours, minutes, seconds
 * (when `step` is not a whole minute) and AM/PM where the locale uses a 12-hour clock
 * (`Intl.DateTimeFormat` `hourCycle`; `hour-cycle` overrides it). Each segment is a
 * `role="spinbutton"` with its own name (i18n `timeHours`, `timeMinutes`, `timeSeconds`,
 * `timeDayPeriod`) inside a group named by the label.
 *
 * - **Keyboard** on a segment: ↑/↓ step the segment (minutes by `step` when it is a whole number of
 *   minutes). The segment wraps around and does not carry. PageUp/PageDown step by 10. Home/End go
 *   to the lowest and highest value. ←/→ go to the previous/next segment. Digits fill the segment
 *   and move to the next segment when no further digit fits ("9" in the hours, "45" in the
 *   minutes). `:` or `.` move to the next segment too. Backspace and Delete clear the segment. On
 *   AM/PM, ↑/↓ switch the period, and the first letter of AM or PM sets it. Tab moves through the
 *   segments as in the native field.
 * - **Value** is the 24-hour ISO time `HH:MM` (`HH:MM:SS` with seconds). It is "" until every
 *   segment has a value. `valueAsNumber` is milliseconds since midnight (NaN when empty).
 * - **Form-associated**: `name`, `required`, reset, a disabled `<fieldset>`, `<label for>`, state
 *   restore. Validity: `valueMissing`, `badInput` (some segments empty), `rangeUnderflow` /
 *   `rangeOverflow` (`min`/`max`; `min` after `max` allows a range over midnight, as natively),
 *   `stepMismatch` (from `min`, else midnight).
 *
 * Extras in the box (the shared text field extras of `bk-input-text`): `prefix` and `suffix` show
 * short fixed text next to the time (`UTC`, `Uhr`). Screen readers read the text as part of the
 * field description. `clearable` shows a clear button while a segment has a value. The button is
 * not in the tab order. Backspace and Delete clear a segment from the keyboard.
 *
 * The segments are editable on touch devices too (the numeric keyboard opens). For a date and a
 * time put a `<bk-input-date>` and a `<bk-input-time>` side by side in a `<bk-cluster>`. A form
 * receives both values under their own names.
 *
 * @slot start - Content in the box before the time, for example a `<bk-icon>`.
 * @slot end - Content in the box after the time, for example a `<bk-button variant="ghost">`. For short text such as a time zone use `suffix`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box (`role="group"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart segment - Each segment (`role="spinbutton"`); also `segment-hour`, `segment-minute`, `segment-second`, `segment-dayPeriod`.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-time-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-time-segment-padding - Inline padding of a segment (default --bk-space-0).
 * @cssprop --bk-input-time-segment-radius - Corners of a segment (default --bk-radius-xs).
 * @cssprop --bk-input-time-segment-focus-bg - Background of the focused segment (default --bk-accent-solid).
 * @cssprop --bk-input-time-segment-focus-fg - Text of the focused segment (default --bk-on-accent).
 * @cssprop --bk-input-time-placeholder - Colour of empty segments (default --bk-field-placeholder, else --bk-text-faint).
 * @cssprop --bk-input-time-literal-color - Colour of the separators (default --bk-text-muted).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of a segment, and when the field is cleared.
 * @fires {Event} change - When the value changes (a complete time, or cleared), and when the field is cleared.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-time
 * @keyboard ←, → - Move to the previous or next segment.
 * @keyboard ↑, ↓ - Increase or decrease the segment by one step.
 * @keyboard PageUp, PageDown - Increase or decrease the minutes or the seconds by 10. Change the other segments by one step.
 * @keyboard Home, End - Set the segment to its lowest or highest value.
 * @keyboard 0–9 - Type the value of the segment. A complete value moves to the next segment.
 * @keyboard A, P - In the AM/PM segment: set AM or PM.
 * @keyboard Backspace, Delete - Clear the segment. Backspace in an empty segment moves to the segment before it.
 * @keyboard Enter - In a form, submit the form.
 * @a11y The box is a `group` with the name of the field. A disabled field sets `aria-disabled` on the group. Each segment is a `spinbutton` with its own name (hours, minutes, seconds, AM/PM), `aria-valuenow`, the bounds and `aria-valuetext`. The segments have the same order in every writing direction.
 */
export class BkInputTime extends TextField {
  static properties = {
    ...TextField.properties,
    value: { noAccessor: true },
    min: {},
    max: {},
    step: { type: Number },
    hourCycle: { attribute: "hour-cycle" },
    readonly: { type: Boolean, reflect: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    locale: {},
    autofocus: { type: Boolean },
    segs: { state: true },
  };

  /** Earliest time, `HH:MM[:SS]`. */
  declare min: string | undefined;
  /** Latest time, `HH:MM[:SS]`. */
  declare max: string | undefined;
  /** Granularity in seconds (default 60). A step below a minute, or not a whole number of minutes, shows seconds. 900 steps the minutes by 15. */
  declare step: number;
  /** Clock: `h12` (with AM/PM) or `h23`. Defaults to the locale's clock. */
  declare hourCycle: "h12" | "h23" | undefined;
  /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send` (default `next`: Enter moves to the next segment). */
  declare enterKeyHint: string;
  /** The user cannot change the value, but can still focus and select it. */
  declare readonly: boolean;
  /** BCP 47 locale for the order, clock, digits and texts. Defaults to the nearest `lang`. */
  declare locale: string | undefined;
  /** Focuses the field when it connects. */
  declare autofocus: boolean;
  /** Segment values in the display clock of `segCycle`. */
  private declare segs: Record<Segment, number | null>;

  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";

  /** The clock (12-hour or 24-hour) that the segments show. */
  private segCycle: Cycle = "h23";
  /** The value had seconds other than 0: show them even with a whole-minute step. */
  private valueSeconds = false;
  private buffer = "";
  private lastValue = "";

  constructor() {
    super();
    this.step = 60;
    this.readonly = false;
    this.enterKeyHint = "";
    this.autofocus = false;
    this.segs = { hour: null, minute: null, second: null, dayPeriod: null };
  }

  /* ---------- value ---------- */

  private get showSeconds() {
    const step = this.validStep;
    return (step !== null && step % 60 !== 0) || this.valueSeconds;
  }

  private get validStep() {
    return Number.isFinite(this.step) && this.step > 0 ? this.step : null;
  }

  private get loc() {
    return timeLocale(this.locale || this.i18n.locale, this.showSeconds, this.hourCycle === "h12" || this.hourCycle === "h23" ? this.hourCycle : undefined);
  }

  /** Seconds since midnight from the segments, or null while one is empty. */
  private get seconds(): number | null {
    const { hour, minute, second, dayPeriod } = this.segs;
    if (hour === null || minute === null || (this.showSeconds && second === null)) return null;
    let h = hour;
    if (this.segCycle !== "h23") {
      if (dayPeriod === null) return null;
      h = (hour % 12) + (dayPeriod === 1 ? 12 : 0);
    }
    return h * 3600 + minute * 60 + (this.showSeconds ? second ?? 0 : 0);
  }

  private fromSeconds(total: number | null, cycle: Cycle): Record<Segment, number | null> {
    if (total === null) return { hour: null, minute: null, second: null, dayPeriod: null };
    const h = Math.floor(total / 3600), m = Math.floor(total / 60) % 60, s = total % 60;
    const hour = cycle === "h23" ? h : cycle === "h12" ? h % 12 || 12 : h % 12;
    return { hour, minute: m, second: s, dayPeriod: cycle === "h23" ? null : h >= 12 ? 1 : 0 };
  }

  /** The time as 24-hour `HH:MM` or `HH:MM:SS` (with seconds), "" while a segment is empty. */
  get value() {
    const t = this.seconds;
    if (t === null) return "";
    const s = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}`;
    return this.showSeconds ? `${s}:${pad(t % 60)}` : s;
  }

  set value(v: string) {
    const old = this.value;
    const t = parseTime(v);
    this.valueSeconds = t !== null && t % 60 !== 0;
    this.segCycle = this.loc.cycle;
    this.segs = this.fromSeconds(t, this.segCycle);
    this.lastValue = this.value;
    this.requestUpdate("value", old);
  }

  /** Milliseconds since midnight (like the native time input), NaN when empty. */
  get valueAsNumber() {
    const t = this.seconds;
    return t === null ? Number.NaN : t * 1000;
  }

  set valueAsNumber(ms: number) {
    if (!Number.isFinite(ms)) {
      this.value = "";
      return;
    }
    const t = Math.floor(((ms / 1000) % 86400 + 86400) % 86400);
    this.value = `${pad(Math.floor(t / 3600))}:${pad(Math.floor(t / 60) % 60)}:${pad(t % 60)}`;
  }

  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue) this.defaultValue = this.getAttribute("value") ?? "";
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    // The clock follows the locale: refill the segments when it changes.
    const cycle = this.loc.cycle;
    if (cycle !== this.segCycle) {
      const t = this.seconds;
      const segs = t !== null ? this.fromSeconds(t, cycle) : { ...this.segs, hour: null, dayPeriod: null };
      this.segCycle = cycle;
      this.segs = segs;
    }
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

  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  private tr(key: MessageKey, params?: Record<string, string | number>) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }

  private formatTime(t: number) {
    return this.loc.format.format(Date.UTC(2000, 0, 1, 0, 0, t));
  }

  protected computeValidity(): { flags: ValidityStateFlags; message: string } {
    const t = this.seconds;
    const filled = Object.values(this.segs).some((v) => v !== null);
    if (t === null && filled) return { flags: { badInput: true }, message: this.tr("timeInvalid") };
    if (t === null) {
      if (!this.required) return { flags: {}, message: "" };
      return { flags: { valueMissing: true }, message: this.tr("valueRequired") };
    }
    const min = parseTime(this.min), max = parseTime(this.max);
    const under = min !== null && t < min, over = max !== null && t > max;
    // min after max: the allowed range runs over midnight, only times between max and min are out.
    if (min !== null && max !== null && min > max) {
      if (under && over) return { flags: { rangeUnderflow: true, rangeOverflow: true }, message: this.tr("timeUnderflow", { time: this.formatTime(min) }) };
    } else {
      if (under) return { flags: { rangeUnderflow: true }, message: this.tr("timeUnderflow", { time: this.formatTime(min!) }) };
      if (over) return { flags: { rangeOverflow: true }, message: this.tr("timeOverflow", { time: this.formatTime(max!) }) };
    }
    const step = this.validStep, base0 = min ?? 0;
    if (step !== null && (t - base0) % step !== 0) {
      const near = base0 + Math.round((t - base0) / step) * step;
      return { flags: { stepMismatch: true }, message: this.tr("timeStep", { time: this.formatTime(((near % 86400) + 86400) % 86400) }) };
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

  /** Lowest value, highest value and arrow step of a segment. */
  private bounds(seg: Segment): [number, number, number] {
    const step = this.validStep ?? 60;
    if (seg === "dayPeriod") return [0, 1, 1];
    if (seg === "second") return [0, 59, step < 60 ? step : 1];
    if (seg === "minute") return [0, 59, step >= 60 && step % 60 === 0 && step < 3600 ? step / 60 : 1];
    const inc = step >= 3600 && step % 3600 === 0 ? step / 3600 : 1;
    return this.segCycle === "h23" ? [0, 23, inc] : this.segCycle === "h12" ? [1, 12, inc] : [0, 11, inc];
  }

  private set(seg: Segment, v: number | null) {
    if (this.segs[seg] === v) return;
    this.segs = { ...this.segs, [seg]: v };
    emit(this, "input");
    const value = this.value;
    if (value !== this.lastValue) {
      this.lastValue = value;
      emit(this, "change");
    }
  }

  /** Steps a segment up or down on its grid (minutes by 15 with step 900); wraps around, does not carry. */
  private stepSegment(seg: Segment, dir: number, big = false) {
    const [lo, hi, unit] = this.bounds(seg);
    const inc = big && (seg === "minute" || seg === "second") ? unit * Math.max(1, Math.round(10 / unit)) : unit;
    const cur = this.segs[seg];
    if (cur === null) return this.set(seg, dir > 0 ? lo : lo + Math.floor((hi - lo) / inc) * inc);
    const span = hi - lo + 1, off = cur - lo, rest = off % inc;
    const next = dir > 0 ? off - rest + inc : rest ? off - rest : off - inc;
    this.set(seg, lo + (((next % span) + span) % span));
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
    if (seg === "dayPeriod") return;
    const [lo, hi] = this.bounds(seg);
    const both = this.buffer ? +(this.buffer + d) : NaN;
    if (this.buffer && both <= hi && both >= lo) {
      this.buffer = "";
      this.set(seg, both);
      this.move(el, 1);
      return;
    }
    this.buffer = String(d);
    if (d >= lo) this.set(seg, d);
    if (d * 10 > hi) {
      this.buffer = "";
      if (d >= lo) this.move(el, 1);
    }
  }

  private typeText(el: HTMLElement, seg: Segment, text: string) {
    for (const ch of asciiDigits(text)) {
      const digit = "0123456789".indexOf(ch);
      if (digit >= 0) this.typeDigit(el, seg, digit);
      else if (seg === "dayPeriod") {
        const c = ch.toLocaleLowerCase();
        const { am, pm } = this.loc;
        if (c === "a" || am.toLocaleLowerCase().startsWith(c)) this.set(seg, 0);
        else if (c === "p" || pm.toLocaleLowerCase().startsWith(c)) this.set(seg, 1);
        else continue;
        this.move(el, 1);
      } else if (SEPARATORS.has(ch) && this.segs[seg] !== null) {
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
    return Object.values(this.segs).some((v) => v !== null);
  }

  protected get changeable() {
    return super.changeable && !this.readonly;
  }

  protected emptyValue() {
    this.buffer = "";
    this.segs = { hour: null, minute: null, second: null, dayPeriod: null };
    this.lastValue = "";
  }

  private onLabelClick(e: Event) {
    if ((e.target as Element).closest("label")) this.focus();
  }

  /* ---------- rendering ---------- */

  static styles = [TextField.styles, css`
    :host { --_bk-text-field-font-size: var(--bk-input-time-font-size); }
    .box { cursor: text; }
    :host .box:has(.action) { padding-inline-end: var(--bk-space-1); }
    .segments {
      flex: 1; min-width: 0; display: flex; align-items: center; white-space: nowrap;
      font-size: var(--_bk-text-field-fs); font-variant-numeric: tabular-nums;
      --_bk-input-time-seg-pad: var(--bk-input-time-segment-padding, var(--bk-space-0));
    }
    /* The first text lines up with the text of the other fields; the focus box of the segment reaches into the field padding. */
    .segments > .segment:first-child { margin-inline-start: calc(-1 * var(--_bk-input-time-seg-pad)); }
    .segment {
      display: inline-flex; align-items: center; justify-content: center; position: relative; min-block-size: var(--bk-space-6);
      padding-inline: var(--_bk-input-time-seg-pad);
      border-radius: var(--bk-input-time-segment-radius, var(--bk-radius-xs));
      caret-color: transparent; outline: none; text-align: center; -webkit-tap-highlight-color: transparent;
    }
    .segment::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    /* A number segment is a target of at least --bk-target-floor (WCAG 2.5.8). The first one reaches into the field
       padding by the extra width, so its digits line up with the text of the other fields. */
    .segment[data-seg="hour"], .segment[data-seg="minute"], .segment[data-seg="second"] {
      --_bk-input-time-seg-w: max(calc(2ch + 2 * var(--_bk-input-time-seg-pad)), var(--bk-target-floor));
      min-inline-size: var(--_bk-input-time-seg-w);
    }
    .segments > .segment:is([data-seg="hour"], [data-seg="minute"], [data-seg="second"]):first-child {
      margin-inline-start: calc((2ch - var(--_bk-input-time-seg-w)) / 2);
    }
    .segment::selection { background: transparent; }
    .segment.empty { color: var(--bk-input-time-placeholder, var(--bk-field-placeholder, var(--bk-text-faint))); }
    .segment:focus {
      background: var(--bk-input-time-segment-focus-bg, var(--bk-accent-solid));
      color: var(--bk-input-time-segment-focus-fg, var(--bk-on-accent));
    }
    .literal { color: var(--bk-input-time-literal-color, var(--bk-text-muted)); white-space: pre; }
    :host([disabled]) .box { cursor: not-allowed; }
    @media (forced-colors: active) {
      .segment:focus { background: Highlight; color: HighlightText; forced-color-adjust: none; }
    }
  `];

  private renderSegment(seg: Segment, invalid: boolean) {
    const loc = this.loc;
    const v = this.segs[seg];
    const [lo, hi] = this.bounds(seg);
    const text = v === null ? "--" : seg === "dayPeriod" ? (v ? loc.pm : loc.am) : loc.num.format(v);
    const off = this.isDisabled;
    const editable = !off && !this.readonly;
    return html`<span role="spinbutton" part="segment segment-${seg}" class="segment ${v === null ? "empty" : ""}" data-seg=${seg}
      id=${ifDefined(seg === "hour" ? "control" : undefined)} tabindex=${off ? "-1" : "0"}
      contenteditable=${editable ? "true" : "false"} inputmode=${seg === "dayPeriod" ? "text" : "numeric"} spellcheck="false"
      autocapitalize="off" autocorrect="off" enterkeyhint=${this.enterKeyHint || "next"} aria-label=${this.tr(NAMES[seg])}
      aria-valuenow=${ifDefined(v === null ? undefined : v)} aria-valuemin=${lo} aria-valuemax=${hi}
      aria-valuetext=${v === null ? this.tr("timeEmpty") : text} aria-invalid=${invalid ? "true" : "false"}
      aria-required=${this.required ? "true" : "false"} aria-readonly=${ifDefined(this.readonly ? "true" : undefined)}
      aria-disabled=${ifDefined(off ? "true" : undefined)}
      .textContent=${live(text)} @keydown=${this.onSegmentKeydown} @beforeinput=${this.onBeforeInput} @focus=${this.onSegmentFocus}></span>`;
  }

  render() {
    const desc = this.descriptionIds();
    const invalid = this.showInvalid;
    const cycle = this.segCycle;
    const parts = this.loc.parts.filter((p) => p.type !== "dayPeriod" || cycle !== "h23");
    return html`<div class="field-root" @click=${this.onLabelClick}>
      ${this.renderField(html`<div class=${this.boxClass} part="box" role="group"
            aria-labelledby=${ifDefined(this.label ? "label" : undefined)} aria-label=${ifDefined(this.label ? undefined : this.forwardedName)}
            aria-describedby=${ifDefined(desc)} aria-disabled=${ifDefined(this.isDisabled ? "true" : undefined)}>
          ${this.renderStart()}
          ${this.renderPrefix()}
          <div class="segments" dir="ltr">
            ${parts.map((p) => p.type === "literal" ? html`<span class="literal" aria-hidden="true">${p.value}</span>` : this.renderSegment(p.type, invalid))}
          </div>
          ${this.renderSuffix()}
          ${this.renderClear()}
          ${this.renderEnd()}
        </div>`)}
    </div>`;
  }
}

define("bk-input-time", BkInputTime);

declare global {
  interface HTMLElementTagNameMap { "bk-input-time": BkInputTime; }
}
