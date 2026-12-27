import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { resolveInZone, dayInZone } from "../internal/time-zone.js";
import { DateField, isRelative, parseDateRange, parseMoment, parseMomentRange, parseRelative, resolveRelative } from "../internal/date-field.js";
import { StateController } from "../internal/state.js";
import { utc, validIso } from "./bk-calendar.js";
import "./bk-button.js";
import "./bk-input-time.js";
import "#bk/i18n/parts/en/components/bk-input-date-range.js";
import "#bk/i18n/parts/de/components/bk-input-date-range.js";
import "#bk/i18n/parts/load/components/bk-input-date-range.js";
const RECENT_MAX = 5;
const timeFormats = /* @__PURE__ */ new Map();
function formatTime(locale, hm) {
  let f = timeFormats.get(locale);
  if (!f)
    timeFormats.set(locale, f = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "UTC" }));
  const [h, m] = hm.split(":").map(Number);
  return f.format(Date.UTC(2e3, 0, 1, h, m));
}
class BkInputDateRange extends DateField {
  static properties = {
    ...DateField.properties,
    startValue: { attribute: "start-value", noAccessor: true },
    endValue: { attribute: "end-value", noAccessor: true },
    months: { type: Number },
    isDateDisabled: { attribute: false },
    relative: { type: Boolean, reflect: true },
    timeZone: { attribute: "time-zone" },
    time: { type: Boolean, reflect: true },
    recentKey: { attribute: "recent-key" }
  };
  /** Initial start, restored on form reset. The default is the `start-value` attribute. */
  defaultStartValue = "";
  /** Initial end, restored on form reset. The default is the `end-value` attribute. */
  defaultEndValue = "";
  _start = "";
  _end = "";
  /** Times of the time fields, `HH:MM`. */
  startTime = "00:00";
  endTime = "23:59";
  recent = new StateController(this, () => this.recentKey && `date-range:${this.recentKey}`);
  constructor() {
    super();
    this.months = 2;
    this.relative = false;
    this.time = false;
  }
  /**
   * The first moment, or "" (also while the text is not a valid range): an ISO day `yyyy-mm-dd`, with `time` a day
   * and a time `yyyy-mm-ddThh:mm`, with `relative` also an expression such as `now-15m`.
   */
  get startValue() {
    return this._start;
  }
  set startValue(v) {
    this.setRange(parseMoment(v), this._end);
  }
  /** The last moment, in the same forms as `startValue`, or "". */
  get endValue() {
    return this._end;
  }
  set endValue(v) {
    this.setRange(this._start, parseMoment(v));
  }
  setRange(start, end, text = true) {
    const old = [this._start, this._end];
    this._start = start;
    this._end = end;
    if (text)
      this.text = this.displayText();
    this.requestUpdate("startValue", old[0]);
    this.requestUpdate("endValue", old[1]);
  }
  connectedCallback() {
    if (!this.defaultStartValue)
      this.defaultStartValue = parseMoment(this.getAttribute("start-value"));
    if (!this.defaultEndValue)
      this.defaultEndValue = parseMoment(this.getAttribute("end-value"));
    super.connectedCallback();
  }
  static styles = [DateField.styles, css`
    :host {
      --_bk-text-field-font-size: var(--bk-input-date-font-size);
      --_bk-date-field-trigger-color: var(--bk-input-date-trigger-color);
    }
    [popover] {
      --_bk-popup-bg: var(--bk-input-date-popup-bg);
      --_bk-popup-border: var(--bk-input-date-popup-border);
      --_bk-popup-radius: var(--bk-input-date-popup-radius);
      --_bk-popup-shadow: var(--bk-input-date-popup-shadow);
      --_bk-date-field-padding: var(--bk-input-date-popup-padding);
      --_bk-popup-offset: var(--bk-input-date-popup-offset);
    }
    .recent { display: flex; flex-direction: column; align-items: stretch; gap: var(--bk-input-date-range-recent-gap, var(--bk-space-1)); }
    .recent-title { padding-inline: var(--bk-space-2); color: var(--bk-input-date-range-recent-color, var(--bk-text-muted)); font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); }
    .times { display: flex; flex-wrap: wrap; align-items: end; gap: var(--bk-input-date-range-times-gap, var(--bk-space-3)); margin-block-start: var(--bk-input-date-range-times-gap, var(--bk-space-3)); }
    .times bk-input-time { flex: 1; min-inline-size: 0; }
  `];
  get chooseText() {
    return this.tr("chooseDateRange");
  }
  get placeholderText() {
    return this.relative ? "now-15m \u2013 now" : `${this.pattern} \u2013 ${this.pattern}`;
  }
  /** One moment for the box: a relative expression as typed, a day in the locale's format, with a time after it. */
  formatMoment(v) {
    if (isRelative(v))
      return v;
    const [day, time] = v.split("T");
    const text = this.format(day);
    return time ? `${text} ${formatTime(this.loc.locale, time)}` : text;
  }
  displayText() {
    const s = this._start, e = this._end;
    if (!s || !e)
      return "";
    if (isRelative(s) || isRelative(e) || s.includes("T") || e.includes("T"))
      return `${this.formatMoment(s)} \u2013 ${this.formatMoment(e)}`;
    const [a, b] = s <= e ? [s, e] : [e, s];
    return this.loc.numeric.formatRange(utc(a), utc(b));
  }
  parseText(text) {
    const r = this.relative || this.time ? parseMomentRange(text, this.loc.locale, { relative: this.relative, time: this.time }) : parseDateRange(text, this.loc.locale);
    this.setRange(r?.[0] ?? "", r?.[1] ?? "", false);
  }
  /** The moments of the range as dates, read against `now` (default: the clock). Null while the range is incomplete. */
  resolve(now = /* @__PURE__ */ new Date()) {
    const start = this._start && resolveInZone(this._start, now, false, this.timeZone), end = this._end && resolveInZone(this._end, now, true, this.timeZone);
    return start && end ? { start, end } : null;
  }
  /** The day of a moment, ISO, for the calendar ("" while there is none). */
  dayOf(v) {
    if (!v)
      return "";
    const d = resolveInZone(v, /* @__PURE__ */ new Date(), false, this.timeZone);
    return d ? dayInZone(d, this.timeZone) : "";
  }
  formValue() {
    if (!this.name || !this._start)
      return null;
    const data = new FormData();
    data.append(this.name, this._start);
    data.append(this.name, this._end);
    return data;
  }
  formState() {
    return JSON.stringify([this._start, this._end]);
  }
  resetValue() {
    this.setRange(this.defaultStartValue, this.defaultEndValue);
  }
  restoreValue(state) {
    let pair;
    try {
      pair = JSON.parse(state);
    } catch {
      pair = state.split("/");
    }
    const [s, e] = Array.isArray(pair) ? pair : [];
    this.setRange(parseMoment(s), parseMoment(e));
  }
  computeValidity() {
    const s = this._start, e = this._end;
    if (this.text.trim() && !(s && e))
      return { flags: { badInput: true }, message: this.tr(this.relative ? "dateRangeRelativeInvalid" : "dateRangeInvalid") };
    if (s && e && (isRelative(s) || isRelative(e) || s.includes("T") || e.includes("T"))) {
      const r = this.resolve();
      if (r && r.start > r.end)
        return { flags: { badInput: true }, message: this.tr("dateRangeOrder") };
    }
    if (this.required && !(s && e)) {
      return { flags: { valueMissing: true }, message: this.tr("valueRequired") };
    }
    const min = validIso(this.min), max = validIso(this.max);
    if (s && min && !isRelative(s) && s.slice(0, 10) < min)
      return { flags: { rangeUnderflow: true }, message: this.tr("dateUnderflow", { date: this.longDate(min) }) };
    if (e && max && !isRelative(e) && e.slice(0, 10) > max)
      return { flags: { rangeOverflow: true }, message: this.tr("dateOverflow", { date: this.longDate(max) }) };
    return { flags: {}, message: "" };
  }
  prepareCalendar(cal) {
    cal.startValue = this.dayOf(this._start);
    cal.endValue = this.dayOf(this._end);
    this.startTime = this._start.split("T")[1] ?? "00:00";
    this.endTime = this._end.split("T")[1] ?? "23:59";
  }
  /** Joins a day and the time of a time field. */
  stamp(day, time) {
    return this.time ? `${day}T${time}` : day;
  }
  /** The calendar completes a range (a second pick or a preset): the picker takes it over and closes (with `time`: it stays open for the times). */
  onCalendarChange(e) {
    e.stopPropagation();
    const cal = e.target;
    const [start, end] = [this.stamp(cal.startValue, this.startTime), this.stamp(cal.endValue, this.endTime)];
    const changed = start !== this._start || end !== this._end || this.text !== this.displayText();
    this.setRange(start, end);
    this.committed(changed);
    if (!this.time)
      this.close();
  }
  /** A time field changed: the range keeps its days and uses the new time. */
  onTimeChange(e) {
    e.stopPropagation();
    const field = e.target;
    const isStart = field.dataset.part === "start";
    if (isStart)
      this.startTime = field.value || "00:00";
    else
      this.endTime = field.value || "23:59";
    if (!this._start || !this._end)
      return;
    const day = (v) => this.dayOf(v);
    const [start, end] = [this.stamp(day(this._start), this.startTime), this.stamp(day(this._end), this.endTime)];
    if (start === this._start && end === this._end)
      return;
    this.setRange(start, end);
    this.committed(true);
  }
  /** A preset with a relative range, or a recent entry. */
  onPopupClick(e) {
    const target = e.composedPath().find((n) => n instanceof HTMLElement && n.matches("[data-start], [data-recent]"));
    if (!target || target.matches(":disabled, [disabled]"))
      return;
    let range;
    if (target.dataset.recent !== void 0)
      range = this.recent.value?.[+target.dataset.recent];
    else if (isRelative(target.dataset.start ?? "") || isRelative(target.dataset.end ?? ""))
      range = [target.dataset.start, target.dataset.end ?? target.dataset.start];
    if (!range)
      return;
    const [start, end] = [parseMoment(range[0]), parseMoment(range[1])];
    if (!start || !end)
      return;
    const changed = start !== this._start || end !== this._end;
    this.setRange(start, end);
    this.committed(changed);
    this.close();
  }
  /** The user committed a complete range: remember it. */
  onCommit() {
    const s = this._start, e = this._end;
    if (!this.recentKey || !s || !e)
      return;
    this.recent.update((old) => [[s, e], ...(old ?? []).filter(([a, b]) => a !== s || b !== e)].slice(0, RECENT_MAX));
  }
  get tabStops() {
    const times = [...this.renderRoot?.querySelectorAll(".times bk-input-time, .times bk-button") ?? []];
    return [...super.tabStops, ...times];
  }
  renderRecent() {
    const list = this.recent.value ?? [];
    if (!this.recentKey || !list.length)
      return nothing;
    return html`<div class="recent" slot="presets" part="recent" role="group" aria-label=${this.tr("recentRanges")}>
      <span class="recent-title" aria-hidden="true">${this.tr("recentRanges")}</span>
      ${list.map(([a, b], i) => html`<bk-button variant="ghost" size="sm" data-recent=${i}>${this.formatMoment(a)} – ${this.formatMoment(b)}</bk-button>`)}
    </div>`;
  }
  renderCalendar() {
    return html`<bk-calendar range exportparts="heading, nav, day" .months=${this.months} .startValue=${this.dayOf(this._start)}
      .endValue=${this.dayOf(this._end)} .min=${this.min} .max=${this.max} .isDateDisabled=${this.isDateDisabled} .locale=${this.locale}
      .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${(e) => e.stopPropagation()}
      @change=${this.onCalendarChange}><slot name="presets" slot="presets"></slot>${this.renderRecent()}</bk-calendar>
      ${this.time ? html`<div class="times" part="times">
        <bk-input-time size="sm" label=${this.tr("startTime")} data-part="start" .value=${this._start.split("T")[1] ?? this.startTime} .locale=${this.locale} @change=${this.onTimeChange}></bk-input-time>
        <bk-input-time size="sm" label=${this.tr("endTime")} data-part="end" .value=${this._end.split("T")[1] ?? this.endTime} .locale=${this.locale} @change=${this.onTimeChange}></bk-input-time>
        <bk-button size="sm" variant="solid" tone="accent" @click=${() => this.close()}>${this.tr("listSearchApply")}</bk-button>
      </div>` : nothing}`;
  }
}
define("bk-input-date-range", BkInputDateRange);
export {
  BkInputDateRange,
  parseDateRange,
  parseRelative,
  resolveRelative
};
//# sourceMappingURL=bk-input-date-range.js.map
