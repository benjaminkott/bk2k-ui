import { css, html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { live } from "lit/directives/live.js";
import { translate } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { asciiDigits } from "../internal/date-field.js";
import { TextField } from "../internal/text-field.js";
import { formatDuration } from "../format.js";
import "./bk-icon.js";
import { submitImplicitly } from "../internal/submit.js";
import "#bk/i18n/parts/en/components/bk-input-duration.js";
import "#bk/i18n/parts/de/components/bk-input-duration.js";
import "#bk/i18n/parts/load/components/bk-input-duration.js";
const DURATION_RE = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:[.,]\d+)?)S)?)?$/i;
function parseIsoDuration(s) {
  const m = s ? DURATION_RE.exec(s.trim()) : null;
  if (!m || s.trim().toUpperCase() === "P" || /T$/i.test(s.trim()))
    return null;
  const [, d, h, mi, se] = m;
  return +(d ?? 0) * 1440 + +(h ?? 0) * 60 + +(mi ?? 0) + Math.floor(+(se?.replace(",", ".") ?? 0) / 60);
}
function formatIsoDuration(minutes) {
  const total = Math.max(0, Math.floor(minutes));
  const h = Math.floor(total / 60), m = total % 60;
  return h && m ? `PT${h}H${m}M` : h ? `PT${h}H` : `PT${m}M`;
}
const NAMES = { hour: "timeHours", minute: "timeMinutes" };
const SEPARATORS = /* @__PURE__ */ new Set([":", ".", ",", " ", "/", "-", "h"]);
const MAX_HOURS = 99;
class BkInputDuration extends TextField {
  static properties = {
    ...TextField.properties,
    value: { noAccessor: true },
    min: {},
    max: {},
    step: {},
    readonly: { type: Boolean, reflect: true },
    enterKeyHint: { attribute: "enterkeyhint" },
    locale: {},
    segs: { state: true }
  };
  /** Initial value, restored on form reset. Defaults to the `value` attribute. */
  defaultValue = "";
  buffer = "";
  lastValue = "";
  constructor() {
    super();
    this.readonly = false;
    this.enterKeyHint = "";
    this.segs = { hour: null, minute: null };
  }
  /* ---------- value ---------- */
  /** Whole minutes from the segments, or null while both are empty. An empty segment counts as 0. */
  get minutes() {
    const { hour, minute } = this.segs;
    if (hour === null && minute === null)
      return null;
    return (hour ?? 0) * 60 + (minute ?? 0);
  }
  fromMinutes(total) {
    return total === null ? { hour: null, minute: null } : { hour: Math.floor(total / 60), minute: total % 60 };
  }
  /** The duration as ISO 8601 (`PT1H30M`), "" while both segments are empty. */
  get value() {
    const t = this.minutes;
    return t === null ? "" : formatIsoDuration(t);
  }
  set value(v) {
    const old = this.value;
    this.segs = this.fromMinutes(parseIsoDuration(v));
    this.lastValue = this.value;
    this.requestUpdate("value", old);
  }
  /** The duration in milliseconds, NaN when empty. */
  get valueAsNumber() {
    const t = this.minutes;
    return t === null ? Number.NaN : t * 6e4;
  }
  set valueAsNumber(ms) {
    this.value = Number.isFinite(ms) && ms >= 0 ? formatIsoDuration(ms / 6e4) : "";
  }
  connectedCallback() {
    super.connectedCallback();
    if (!this.defaultValue)
      this.defaultValue = this.getAttribute("value") ?? "";
  }
  /* ---------- form ---------- */
  get control() {
    return this.renderRoot?.querySelector(".segment") ?? null;
  }
  formValue() {
    return this.value || null;
  }
  resetValue() {
    this.value = this.defaultValue;
  }
  restoreValue(state) {
    this.value = state;
  }
  get localeName() {
    return this.locale || this.i18n.locale;
  }
  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  tr(key, params) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }
  /** A number with its unit in the locale: "1 hr" (short) or "1 hour" (long). */
  unitText(n, unit, display) {
    return numberFormat(this.localeName, unit, display).format(n);
  }
  /** A duration for messages: "1 hr, 30 min" (Intl.DurationFormat in the locale). */
  formatMinutes(total) {
    return formatDuration(total * 6e4, { locale: this.localeName });
  }
  get stepMinutes() {
    const s = parseIsoDuration(this.step);
    return s && s > 0 ? s : 1;
  }
  computeValidity() {
    const t = this.minutes;
    if (t === null) {
      if (!this.required)
        return { flags: {}, message: "" };
      return { flags: { valueMissing: true }, message: this.tr("valueRequired") };
    }
    const min = parseIsoDuration(this.min), max = parseIsoDuration(this.max);
    if (min !== null && t < min)
      return { flags: { rangeUnderflow: true }, message: this.tr("durationUnderflow", { duration: this.formatMinutes(min) }) };
    if (max !== null && t > max)
      return { flags: { rangeOverflow: true }, message: this.tr("durationOverflow", { duration: this.formatMinutes(max) }) };
    const step = this.stepMinutes, base0 = min ?? 0;
    if ((t - base0) % step !== 0) {
      const near = base0 + Math.round((t - base0) / step) * step;
      return { flags: { stepMismatch: true }, message: this.tr("durationStep", { duration: this.formatMinutes(near) }) };
    }
    return { flags: {}, message: "" };
  }
  /* ---------- public ---------- */
  /** Focuses the first empty segment, else the first one. */
  focus(options) {
    const segs = this.segments;
    (segs.find((s) => this.segs[s.dataset.seg] === null) ?? segs[0])?.focus(options);
  }
  blur() {
    this.shadowRoot?.activeElement?.blur();
  }
  /* ---------- editing ---------- */
  get segments() {
    return [...this.renderRoot?.querySelectorAll(".segment") ?? []];
  }
  /** The highest number of hours: from `max`, else 99. */
  get maxHours() {
    const max = parseIsoDuration(this.max);
    return max === null ? MAX_HOURS : Math.floor(max / 60);
  }
  /** Lowest and highest value of a segment. */
  bounds(seg) {
    return seg === "hour" ? [0, this.maxHours] : [0, 59];
  }
  /** Sets a segment. The first value in an empty field fills the other segment with 0. */
  set(seg, v) {
    if (this.segs[seg] === v)
      return;
    const segs = { ...this.segs, [seg]: v };
    if (v !== null && this.minutes === null)
      for (const k of Object.keys(segs))
        segs[k] ??= 0;
    this.segs = segs;
    this.changed();
  }
  /** Sets both segments from a number of minutes. */
  setMinutes(total) {
    const next = this.fromMinutes(total);
    if (next.hour === this.segs.hour && next.minute === this.segs.minute)
      return;
    this.segs = next;
    this.changed();
  }
  changed() {
    emit(this, "input");
    const value = this.value;
    if (value !== this.lastValue) {
      this.lastValue = value;
      emit(this, "change");
    }
  }
  /** Steps a segment. Minutes carry into the hours. The duration stops at 0 and at `max`. */
  stepSegment(seg, dir, big = false) {
    const max = parseIsoDuration(this.max) ?? MAX_HOURS * 60 + 59;
    const unit = seg === "hour" ? 60 : this.stepMinutes < 60 ? this.stepMinutes : 1;
    const inc = unit * (big ? 10 : 1);
    const cur = this.minutes;
    if (cur === null)
      return this.setMinutes(dir > 0 ? Math.min(unit, max) : 0);
    const rest = seg === "minute" ? cur % unit : 0;
    const next = dir > 0 ? cur - rest + inc : rest ? cur - rest : cur - inc;
    this.setMinutes(Math.min(max, Math.max(0, next)));
  }
  move(from, dir) {
    const segs = this.segments;
    const next = segs[segs.indexOf(from) + dir];
    next?.focus();
    return !!next;
  }
  onSegmentFocus() {
    this.buffer = "";
  }
  typeDigit(el, seg, d) {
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
  typeText(el, seg, text) {
    for (const ch of asciiDigits(text)) {
      const digit = "0123456789".indexOf(ch);
      if (digit >= 0)
        this.typeDigit(el, seg, digit);
      else if (SEPARATORS.has(ch.toLowerCase()) && this.segs[seg] !== null) {
        this.buffer = "";
        this.move(el, 1);
      }
    }
  }
  onSegmentKeydown(e) {
    const el = e.currentTarget;
    const seg = el.dataset.seg;
    if (e.key === "Tab" || e.metaKey || e.ctrlKey || e.altKey)
      return;
    if (e.key === "Enter") {
      e.preventDefault();
      const form = this.internals.form;
      if (form)
        setTimeout(() => submitImplicitly(form));
      return;
    }
    const editable = !this.readonly && !this.isDisabled;
    const [lo, hi] = this.bounds(seg);
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowRight":
        this.move(el, e.key === "ArrowRight" ? 1 : -1);
        break;
      case "ArrowUp":
      case "ArrowDown":
        if (editable)
          this.stepSegment(seg, e.key === "ArrowUp" ? 1 : -1);
        this.buffer = "";
        break;
      case "PageUp":
      case "PageDown":
        if (editable)
          this.stepSegment(seg, e.key === "PageUp" ? 1 : -1, true);
        this.buffer = "";
        break;
      case "Home":
      case "End":
        if (editable)
          this.set(seg, e.key === "Home" ? lo : hi);
        this.buffer = "";
        break;
      case "Backspace":
      case "Delete":
        this.buffer = "";
        if (!editable)
          break;
        if (this.segs[seg] === null && e.key === "Backspace")
          this.move(el, -1);
        else
          this.set(seg, null);
        break;
      default:
        if (e.key.length !== 1)
          return;
        if (editable)
          this.typeText(el, seg, e.key);
    }
    e.preventDefault();
  }
  /** Touch keyboards send text through beforeinput (keydown reports "Unidentified"). Handle the text here and leave the DOM unchanged. */
  onBeforeInput(e) {
    e.preventDefault();
    if (this.readonly || this.isDisabled)
      return;
    const el = e.currentTarget;
    const seg = el.dataset.seg;
    if (e.inputType.startsWith("delete")) {
      this.buffer = "";
      this.set(seg, null);
    } else if (e.data)
      this.typeText(el, seg, e.data);
  }
  /* ---------- clear ---------- */
  get filled() {
    return this.minutes !== null;
  }
  get changeable() {
    return super.changeable && !this.readonly;
  }
  emptyValue() {
    this.buffer = "";
    this.segs = { hour: null, minute: null };
    this.lastValue = "";
  }
  onLabelClick(e) {
    if (e.target.closest("label"))
      this.focus();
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
  unitLabel(seg, n) {
    const parts = numberFormat(this.localeName, seg, "short").formatToParts(n);
    return parts.find((p) => p.type === "unit")?.value ?? "";
  }
  renderSegment(seg, invalid) {
    const v = this.segs[seg];
    const [lo, hi] = this.bounds(seg);
    const shown = v ?? (this.minutes !== null ? 0 : null);
    const digits = seg === "minute" ? 2 : 1;
    const text = v === null ? "-".repeat(digits) : digitFormat(this.localeName, digits).format(v);
    const off = this.isDisabled;
    const editable = !off && !this.readonly;
    return html`<span role="spinbutton" part="segment segment-${seg}" class="segment ${v === null ? "empty" : ""}" data-seg=${seg}
      id=${ifDefined(seg === "hour" ? "control" : void 0)} tabindex=${off ? "-1" : "0"}
      contenteditable=${editable ? "true" : "false"} inputmode="numeric" spellcheck="false"
      autocapitalize="off" autocorrect="off" enterkeyhint=${this.enterKeyHint || "next"} aria-label=${this.tr(NAMES[seg])}
      aria-valuenow=${ifDefined(shown === null ? void 0 : shown)} aria-valuemin=${lo} aria-valuemax=${hi}
      aria-valuetext=${shown === null ? this.tr("timeEmpty") : this.unitText(shown, seg, "long")} aria-invalid=${invalid ? "true" : "false"}
      aria-required=${this.required ? "true" : "false"} aria-readonly=${ifDefined(this.readonly ? "true" : void 0)}
      aria-disabled=${ifDefined(off ? "true" : void 0)}
      .textContent=${live(text)} @keydown=${this.onSegmentKeydown} @beforeinput=${this.onBeforeInput} @focus=${this.onSegmentFocus}></span>
      <span class="unit" part="unit" aria-hidden="true">${this.unitLabel(seg, v ?? 2)}</span>`;
  }
  render() {
    const desc = this.descriptionIds();
    const invalid = this.showInvalid;
    return html`<div class="field-root" @click=${this.onLabelClick}>
      ${this.renderField(html`<div class=${this.boxClass} part="box" role="group"
            aria-labelledby=${ifDefined(this.label ? "label" : void 0)} aria-label=${ifDefined(this.label ? void 0 : this.forwardedName)}
            aria-describedby=${ifDefined(desc)} aria-disabled=${ifDefined(this.isDisabled ? "true" : void 0)}>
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
const formats = /* @__PURE__ */ new Map();
function numberFormat(locale, unit, display) {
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
const digitFormats = /* @__PURE__ */ new Map();
function digitFormat(locale, digits) {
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
export {
  BkInputDuration,
  formatIsoDuration,
  parseIsoDuration
};
//# sourceMappingURL=bk-input-duration.js.map
