import { css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { resolveInZone, dayInZone } from "../internal/time-zone.js";
import { DateField, isRelative, parseDateRange, parseMoment, parseMomentRange, parseRelative, resolveRelative } from "../internal/date-field.js";
import { StateController } from "../internal/state.js";
import { utc, validIso, type BkCalendar } from "./bk-calendar.js";
import type { BkInputTime } from "./bk-input-time.js";
import "./bk-button.js";
import "./bk-input-time.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-input-date-range.js";
import "#bk/i18n/parts/de/components/bk-input-date-range.js";
import "#bk/i18n/parts/load/components/bk-input-date-range.js";
// end of texts

export { parseDateRange, parseRelative, resolveRelative };

/** The stored range of one recent entry: the start and the end, as the field stores them. */
type RecentRange = [string, string];
/** How many recent ranges the field stores. */
const RECENT_MAX = 5;

const timeFormats = new Map<string, Intl.DateTimeFormat>();
/** Formats `HH:MM` for the box in the locale (24 h or 12 h by locale). */
function formatTime(locale: string, hm: string) {
  let f = timeFormats.get(locale);
  if (!f) timeFormats.set(locale, (f = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", timeZone: "UTC" })));
  const [h, m] = hm.split(":").map(Number);
  return f.format(Date.UTC(2000, 0, 1, h, m));
}

/** Borrowed native date input for the browser's own `valueMissing` message. */

/**
 * Field for a date range (a start and an end date) with a two-month range calendar in its popup.
 *
 * The sibling of `<bk-input-date>`, like `<bk-input-slider-range>` is the sibling of `<bk-input-slider>`: the
 * same field, popup and keyboard, but two values. The box shows the range formatted with
 * `Intl.DateTimeFormat.formatRange` in the locale (`01.–07.11.2026`, `11/1/2026 – 11/7/2026`) and
 * stays typeable: two dates with a dash between them, the shortened form above, or one date for a
 * one-day range. The calendar button (or Alt+↓) opens a non-modal dialog with a
 * `<bk-calendar range>` (APG "Date Picker Dialog"): the first pick sets the start, the second the
 * end, with a preview of the range on hover and on keyboard focus; then the popup closes. Escape
 * closes it and keeps the old range.
 *
 * - **Presets**: put buttons with `data-start`/`data-end` (ISO) in the `presets` slot. They show
 *   beside the months, are in the Tab order of the popup, and select their range.
 * - **Relative ranges** (`relative`): the box and the presets also accept relative moments, as in a log
 *   viewer: `now`, `now-15m`, `now+1h`, `now-7d/d` (units `s m h d w M y`; `/d` rounds to the start of that
 *   day, and to its end when it is the end of the range). The field keeps the text: `startValue` and
 *   `endValue` are `now-15m` and `now`, and the form submits them. The server (or `resolve()`) reads them
 *   against the clock when it needs the dates. A preset button with `data-start="now-15m" data-end="now"`
 *   sets such a range. The calendar shows the days the range covers now; a pick in it sets absolute days.
 *   An expression that does not parse, or a start after the end, shows an error (i18n).
 * - **Time** (`time`): values are days with a time, `yyyy-mm-ddThh:mm` (a day alone means the whole day).
 *   The popup has a start time and an end time (`<bk-input-time>`) and an Apply button. A pick in the
 *   calendar then keeps the popup open, so the user can set the times. The box shows `01.11.2026 08:00 – 07.11.2026 18:00`.
 * - **Recent** (`recent-key`): the field stores the last five ranges that the user committed in the app state
 *   (entry `date-range:<recent-key>`, see `<bk-app-state>`) and lists them under the presets. A click sets the range.
 * - **Calendar**: `first-day` and `week-numbers` pass through to the calendar, as on `bk-input-date`.
 * - **Form**: submits two entries under `name` (`name=start&name=end`, ISO `yyyy-mm-dd`), like
 *   `<bk-input-slider-range>`. `required` needs both dates. Validity: `valueMissing`, `badInput` (text
 *   that is not a range), `rangeUnderflow` (start before `min`), `rangeOverflow` (end after `max`).
 *   Resets to the `start-value`/`end-value` attributes; follows a disabled `<fieldset>`.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseDateRange`,
 * `dateRangeInvalid`, `dateRangeRelativeInvalid`, `dateRangeOrder`, `recentRanges`, `startTime`, `endTime`, `listSearchApply`, `dateUnderflow`, `dateOverflow`, the date format letters and the keys of
 * `<bk-calendar>`. The `--bk-input-date-*` tokens style this element too.
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix` and `suffix` (short fixed
 * text; the screen reader reads it as part of the description), `clearable` (a clear button while the field has text;
 * not in the tab order, it empties the value and fires `input` and `change`), the `icon`
 * shorthand and the `start` and `end` slots.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @slot presets - Preset buttons beside the calendar (`data-start`, `data-end`).
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native text `<input>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart trigger - The calendar button.
 * @csspart calendar - The popup dialog (the overlay surface).
 * @csspart recent - The list of recent ranges (`recent-key`).
 * @csspart times - The row with the time fields and the Apply button (`time`).
 * @csspart heading - The month headings (exported from `<bk-calendar>`).
 * @csspart nav - The previous/next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-date-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-date-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-input-date-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-date-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-date-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-date-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-date-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-date-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-input-date-range-recent-gap - Space between the recent entries (default --bk-space-1).
 * @cssprop --bk-input-date-range-recent-color - Colour of the "Recent" heading (default --bk-text-muted).
 * @cssprop --bk-input-date-range-times-gap - Space between the time fields and above them (default --bk-space-3).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, when a range is picked and when the field is cleared.
 * @fires {Event} change - When an edit is committed (blur, Enter), a range is picked or the field is cleared.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-date-range
 * @keyboard Alt + ↓ - In the text: open the calendar.
 * @keyboard Enter - In the text: commit the typed range.
 * @keyboard ←, → - In the calendar: the previous or next day.
 * @keyboard ↑, ↓ - In the calendar: the same day a week before or after.
 * @keyboard Home, End - In the calendar: the start or end of the week.
 * @keyboard PageUp, PageDown - In the calendar: the previous or next month (with Shift: year).
 * @keyboard Enter, Space - In the calendar: pick the start, then the end.
 * @keyboard Escape - Close the calendar, keep the old range and return to the text.
 * @a11y WAI-ARIA APG date picker dialog: the calendar button opens a dialog with a `grid` of days. The text stays typeable. The presets and the recent ranges are buttons in the tab order of the dialog.
 */
export class BkInputDateRange extends DateField {
  static properties = {
    ...DateField.properties,
    startValue: { attribute: "start-value", noAccessor: true },
    endValue: { attribute: "end-value", noAccessor: true },
    months: { type: Number },
    isDateDisabled: { attribute: false },
    relative: { type: Boolean, reflect: true },
    timeZone: { attribute: "time-zone" },
    time: { type: Boolean, reflect: true },
    recentKey: { attribute: "recent-key" },
  };

  /** Also accepts relative moments (`now-15m`, `now/d`); the field keeps the text. */
  declare relative: boolean;
  /** IANA time zone (`Europe/Berlin`) in which relative moments and `resolve()` read "now": `now/d` is midnight there. Default: the browser's zone. */
  declare timeZone: string | undefined;
  /** Values have a time (`yyyy-mm-ddThh:mm`); the popup has time fields. */
  declare time: boolean;
  /** Stores the last committed ranges in the app state (entry `date-range:<recent-key>`) and lists them in the popup. */
  declare recentKey: string | undefined;

  /** Number of months in the calendar (default 2; they wrap below each other where there is no room). */
  declare months: number;
  /** Returns true for days that cannot be picked in the calendar (the argument is an ISO `yyyy-mm-dd` date). */
  declare isDateDisabled: ((iso: string) => boolean) | undefined;

  /** Initial start, restored on form reset. The default is the `start-value` attribute. */
  defaultStartValue = "";
  /** Initial end, restored on form reset. The default is the `end-value` attribute. */
  defaultEndValue = "";

  private _start = "";
  private _end = "";

  /** Times of the time fields, `HH:MM`. */
  private startTime = "00:00";
  private endTime = "23:59";
  private recent = new StateController<RecentRange[]>(this, () => this.recentKey && `date-range:${this.recentKey}`);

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

  set startValue(v: string) {
    this.setRange(parseMoment(v), this._end);
  }

  /** The last moment, in the same forms as `startValue`, or "". */
  get endValue() {
    return this._end;
  }

  set endValue(v: string) {
    this.setRange(this._start, parseMoment(v));
  }

  private setRange(start: string, end: string, text = true) {
    const old = [this._start, this._end];
    this._start = start;
    this._end = end;
    if (text) this.text = this.displayText();
    this.requestUpdate("startValue", old[0]);
    this.requestUpdate("endValue", old[1]);
  }

  connectedCallback() {
    if (!this.defaultStartValue) this.defaultStartValue = parseMoment(this.getAttribute("start-value"));
    if (!this.defaultEndValue) this.defaultEndValue = parseMoment(this.getAttribute("end-value"));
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

  protected get chooseText() {
    return this.tr("chooseDateRange");
  }

  protected get placeholderText() {
    return this.relative ? "now-15m – now" : `${this.pattern} – ${this.pattern}`;
  }

  /** One moment for the box: a relative expression as typed, a day in the locale's format, with a time after it. */
  private formatMoment(v: string) {
    if (isRelative(v)) return v;
    const [day, time] = v.split("T");
    const text = this.format(day);
    return time ? `${text} ${formatTime(this.loc.locale, time)}` : text;
  }

  protected displayText() {
    const s = this._start, e = this._end;
    if (!s || !e) return "";
    if (isRelative(s) || isRelative(e) || s.includes("T") || e.includes("T")) return `${this.formatMoment(s)} – ${this.formatMoment(e)}`;
    const [a, b] = s <= e ? [s, e] : [e, s];
    return this.loc.numeric.formatRange(utc(a), utc(b));
  }

  protected parseText(text: string) {
    const r = this.relative || this.time ? parseMomentRange(text, this.loc.locale, { relative: this.relative, time: this.time }) : parseDateRange(text, this.loc.locale);
    this.setRange(r?.[0] ?? "", r?.[1] ?? "", false);
  }

  /** The moments of the range as dates, read against `now` (default: the clock). Null while the range is incomplete. */
  resolve(now: Date = new Date()): { start: Date; end: Date } | null {
    const start = this._start && resolveInZone(this._start, now, false, this.timeZone), end = this._end && resolveInZone(this._end, now, true, this.timeZone);
    return start && end ? { start, end } : null;
  }

  /** The day of a moment, ISO, for the calendar ("" while there is none). */
  private dayOf(v: string) {
    if (!v) return "";
    const d = resolveInZone(v, new Date(), false, this.timeZone);
    return d ? dayInZone(d, this.timeZone) : "";
  }

  protected formValue() {
    if (!this.name || !this._start) return null;
    const data = new FormData();
    data.append(this.name, this._start);
    data.append(this.name, this._end);
    return data;
  }

  protected formState() {
    return JSON.stringify([this._start, this._end]);
  }

  protected resetValue() {
    this.setRange(this.defaultStartValue, this.defaultEndValue);
  }

  protected restoreValue(state: string) {
    let pair: unknown;
    try {
      pair = JSON.parse(state);
    } catch {
      pair = state.split("/");
    }
    const [s, e] = Array.isArray(pair) ? pair : [];
    this.setRange(parseMoment(s), parseMoment(e));
  }

  protected computeValidity(): { flags: ValidityStateFlags; message: string } {
    const s = this._start, e = this._end;
    if (this.text.trim() && !(s && e)) return { flags: { badInput: true }, message: this.tr(this.relative ? "dateRangeRelativeInvalid" : "dateRangeInvalid") };
    if (s && e && (isRelative(s) || isRelative(e) || s.includes("T") || e.includes("T"))) {
      const r = this.resolve();
      if (r && r.start > r.end) return { flags: { badInput: true }, message: this.tr("dateRangeOrder") };
    }
    if (this.required && !(s && e)) {
      return { flags: { valueMissing: true }, message: this.tr("valueRequired") };
    }
    const min = validIso(this.min), max = validIso(this.max);
    if (s && min && !isRelative(s) && s.slice(0, 10) < min) return { flags: { rangeUnderflow: true }, message: this.tr("dateUnderflow", { date: this.longDate(min) }) };
    if (e && max && !isRelative(e) && e.slice(0, 10) > max) return { flags: { rangeOverflow: true }, message: this.tr("dateOverflow", { date: this.longDate(max) }) };
    return { flags: {}, message: "" };
  }

  protected prepareCalendar(cal: BkCalendar) {
    cal.startValue = this.dayOf(this._start);
    cal.endValue = this.dayOf(this._end);
    this.startTime = this._start.split("T")[1] ?? "00:00";
    this.endTime = this._end.split("T")[1] ?? "23:59";
  }

  /** Joins a day and the time of a time field. */
  private stamp(day: string, time: string) {
    return this.time ? `${day}T${time}` : day;
  }

  /** The calendar completes a range (a second pick or a preset): the picker takes it over and closes (with `time`: it stays open for the times). */
  private onCalendarChange(e: Event) {
    e.stopPropagation();
    const cal = e.target as BkCalendar;
    const [start, end] = [this.stamp(cal.startValue, this.startTime), this.stamp(cal.endValue, this.endTime)];
    const changed = start !== this._start || end !== this._end || this.text !== this.displayText();
    this.setRange(start, end);
    this.committed(changed);
    if (!this.time) this.close();
  }

  /** A time field changed: the range keeps its days and uses the new time. */
  private onTimeChange(e: Event) {
    e.stopPropagation();
    const field = e.target as BkInputTime;
    const isStart = field.dataset.part === "start";
    if (isStart) this.startTime = field.value || "00:00";
    else this.endTime = field.value || "23:59";
    if (!this._start || !this._end) return;
    const day = (v: string) => this.dayOf(v);
    const [start, end] = [this.stamp(day(this._start), this.startTime), this.stamp(day(this._end), this.endTime)];
    if (start === this._start && end === this._end) return;
    this.setRange(start, end);
    this.committed(true);
  }

  /** A preset with a relative range, or a recent entry. */
  protected onPopupClick(e: Event) {
    const target = e.composedPath().find((n): n is HTMLElement => n instanceof HTMLElement && n.matches("[data-start], [data-recent]"));
    if (!target || target.matches(":disabled, [disabled]")) return;
    let range: RecentRange | undefined;
    if (target.dataset.recent !== undefined) range = this.recent.value?.[+target.dataset.recent];
    else if (isRelative(target.dataset.start ?? "") || isRelative(target.dataset.end ?? "")) range = [target.dataset.start!, target.dataset.end ?? target.dataset.start!];
    if (!range) return;
    const [start, end] = [parseMoment(range[0]), parseMoment(range[1])];
    if (!start || !end) return;
    const changed = start !== this._start || end !== this._end;
    this.setRange(start, end);
    this.committed(changed);
    this.close();
  }

  /** The user committed a complete range: remember it. */
  protected onCommit() {
    const s = this._start, e = this._end;
    if (!this.recentKey || !s || !e) return;
    this.recent.update((old) => [[s, e] as RecentRange, ...(old ?? []).filter(([a, b]) => a !== s || b !== e)].slice(0, RECENT_MAX));
  }

  protected get tabStops() {
    const times = [...(this.renderRoot?.querySelectorAll<HTMLElement>(".times bk-input-time, .times bk-button") ?? [])];
    return [...super.tabStops, ...times];
  }

  private renderRecent() {
    const list = this.recent.value ?? [];
    if (!this.recentKey || !list.length) return nothing;
    return html`<div class="recent" slot="presets" part="recent" role="group" aria-label=${this.tr("recentRanges")}>
      <span class="recent-title" aria-hidden="true">${this.tr("recentRanges")}</span>
      ${list.map(([a, b], i) => html`<bk-button variant="ghost" size="sm" data-recent=${i}>${this.formatMoment(a)} – ${this.formatMoment(b)}</bk-button>`)}
    </div>`;
  }

  protected renderCalendar() {
    return html`<bk-calendar range exportparts="heading, nav, day" .months=${this.months} .startValue=${this.dayOf(this._start)}
      .endValue=${this.dayOf(this._end)} .min=${this.min} .max=${this.max} .isDateDisabled=${this.isDateDisabled} .locale=${this.locale}
      .firstDay=${this.firstDay} .weekNumbers=${this.weekNumbers} @select=${(e: Event) => e.stopPropagation()}
      @change=${this.onCalendarChange}><slot name="presets" slot="presets"></slot>${this.renderRecent()}</bk-calendar>
      ${this.time ? html`<div class="times" part="times">
        <bk-input-time size="sm" label=${this.tr("startTime")} data-part="start" .value=${this._start.split("T")[1] ?? this.startTime} .locale=${this.locale} @change=${this.onTimeChange}></bk-input-time>
        <bk-input-time size="sm" label=${this.tr("endTime")} data-part="end" .value=${this._end.split("T")[1] ?? this.endTime} .locale=${this.locale} @change=${this.onTimeChange}></bk-input-time>
        <bk-button size="sm" variant="solid" tone="accent" @click=${() => this.close()}>${this.tr("listSearchApply")}</bk-button>
      </div>` : nothing}`;
  }
}

define("bk-input-date-range", BkInputDateRange);

declare global {
  interface HTMLElementTagNameMap { "bk-input-date-range": BkInputDateRange; }
}
