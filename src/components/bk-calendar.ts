import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import { LocalizeController, translate, type MessageKey } from "../i18n.js";
import "./bk-icon.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-calendar.js";
import "#bk/i18n/parts/de/components/bk-calendar.js";
import "#bk/i18n/parts/load/components/bk-calendar.js";
// end of texts

export type DatePart = "day" | "month" | "year";
export type CalendarView = "days" | "months" | "years";

/* ---------- ISO date helpers (calendar dates, computed in UTC so DST never shifts a day) ---------- */

const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
export const toIso = (y: number, m: number, d: number) => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const daysIn = (y: number, m: number) => (m === 2 ? (isLeap(y) ? 29 : 28) : [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1]);

export function dateParts(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}

/** A valid ISO date string (years 1–9999) or null. */
export function validIso(s: string | null | undefined) {
  const m = s ? ISO_RE.exec(s) : null;
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  return y >= 1 && mo >= 1 && mo <= 12 && d >= 1 && d <= daysIn(y, mo) ? s! : null;
}

/** The ISO date as a Date at UTC midnight. */
export function utc(iso: string) {
  const { y, m, d } = dateParts(iso);
  const date = new Date(0);
  date.setUTCFullYear(y, m - 1, d);
  return date;
}

export function fromUtc(date: Date) {
  return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}

export function addDays(iso: string, n: number) {
  const date = utc(iso);
  date.setUTCDate(date.getUTCDate() + n);
  return fromUtc(date);
}

/** Adds months and keeps the day where possible (Jan 31 + 1 month = Feb 28/29). */
export function addMonths(iso: string, n: number) {
  const { y, m, d } = dateParts(iso);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12), nm = (total % 12) + 1;
  if (ny < 1 || ny > 9999) return iso;
  return toIso(ny, nm, Math.min(d, daysIn(ny, nm)));
}

const weekday = (iso: string) => utc(iso).getUTCDay();

/** The ISO 8601 week number (1–53) of a day: the week that contains its Thursday (weeks start on Monday). */
export function isoWeek(iso: string) {
  const d = utc(iso);
  const thursday = new Date(d.getTime() + (4 - (d.getUTCDay() || 7)) * 86400000);
  const jan1 = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.ceil(((thursday.getTime() - jan1) / 86400000 + 1) / 7);
}

/** The ISO week of a day in the format of `<input type="week">`: `2026-W46` (the year is the year of its Thursday). */
export function weekValue(iso: string) {
  const d = utc(iso);
  const thursday = fromUtc(new Date(d.getTime() + (4 - (d.getUTCDay() || 7)) * 86400000));
  return `${thursday.slice(0, 4)}-W${pad(isoWeek(iso))}`;
}

const WEEK_RE = /^(\d{4})-W(\d{2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;

/** The Monday of a week `yyyy-Www` (ISO 8601), or null when the text is not a week of that year. */
export function weekStartOf(value: string | null | undefined) {
  const m = value ? WEEK_RE.exec(value) : null;
  if (!m) return null;
  const y = +m[1], w = +m[2];
  if (y < 1 || w < 1) return null;
  // The week 1 contains 4 January.
  const jan4 = toIso(y, 1, 4);
  const monday = addDays(jan4, 1 - (weekday(jan4) || 7) + (w - 1) * 7);
  return weekValue(monday) === value ? monday : null;
}

/** A valid month `yyyy-mm` (the format of `<input type="month">`), or null. */
export function validMonth(value: string | null | undefined) {
  const m = value ? MONTH_RE.exec(value) : null;
  return m && +m[1] >= 1 && +m[2] >= 1 && +m[2] <= 12 ? value! : null;
}

/** A valid week `yyyy-Www` (the format of `<input type="week">`), or null. */
export function validWeek(value: string | null | undefined) {
  return weekStartOf(value) ? value! : null;
}

/** The first day of a day, a month (`yyyy-mm`) or a week (`yyyy-Www`), ISO `yyyy-mm-dd`, or null. */
export function firstDayOf(value: string | null | undefined) {
  if (validIso(value)) return value!;
  if (validMonth(value)) return `${value}-01`;
  return weekStartOf(value);
}

/** Today in the local time zone, ISO. */
export function todayIso() {
  const now = new Date();
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/* ---------- Locale data, cached per locale ---------- */

export interface DateLocaleData {
  locale: string;
  numeric: Intl.DateTimeFormat;
  order: DatePart[];
  separator: string;
  monthYear: Intl.DateTimeFormat;
  monthLong: Intl.DateTimeFormat;
  /** Day numbers in the locale's digits (Arabic-Indic in ar-EG), without suffixes such as 日. */
  num: Intl.NumberFormat;
  weekdayShort: Intl.DateTimeFormat;
  /**
   * Weekday names over the narrow day columns of a month: the short names, or the narrow ones where
   * the short names are whole words (Arabic, Hebrew) and would touch.
   */
  weekdayHead: Intl.DateTimeFormat;
  weekdayLong: Intl.DateTimeFormat;
  full: Intl.DateTimeFormat;
  long: Intl.DateTimeFormat;
  firstDay: number;
}

const localeCache = new Map<string, DateLocaleData>();

/** Formats, numeric field order and week start of a locale (cached). */
export function dateLocaleData(tag: string): DateLocaleData {
  let data = localeCache.get(tag);
  if (data) return data;
  let locale = tag;
  try {
    locale = Intl.DateTimeFormat.supportedLocalesOf(tag)[0] ?? new Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    locale = "en";
  }
  const opts = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o });
  const numeric = opts({ year: "numeric", month: "2-digit", day: "2-digit" });
  const sample = numeric.formatToParts(Date.UTC(2033, 10, 22));
  const order = sample.filter((p) => p.type === "day" || p.type === "month" || p.type === "year").map((p) => p.type as DatePart);
  const separator = sample.find((p) => p.type === "literal")?.value ?? "/";
  const loc = new Intl.Locale(locale) as Intl.Locale & { getWeekInfo?: () => { firstDay: number }; weekInfo?: { firstDay: number } };
  const firstDay = (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay ?? 1;
  const weekdayShort = opts({ weekday: "short" });
  // 7 to 13 January 2024 are Sunday to Saturday.
  const longest = Math.max(...[7, 8, 9, 10, 11, 12, 13].map((d) => [...weekdayShort.format(Date.UTC(2024, 0, d)).replace(/\.$/, "")].length));
  data = {
    locale, numeric, order: order.length === 3 ? order : ["year", "month", "day"], separator,
    monthYear: opts({ month: "long", year: "numeric" }),
    monthLong: opts({ month: "long" }),
    num: new Intl.NumberFormat(locale, { useGrouping: false }),
    weekdayShort,
    weekdayHead: longest > 4 ? opts({ weekday: "narrow" }) : weekdayShort,
    weekdayLong: opts({ weekday: "long" }),
    full: opts({ dateStyle: "full" }),
    long: opts({ dateStyle: "long" }),
    firstDay: firstDay % 7,
  };
  localeCache.set(tag, data);
  return data;
}

/** What `dayInfo` returns for a day: a tone (the colour of the mark) and a label (the screen reader reads it with the day, and the legend lists it). */
export interface CalendarDayInfo {
  tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  label: string;
}

export interface CalendarSelectDetail {
  /** The picked day, ISO `yyyy-mm-dd`. With `selection="week"` the week (`2026-W46`), with `selection="month"` the month (`2026-11`). */
  value: string;
  /** Multiple mode: all picked days after this pick, ISO, sorted. */
  values?: string[];
  /** Range mode: the start of the range after this pick. Week and month mode: the first day of the week or the month. */
  start?: string;
  /** Range mode: the end of the range after this pick ("" while the end is open). Week and month mode: the last day. */
  end?: string;
}

/** Elements in the presets slot that are in the Tab order. */
const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1']), bk-button";

/**
 * An inline month calendar to pick a date or a range.
 *
 * It has month and year grids (WAI-ARIA APG grid keyboard model). It is content, not a container: it
 * has no surface of its own. Put it in a `<bk-surface>`, a card or a side panel. `<bk-input-date>` and
 * `<bk-input-date-range>` show it in their popup.
 *
 * ```html
 * <bk-calendar value="2026-11-12" min="2026-11-01"></bk-calendar>
 * <bk-calendar range months="2" start-value="2026-11-12" end-value="2026-11-19"></bk-calendar>
 * ```
 *
 * - **Keyboard** in the grid: ←/→ ±1 day, ↑/↓ ±1 week, Home/End start/end of the week,
 *   PageUp/PageDown ±1 month, Shift+PageUp/PageDown ±1 year, Enter/Space pick. One cell is the
 *   Tab stop (roving tabindex). The heading button switches to a month grid and a 12-year grid.
 *   The same keys move there. Enter goes back down one level.
 * - **Dates** are ISO `yyyy-mm-dd`: `value`, `min`, `max` (the calendar disables days outside
 *   the range, and the keyboard stays inside). `isDateDisabled` disables single days (weekends, holidays).
 *   The keyboard can still focus them, but the user cannot pick them. Month and weekday names come from
 *   `Intl` in `locale` (default: the nearest `lang`). The week start follows the locale unless
 *   `first-day` is set. The calendar marks today.
 * - **Picking** a day fires a cancelable `select` event (`detail.value`, also when the day is already
 *   selected). Unless the app cancels it, `value` becomes that day, and `change` fires if `value` changed.
 * - **Range** (`range`): the first pick sets `startValue`, the second `endValue` (a day before the
 *   start swaps the two); the next pick starts a new range. While the end is open, the days between
 *   the start and the hovered or focused day show a preview. All days of the range have
 *   `aria-selected="true"`. The start and the end say so in their names, and a live region
 *   announces each step. `select` has `detail.start`/`detail.end`; `change` fires when a range
 *   is complete. `value` is not used in range mode.
 * - **Multiple days** (`selection="multiple"`): a pick toggles the day in `values` (an array of ISO dates; in
 *   HTML a comma-separated list). All picked days have `aria-selected="true"` and the grid is
 *   `aria-multiselectable`. `select` has `detail.values` (the days after the pick); `change` fires
 *   when the set changes. `range` has priority over `selection`, and `value` is not used.
 * - **A week** (`selection="week"`): a pick selects the whole ISO 8601 week of the day. The rows start on Monday
 *   (`first-day` does not apply), so each row is one week. `value` is the week in the format of `<input type="week">`
 *   (`2026-W46`). All seven days have `aria-selected="true"`, and the name of each day includes its week. `select`
 *   has `detail.start` and `detail.end` (Monday and Sunday). Add `week-numbers` to show the number of each row.
 * - **A month** (`selection="month"`): the calendar shows the month grid, and a pick selects the month. `value` is the
 *   month in the format of `<input type="month">` (`2026-11`). The heading switches to the year grid. `select` has
 *   `detail.start` and `detail.end` (the first and the last day of the month).
 * - **Week numbers** (`week-numbers`): a first column with the ISO 8601 week number of each row
 *   (the week that contains its Thursday). Each number is a row header named "Week 47". A number is not a click target.
 * - **Months** (`months="2"`): shows that many months side by side. The months wrap below each other
 *   where there is no room. Then the headings are text (no month/year grids), and the previous/next
 *   buttons move by one month.
 * - **Day marks** (`dayInfo`): a function `(iso) => { tone, label } | undefined` for holidays, bookings
 *   or load. A marked day shows a dot in the tone. The label is part of the name of the day ("Thursday,
 *   24 December 2026, Holiday"), so colour is never the only signal. `legend` adds a list under the
 *   months with one entry (dot and label) for each mark in view. The legend is not a Tab stop. Marks do not
 *   disable a day: use `isDateDisabled` for that. Call `requestUpdate()` after the data behind `dayInfo` changes.
 * - **Swipe**: a horizontal drag with a finger or a pen changes the page (a month, or a year in the
 *   month grid): a swipe to the left shows the next page, and a swipe to the right shows the previous page
 *   (reversed in right-to-left text). The calendar does not block a vertical scroll. The new page slides in, but not with reduced motion.
 * - **Presets** (slot `presets`): any buttons beside the months. A click on an element with
 *   `data-start` and `data-end` (range mode) or `data-value` (single mode) picks that range or
 *   day. It fires the same `select` and `change` events as a pick in the grid.
 *
 * i18n keys: `previousMonth`, `nextMonth`, `previousYear`, `nextYear`, `previousYears`,
 * `nextYears`, `selectMonthYear`, `calendarLegend`, `week`, `weekNumber`, `weekNumberOf`, `rangeStartDate`, `rangeEndDate`, `rangeStartChosen`,
 * `rangeChosen` (in `locale` when set, else the inherited language).
 *
 * @tag bk-calendar
 * @slot presets - Preset buttons beside the months (`data-start`/`data-end` or `data-value`).
 * @csspart header - The row with the heading and the previous/next buttons (one per month).
 * @csspart heading - The month/year button in the header (the month name with `months` > 1).
 * @csspart nav - The previous/next buttons.
 * @csspart grid - The grid (days, months or years); one per month.
 * @csspart week - A week number of `week-numbers`.
 * @csspart day - Each day cell (also month and year cells in those views).
 * @csspart presets - The column that contains the presets slot.
 * @csspart mark - The dot of a day with `dayInfo`.
 * @csspart legend - The legend list of `legend`.
 * @cssprop --bk-calendar-fg - Text colour (default --bk-text).
 * @cssprop --bk-calendar-heading-size - Month/year heading size (default --bk-text-md).
 * @cssprop --bk-calendar-header-gap - Space between the header and the grid (default --bk-space-2).
 * @cssprop --bk-calendar-month-gap - Space between the months and between presets and months (default --bk-space-components).
 * @cssprop --bk-calendar-presets-gap - Space between the preset buttons (default --bk-space-1).
 * @cssprop --bk-calendar-week-color - Colour of the week numbers and their header (default --bk-text-muted).
 * @cssprop --bk-calendar-week-size - Text size of the week numbers (default --bk-text-xs).
 * @cssprop --bk-calendar-week-width - Width of the week number column (default --bk-control-sm).
 * @cssprop --bk-calendar-weekday-color - Weekday header colour (default --bk-text-muted).
 * @cssprop --bk-calendar-day-size - Day cell size (default from `size`: --bk-control-sm, --bk-control-md, --bk-control-lg).
 * @cssprop --bk-calendar-day-gap - Space between cells (default --bk-space-0; in range mode only between weeks, so the range is one band).
 * @cssprop --bk-calendar-day-radius - Day cell radius (default --bk-radius-sm).
 * @cssprop --bk-calendar-day-font-size - Day number size (default --bk-text-sm).
 * @cssprop --bk-calendar-day-hover-bg - Hovered cell background (default --bk-hover).
 * @cssprop --bk-calendar-day-pressed-bg - Pressed cell background (default --bk-pressed).
 * @cssprop --bk-calendar-day-muted-fg - Days of the neighbouring months (default --bk-text-muted).
 * @cssprop --bk-calendar-day-selected-bg - Selected day background, also the start and end of a range (default --bk-accent-solid).
 * @cssprop --bk-calendar-day-selected-fg - Selected day text (default --bk-on-accent).
 * @cssprop --bk-calendar-day-selected-hover-bg - Selected day background on hover (default --bk-accent-hover).
 * @cssprop --bk-calendar-day-selected-pressed-bg - Selected day background while pressed (default --bk-accent-active).
 * @cssprop --bk-calendar-range-bg - Background of the days between start and end (default --bk-accent-soft).
 * @cssprop --bk-calendar-range-fg - Text of the days between start and end (default --bk-text).
 * @cssprop --bk-calendar-range-preview-bg - Background of the previewed days while the end is open (default --bk-accent-soft, like the chosen range; the preview ring tells them apart).
 * @cssprop --bk-calendar-range-preview-ring - Ring of the previewed end day (default --bk-accent-solid).
 * @cssprop --bk-calendar-today-fg - Today's text colour (default --bk-accent-text).
 * @cssprop --bk-calendar-today-ring - Today's ring colour (default --bk-accent-solid).
 * @cssprop --bk-calendar-mark-size - Size of the dot of a marked day and of the legend dot (default --bk-space-1).
 * @cssprop --bk-calendar-legend-gap - Space between the months and the legend, and between legend entries (default --bk-space-2).
 * @cssprop --bk-calendar-legend-color - Legend text colour (default --bk-text-muted).
 * @cssprop --bk-calendar-legend-font-size - Legend text size (default --bk-text-xs).
 * @cssprop --bk-calendar-slide-duration - Length of the slide when the page changes (default --bk-duration).
 * @cssprop --bk-calendar-disabled-opacity - Opacity of out-of-range cells (default --bk-disabled-opacity).
 * @fires {CustomEvent<CalendarSelectDetail>} select - The user picks a day (or a preset). `detail.value` is the ISO date; in range mode there are also `detail.start` and `detail.end`. Bubbles. Cancelable: `preventDefault()` keeps the old selection.
 * @fires {Event} change - The selection changes by a pick: `value` changes, or in range mode the range is complete.
 * @keyboard ←, → - The previous or next day; the arrows follow the writing direction.
 * @keyboard ↑, ↓ - The same day a week before or after.
 * @keyboard Home, End - The start or end of the week.
 * @keyboard PageUp, PageDown - The previous or next month (with Shift: year).
 * @keyboard Enter, Space - Pick the focused day.
 * @a11y WAI-ARIA APG date grid: the days are a `grid` with one day in the tab order. The buttons for the previous and next month are native buttons, and a live region announces the month in view.
 */
export class BkCalendar extends BkElement {
  static properties = {
    value: { noAccessor: true },
    startValue: { attribute: "start-value", noAccessor: true },
    endValue: { attribute: "end-value", noAccessor: true },
    range: { type: Boolean, reflect: true },
    months: { type: Number },
    min: {},
    max: {},
    isDateDisabled: { attribute: false },
    dayInfo: { attribute: false },
    legend: { type: Boolean, reflect: true },
    locale: {},
    firstDay: { type: Number, attribute: "first-day" },
    weekNumbers: { type: Boolean, attribute: "week-numbers", reflect: true },
    selection: { reflect: true, useDefault: true },
    values: { converter: { fromAttribute: (v: string | null) => (v ? v.split(/[\s,]+/).filter(Boolean) : []) } },
    size: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    view: { state: true },
    focusDate: { state: true },
    pageStart: { state: true },
    previewDate: { state: true },
    announcement: { state: true },
    slide: { state: true },
  };

  /** Picks a range (start and end) instead of one day. */
  declare range: boolean;
  /** Number of months shown side by side (default 1). */
  declare months: number;
  /** Minimum date, ISO `yyyy-mm-dd`. */
  declare min: string | undefined;
  /** Maximum date, ISO `yyyy-mm-dd`. */
  declare max: string | undefined;
  /** Returns true for days that cannot be picked (the argument is an ISO `yyyy-mm-dd` date). */
  declare isDateDisabled: ((iso: string) => boolean) | undefined;
  /** Marks days: returns a tone and a label for a day (the argument is an ISO `yyyy-mm-dd` date), or nothing. The label is part of the name of the day. */
  declare dayInfo: ((iso: string) => CalendarDayInfo | undefined) | undefined;
  /** Lists the marks in view (dot and label) under the months. */
  declare legend: boolean;
  /** BCP 47 locale for names and texts. The default is the nearest `lang` (across shadow roots), else `<html lang>`. */
  declare locale: string | undefined;
  /** First day of the week: 0 or 7 = Sunday, 1 = Monday, … 6 = Saturday. The default is the week start of the locale. */
  declare firstDay: number | undefined;
  /** Shows the ISO week number in a first column. */
  declare weekNumbers: boolean;
  /** What a pick selects: `single` (default) one day, `multiple` toggles days in `values`, `week` an ISO week, `month` a month. */
  declare selection: "single" | "multiple" | "week" | "month";
  /** Multiple mode: the picked days, ISO `yyyy-mm-dd`, sorted. The calendar removes invalid and double entries. */
  declare values: string[];
  /** Cell size: `sm`, `md` (default), `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Shows the calendar, but the user cannot pick or navigate. */
  declare disabled: boolean;
  private declare view: CalendarView;
  /** The day that has (or gets) keyboard focus; the visible months always contain it. */
  private declare focusDate: string;
  /** The first day of the first visible month ("" = the month of focusDate). */
  private declare pageStart: string;
  /** Range mode with an open end: the hovered or focused day the preview runs to. */
  private declare previewDate: string;
  /** Text of the live region for range steps. */
  private declare announcement: string;
  /** Direction of the slide after a page change ("" at rest). */
  private declare slide: "" | "next" | "prev";

  private _value = "";
  private _start = "";
  private _end = "";
  /** The marks in the months of the last render, by legend key (tone and label). */
  private marks = new Map<string, CalendarDayInfo>();
  /** A finger or pen drag in progress: where it began. */
  private swipe?: { id: number; x: number; y: number };
  private focusPending = false;
  private focusForced = false;
  private focusOptions?: FocusOptions;
  private readonly i18n = new LocalizeController(this);
  private readonly slots = new SlotController(this);

  constructor() {
    super();
    this.range = false;
    this.weekNumbers = false;
    this.selection = "single";
    this.values = [];
    this.months = 1;
    this.size = "md";
    this.disabled = false;
    this.view = "days";
    this.focusDate = todayIso();
    this.pageStart = "";
    this.previewDate = "";
    this.announcement = "";
    this.slide = "";
    this.legend = false;
  }

  /**
   * The selected day as ISO `yyyy-mm-dd`, or "". With `selection="week"` the week (`2026-W46`), with `selection="month"`
   * the month (`2026-11`). The calendar takes each of the three formats and ignores invalid values, like a native input.
   */
  get value() {
    const v = this._value;
    if (!v) return "";
    return this.selection === "week" ? weekValue(v) : this.selection === "month" ? v.slice(0, 7) : v;
  }

  set value(v: string) {
    const old = this.value;
    const day = firstDayOf(v) ?? "";
    const moved = day !== this._value;
    this._value = day;
    if (day && moved && !this.range) this.focusDate = this.clamp(day);
    this.requestUpdate("value", old);
  }

  /** Range mode: the first day of the range, ISO `yyyy-mm-dd`, or "". */
  get startValue() {
    return this._start;
  }

  set startValue(v: string) {
    const old = this._start;
    this._start = validIso(v) ?? "";
    if (this._start && this._start !== old) this.focusDate = this.clamp(this._start);
    this.requestUpdate("startValue", old);
  }

  /** Range mode: the last day of the range, ISO `yyyy-mm-dd`, or "" while the end is open. */
  get endValue() {
    return this._end;
  }

  set endValue(v: string) {
    const old = this._end;
    this._end = validIso(v) ?? "";
    this.requestUpdate("endValue", old);
  }

  static styles = [base, srOnly, css`
    :host {
      display: inline-block; vertical-align: top;
      color: var(--bk-calendar-fg, var(--bk-text)); font-size: var(--bk-type-body);
      --_bk-calendar-size-day: var(--bk-control-md);
      --_bk-calendar-day: var(--bk-calendar-day-size, var(--_bk-calendar-size-day));
      --_bk-calendar-gap: var(--bk-calendar-day-gap, var(--bk-space-0));
      --_bk-calendar-radius: var(--bk-calendar-day-radius, var(--bk-radius-sm));
    }
    :host([size="sm"]) { --_bk-calendar-size-day: var(--bk-control-sm); }
    :host([size="lg"]) { --_bk-calendar-size-day: var(--bk-control-lg); }
    :host([disabled]) { opacity: var(--bk-disabled-opacity); }
    :host([disabled]) .header, :host([disabled]) [role="grid"], :host([disabled]) .presets { pointer-events: none; }

    button { font: inherit; color: inherit; margin: 0; -webkit-tap-highlight-color: transparent; }
    button:focus, .cell:focus { outline: none; }
    button:focus-visible, .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    /* Presets and months wrap below each other where there is no room. */
    .layout, .pages { display: flex; flex-wrap: wrap; align-items: flex-start; gap: var(--bk-calendar-month-gap, var(--bk-space-components)); }
    .pages { touch-action: pan-y; }
    .pages.slide-next { --_bk-calendar-slide-from: var(--bk-space-6); }
    .pages.slide-prev { --_bk-calendar-slide-from: calc(-1 * var(--bk-space-6)); }
    :host(:dir(rtl)) .pages.slide-next { --_bk-calendar-slide-from: calc(-1 * var(--bk-space-6)); }
    :host(:dir(rtl)) .pages.slide-prev { --_bk-calendar-slide-from: var(--bk-space-6); }
    .pages.slide-next, .pages.slide-prev { animation: bk-calendar-slide var(--bk-calendar-slide-duration, var(--bk-duration)) var(--bk-ease-enter, ease-out); }
    @keyframes bk-calendar-slide { from { opacity: 0; translate: var(--_bk-calendar-slide-from) 0; } }
    @media (prefers-reduced-motion: reduce) { .pages.slide-next, .pages.slide-prev { animation: none; } }
    .presets { display: flex; flex-direction: column; align-items: stretch; gap: var(--bk-calendar-presets-gap, var(--bk-space-1)); }

    .header { display: flex; align-items: center; gap: var(--bk-space-1); margin-block-end: var(--bk-calendar-header-gap, var(--bk-space-2)); }
    .title { flex: 1; margin: 0; display: flex; justify-content: center; font: inherit; }
    .heading, .nav {
      display: inline-flex; align-items: center; justify-content: center; gap: var(--bk-space-1);
      min-block-size: var(--bk-control-sm); padding: 0 var(--bk-space-2); border: 0; cursor: pointer;
      border-radius: var(--bk-radius-sm); background: none;
      transition: background-color var(--bk-duration-fast);
    }
    .heading {
      font-size: var(--bk-calendar-heading-size, var(--bk-text-md)); font-weight: var(--bk-weight-semibold);
      white-space: nowrap; --bk-icon-size: var(--bk-icon-sm);
    }
    .heading.text { cursor: default; }
    .heading bk-icon { color: var(--bk-text-muted); transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    .heading[aria-pressed="true"] bk-icon { rotate: 180deg; }
    .nav, .nav-space { flex: none; inline-size: var(--bk-control-sm); padding: 0; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    @media (hover: hover) {
      button.heading:hover, .nav:hover { background: var(--bk-calendar-day-hover-bg, var(--bk-hover)); color: var(--bk-calendar-fg, var(--bk-text)); }
    }
    button.heading:active, .nav:active { background: var(--bk-calendar-day-pressed-bg, var(--bk-pressed)); }
    :host(:dir(rtl)) .nav bk-icon { scale: -1 1; }

    [role="grid"] { display: grid; gap: var(--_bk-calendar-gap); inline-size: calc(7 * var(--_bk-calendar-day) + 6 * var(--_bk-calendar-gap)); }
    [role="row"] { display: grid; grid-template-columns: repeat(var(--_bk-calendar-cols, 7), 1fr); gap: var(--_bk-calendar-gap); }
    /* A range is one band: no space between the days of a week. */
    :host([range]) .days [role="row"], :host([selection="week"]) .days [role="row"] { column-gap: 0; }
    /* A week picker: the pointer shows the whole week that a click picks. */
    @media (hover: hover) {
      :host([selection="week"]) .days [role="row"]:hover > .cell:not([aria-disabled="true"]):not([aria-selected="true"]) { background: var(--bk-calendar-day-hover-bg, var(--bk-hover)); border-radius: 0; }
      :host([selection="week"]) .days [role="row"]:hover > .cell:not([aria-disabled="true"]):not([aria-selected="true"]):first-of-type { border-start-start-radius: var(--_bk-calendar-radius); border-end-start-radius: var(--_bk-calendar-radius); }
      :host([selection="week"]) .days [role="row"]:hover > .cell:not([aria-disabled="true"]):not([aria-selected="true"]):last-of-type { border-start-end-radius: var(--_bk-calendar-radius); border-end-end-radius: var(--_bk-calendar-radius); }
    }
    /* Month and year grids fill the height of the day grid, so the calendar never jumps. */
    .months, .years {
      --_bk-calendar-cols: 3; align-content: center; row-gap: var(--bk-space-3);
      block-size: calc(var(--bk-control-sm) + 6 * var(--_bk-calendar-day) + 6 * var(--_bk-calendar-gap));
    }
    [role="columnheader"] {
      display: grid; place-items: center; block-size: var(--bk-control-sm); font-size: var(--bk-text-xs);
      font-weight: var(--bk-weight-medium); color: var(--bk-calendar-weekday-color, var(--bk-text-muted));
      text-transform: capitalize;
    }
    /* Week numbers: a first column of row headers (spans, so the day cells stay the first and last div of a row). */
    .weeks { --_bk-calendar-wn: var(--bk-calendar-week-width, var(--bk-control-sm)); inline-size: calc(var(--_bk-calendar-wn) + var(--_bk-calendar-gap) + 7 * var(--_bk-calendar-day) + 6 * var(--_bk-calendar-gap)); }
    .weeks [role="row"] { grid-template-columns: var(--_bk-calendar-wn) repeat(7, 1fr); }
    .week-no { display: grid; place-items: center; block-size: var(--_bk-calendar-day); font-size: var(--bk-calendar-week-size, var(--bk-text-xs)); font-variant-numeric: tabular-nums; color: var(--bk-calendar-week-color, var(--bk-text-muted)); }
    .week-head { color: var(--bk-calendar-week-color, var(--bk-text-muted)); }
    .cell, .blank { block-size: var(--_bk-calendar-day); min-inline-size: var(--_bk-calendar-day); }
    .cell {
      position: relative; display: grid; place-items: center;
      border-radius: var(--_bk-calendar-radius); cursor: pointer; user-select: none;
      font-size: var(--bk-calendar-day-font-size, var(--bk-text-sm)); font-variant-numeric: tabular-nums;
      -webkit-tap-highlight-color: transparent;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    /* The mark is a dot under the day number; on a selected day it takes the text colour of the day. */
    .mark {
      position: absolute; inset-block-end: var(--bk-space-0); inset-inline-start: 50%; translate: -50% 0;
      inline-size: var(--bk-calendar-mark-size, var(--bk-space-1)); block-size: var(--bk-calendar-mark-size, var(--bk-space-1));
      border-radius: 50%; background: var(--_bk-calendar-mark, var(--bk-neutral-solid)); pointer-events: none;
    }
    :host(:dir(rtl)) .mark { translate: 50% 0; }
    .cell[aria-selected="true"] .mark { background: currentColor; }
    .mark.neutral { --_bk-calendar-mark: var(--bk-neutral-solid); } .mark.accent { --_bk-calendar-mark: var(--bk-accent-solid); }
    .mark.info { --_bk-calendar-mark: var(--bk-info-solid); } .mark.success { --_bk-calendar-mark: var(--bk-success-solid); }
    .mark.warning { --_bk-calendar-mark: var(--bk-warning-solid); } .mark.danger { --_bk-calendar-mark: var(--bk-danger-solid); }
    .mark.attention { --_bk-calendar-mark: var(--bk-attention-solid); }
    .legend {
      display: flex; flex-wrap: wrap; gap: var(--bk-calendar-legend-gap, var(--bk-space-2)) var(--bk-space-3); margin: 0; padding: 0; list-style: none;
      margin-block-start: var(--bk-calendar-legend-gap, var(--bk-space-2));
      color: var(--bk-calendar-legend-color, var(--bk-text-muted)); font-size: var(--bk-calendar-legend-font-size, var(--bk-text-xs));
    }
    .legend li { display: inline-flex; align-items: center; gap: var(--bk-space-1-5); }
    .legend .mark { position: static; translate: none; flex: none; }
    .months .cell, .years .cell { block-size: calc(var(--_bk-calendar-day) + var(--bk-space-1)); text-transform: capitalize; }
    @media (hover: hover) { .cell:not([aria-disabled="true"]):hover { background: var(--bk-calendar-day-hover-bg, var(--bk-hover)); } }
    .cell:not([aria-disabled="true"]):not([aria-selected="true"]):active { background: var(--bk-calendar-day-pressed-bg, var(--bk-pressed)); }
    .cell.muted { color: var(--bk-calendar-day-muted-fg, var(--bk-text-muted)); }
    .cell[aria-current] {
      color: var(--bk-calendar-today-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-today-ring, var(--bk-accent-solid));
    }
    .cell[aria-selected="true"] {
      background: var(--bk-calendar-day-selected-bg, var(--bk-accent-solid)); color: var(--bk-calendar-day-selected-fg, var(--bk-on-accent));
      font-weight: var(--bk-weight-semibold); box-shadow: none;
    }
    @media (hover: hover) { .cell[aria-selected="true"]:hover { background: var(--bk-calendar-day-selected-hover-bg, var(--bk-accent-hover)); } }
    .cell[aria-selected="true"]:active { background: var(--bk-calendar-day-selected-pressed-bg, var(--bk-accent-active)); }

    /* Range: solid ends, a soft band between them; square where the band continues. */
    .cell.in-range {
      --_bk-calendar-band: var(--bk-calendar-range-bg, var(--bk-accent-soft));
      background: var(--_bk-calendar-band); color: var(--bk-calendar-range-fg, var(--bk-text)); font-weight: inherit; border-radius: 0;
    }
    .cell.in-range.preview { --_bk-calendar-band: var(--bk-calendar-range-preview-bg, var(--bk-accent-soft)); }
    .cell.in-range[aria-current] {
      color: var(--bk-calendar-today-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold);
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-today-ring, var(--bk-accent-solid));
    }
    @media (hover: hover) {
      .cell.in-range:hover { background: linear-gradient(var(--bk-calendar-day-hover-bg, var(--bk-hover)) 0 0) var(--_bk-calendar-band); }
    }
    .cell.in-range:active { background: linear-gradient(var(--bk-calendar-day-pressed-bg, var(--bk-pressed)) 0 0) var(--_bk-calendar-band); }
    .cell.preview.range-end:not([aria-selected="true"]), .cell.preview.range-start:not([aria-selected="true"]) {
      box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-calendar-range-preview-ring, var(--bk-accent-solid));
    }
    .cell.range-start:not(.range-end) { border-start-end-radius: 0; border-end-end-radius: 0; }
    .cell.range-end:not(.range-start) { border-start-start-radius: 0; border-end-start-radius: 0; }
    [role="row"] > .cell.in-range:first-of-type, [role="row"] > .cell.range-end:first-of-type, .cell.month-first:is(.in-range, .range-end) {
      border-start-start-radius: var(--_bk-calendar-radius); border-end-start-radius: var(--_bk-calendar-radius);
    }
    [role="row"] > .cell.in-range:last-of-type, [role="row"] > .cell.range-start:last-of-type, .cell.month-last:is(.in-range, .range-start) {
      border-start-end-radius: var(--_bk-calendar-radius); border-end-end-radius: var(--_bk-calendar-radius);
    }

    .cell[aria-disabled="true"] { opacity: var(--bk-calendar-disabled-opacity, var(--bk-disabled-opacity)); cursor: not-allowed; background: none; }
    .cell.in-range[aria-disabled="true"] { background: var(--_bk-calendar-band); }

    @media (forced-colors: active) {
      .cell[aria-current] { box-shadow: none; outline: var(--bk-border-width) solid CanvasText; outline-offset: -1px; }
      .cell[aria-selected="true"], .cell.in-range[aria-selected="true"] { background: Highlight; color: HighlightText; forced-color-adjust: none; }
      .cell.preview { outline: var(--bk-border-width) dashed CanvasText; outline-offset: -1px; }
      .cell[aria-disabled="true"] { color: GrayText; opacity: 1; }
      .cell:focus-visible, button:focus-visible { outline: 2px solid Highlight; }
      .mark { background: CanvasText; forced-color-adjust: none; }
      .cell[aria-selected="true"] .mark { background: HighlightText; }
    }
  `];

  /* ---------- public ---------- */

  /** Shows the month of the selection (else today) in the day view, as on opening a fresh calendar. */
  reset() {
    this.view = this.monthMode ? "months" : "days";
    this.focusDate = this.clamp((this.range ? this._start : this.multiple ? this.values[0] : this._value) || todayIso());
    this.pageStart = "";
    this.previewDate = "";
  }

  /** Focuses the Tab-stop cell (the selected day, else today, kept within min/max). */
  focus(options?: FocusOptions) {
    this.focusPending = true;
    this.focusForced = true;
    this.focusOptions = options;
    this.requestUpdate();
  }

  /** The focusable parts in Tab order (presets, header buttons, then the grid's Tab stop), for hosts that must not let Tab leave. */
  get tabStops(): HTMLElement[] {
    const slot = this.renderRoot?.querySelector<HTMLSlotElement>('slot[name="presets"]');
    const presets = (slot?.assignedElements({ flatten: true }) ?? [])
      .flatMap((el) => [el, ...el.querySelectorAll(FOCUSABLE)])
      .filter((el): el is HTMLElement => el instanceof HTMLElement && el.matches(FOCUSABLE) && !el.matches(":disabled, [disabled]"));
    return [...presets, ...(this.renderRoot?.querySelectorAll<HTMLElement>('.header button, .cell[tabindex="0"]') ?? [])];
  }

  /* ---------- lifecycle ---------- */

  private get monthCount() {
    return this.monthMode ? 1 : Math.max(1, Math.min(12, Math.floor(this.months) || 1));
  }

  /** Picks a whole week (`range` wins). */
  private get weekMode() {
    return this.selection === "week" && !this.range;
  }

  /** Picks a month in the month grid (`range` wins). */
  private get monthMode() {
    return this.selection === "month" && !this.range;
  }

  /** Multiple days mode (`range` wins). */
  private get multiple() {
    return this.selection === "multiple" && !this.range;
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("values")) {
      const clean = [...new Set((this.values ?? []).map((v) => validIso(v)).filter((v): v is string => !!v))].sort();
      if (clean.length !== this.values.length || clean.some((v, i) => v !== this.values[i])) this.values = clean;
      // Days that arrive in an empty calendar show their month.
      if (clean.length && this.multiple && !(changed.get("values") as string[] | undefined)?.length) this.focusDate = this.clamp(clean[0]);
    }
    // The visible months always contain the focused day; they move as little as possible.
    const month = `${this.focusDate.slice(0, 7)}-01`;
    const n = this.monthCount;
    if (!this.pageStart || month < this.pageStart) this.pageStart = month;
    else if (month > addMonths(this.pageStart, n - 1)) this.pageStart = addMonths(month, 1 - n);
    if (n > 1 && this.view !== "days") this.view = "days";
    // A month picker has no day grid.
    if (this.monthMode && this.view === "days") this.view = "months";
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.focusPending) {
      // Keyboard and pointer moves keep focus on the new cell, but never pull it back once it left
      // (a picker that closes on a pick has moved it to its text field already).
      if (this.focusForced || this.matches(":focus-within")) this.renderRoot.querySelector<HTMLElement>('.cell[tabindex="0"]')?.focus(this.focusOptions);
      this.focusPending = false;
      this.focusForced = false;
      this.focusOptions = undefined;
    }
  }

  /* ---------- locale ---------- */

  private get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }

  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  private tr(key: MessageKey, params?: Record<string, string | number>) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }

  private get weekStart() {
    // A row of a week picker is one ISO week: it starts on Monday.
    if (this.weekMode) return 1;
    const f = this.firstDay;
    return typeof f === "number" && f >= 0 && f <= 7 ? f % 7 : this.loc.firstDay;
  }

  /* ---------- navigation ---------- */

  private inRange(iso: string) {
    const min = validIso(this.min), max = validIso(this.max);
    return (!min || iso >= min) && (!max || iso <= max);
  }

  /** True when the day is in min/max and isDateDisabled does not refuse it. */
  private selectable(iso: string) {
    return this.inRange(iso) && !this.isDateDisabled?.(iso);
  }

  private clamp(iso: string) {
    const min = validIso(this.min), max = validIso(this.max);
    if (min && iso < min) return min;
    if (max && iso > max) return max;
    return iso;
  }

  private moveFocus(iso: string) {
    this.focusDate = this.clamp(iso);
    this.focusPending = true;
  }

  /** True while a range has a start and waits for its end. */
  private get pending() {
    return this.range && !!this._start && !this._end;
  }

  private pick(iso: string) {
    if (this.disabled || !this.selectable(iso)) return;
    this.moveFocus(iso);
    if (this.range) {
      const s = this._start;
      const [start, end] = !this.pending ? [iso, ""] : iso < s ? [iso, s] : [s, iso];
      this.applyRange(iso, start, end);
      return;
    }
    if (this.multiple) {
      const next = this.values.includes(iso) ? this.values.filter((v) => v !== iso) : [...this.values, iso].sort();
      if (!emitDetail<CalendarSelectDetail>(this, "select", { value: iso, values: next }, true)) return;
      this.values = next;
      emit(this, "change");
      return;
    }
    this.commit(iso);
  }

  /** Single, week and month mode: fires select for the day, week or month of `day`, then sets the value and fires change. */
  private commit(day: string) {
    const first = this.weekMode ? addDays(day, -((weekday(day) + 6) % 7)) : this.monthMode ? `${day.slice(0, 7)}-01` : day;
    const detail: CalendarSelectDetail = { value: first };
    if (this.weekMode) Object.assign(detail, { value: weekValue(first), start: first, end: addDays(first, 6) });
    if (this.monthMode) {
      const { y, m } = dateParts(first);
      Object.assign(detail, { value: first.slice(0, 7), start: first, end: toIso(y, m, daysIn(y, m)) });
    }
    if (!emitDetail<CalendarSelectDetail>(this, "select", detail, true)) return;
    const changed = first !== this._value;
    this.value = first;
    if (changed) emit(this, "change");
  }

  /** Range mode: fires select, then sets the range, announces it and fires change once it is complete. */
  private applyRange(value: string, start: string, end: string) {
    if (!emitDetail<CalendarSelectDetail>(this, "select", { value, start, end }, true)) return;
    const changed = start !== this._start || end !== this._end;
    const old = [this._start, this._end];
    this._start = start;
    this._end = end;
    this.requestUpdate("startValue", old[0]);
    this.requestUpdate("endValue", old[1]);
    this.previewDate = "";
    const long = this.loc.long;
    this.announcement = end ? this.tr("rangeChosen", { range: long.formatRange(utc(start), utc(end)) })
      : this.tr("rangeStartChosen", { date: long.format(utc(start)) });
    if (changed && end) emit(this, "change");
  }

  private onPresetClick(e: Event) {
    if (this.disabled) return;
    const preset = e.composedPath().find((n): n is HTMLElement => n instanceof HTMLElement && n.matches("[data-start], [data-value]"));
    if (!preset || preset.matches(":disabled, [disabled]")) return;
    if (this.range) {
      const a = validIso(preset.dataset.start), b = validIso(preset.dataset.end) ?? a;
      if (!a || !b) return;
      const [start, end] = a <= b ? [a, b] : [b, a];
      this.applyRange(start, start, end);
      this.focusDate = this.clamp(start);
      this.pageStart = "";
    } else if (!this.multiple) {
      const v = firstDayOf(preset.dataset.value);
      if (v) this.commit(v);
    }
  }

  /** Shifts the visible page: a month, a year or twelve years depending on the view. */
  private page(dir: 1 | -1) {
    this.slide = dir === 1 ? "next" : "prev";
    if (this.view === "days") {
      this.pageStart = addMonths(this.pageStart, dir);
      this.focusDate = this.clamp(addMonths(this.focusDate, dir));
      return;
    }
    const months = this.view === "months" ? 12 : 144;
    this.focusDate = this.clamp(addMonths(this.focusDate, dir * months));
  }

  private onHeadingClick() {
    this.view = this.view === "days" ? "months" : this.view === "months" ? "years" : this.monthMode ? "months" : "days";
    this.focusPending = true;
    this.focusForced = true;
  }

  private onCellActivate(key: string) {
    if (this.view === "days") return this.pick(key);
    const { m, d } = dateParts(this.focusDate);
    this.focusForced = true; // the focused cell goes away with its grid
    if (this.view === "months") {
      const [y, mo] = key.split("-").map(Number);
      if (this.monthMode) {
        if (this.disabled || !this.monthInRange(y, mo)) return;
        this.moveFocus(this.clamp(toIso(y, mo, 1)));
        this.commit(toIso(y, mo, 1));
        return;
      }
      this.moveFocus(toIso(y, mo, Math.min(d, daysIn(y, mo))));
      this.view = "days";
    } else {
      const y = +key;
      this.moveFocus(toIso(y, m, Math.min(d, daysIn(y, m))));
      this.view = "months";
    }
  }

  private onGridClick(e: Event) {
    const cell = (e.target as Element).closest<HTMLElement>(".cell");
    if (!cell || cell.getAttribute("aria-disabled") === "true" || this.disabled) return;
    this.onCellActivate(cell.dataset.key!);
  }

  private onPointerOver(e: PointerEvent) {
    if (!this.pending || this.disabled || this.view !== "days") return;
    const cell = (e.target as Element).closest<HTMLElement>(".cell");
    if (cell && cell.getAttribute("aria-disabled") !== "true") this.previewDate = cell.dataset.key!;
  }

  private onSwipeStart(e: PointerEvent) {
    if (this.disabled || e.pointerType === "mouse" || !e.isPrimary) return;
    this.swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }

  private onSwipeEnd(e: PointerEvent) {
    const s = this.swipe;
    this.swipe = undefined;
    if (!s || s.id !== e.pointerId || e.type === "pointercancel") return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    // A swipe is mostly horizontal and covers a fifth of the width at least; a tap or a scroll does not count.
    const width = this.renderRoot.querySelector<HTMLElement>(".pages")?.getBoundingClientRect().width ?? 0;
    if (Math.abs(dx) < width / 5 || Math.abs(dx) < 2 * Math.abs(dy)) return;
    const rtl = this.matches(":dir(rtl)");
    this.page((dx < 0) !== rtl ? 1 : -1);
  }

  private onPointerLeave() {
    if (this.previewDate) this.previewDate = this.pending && this.matches(":focus-within") ? this.focusDate : "";
  }

  private onGridKeydown(e: KeyboardEvent) {
    if (this.disabled) return;
    const f = this.focusDate;
    const rtl = this.matches(":dir(rtl)") ? -1 : 1;
    const view = this.view;
    const { y, m } = dateParts(f);
    let next: string | undefined;
    switch (e.key) {
      case "ArrowLeft":
      case "ArrowRight": {
        const dir = (e.key === "ArrowRight" ? 1 : -1) * rtl;
        next = view === "days" ? addDays(f, dir) : addMonths(f, dir * (view === "months" ? 1 : 12));
        break;
      }
      case "ArrowUp":
      case "ArrowDown": {
        const dir = e.key === "ArrowDown" ? 1 : -1;
        next = view === "days" ? addDays(f, dir * 7) : addMonths(f, dir * (view === "months" ? 3 : 36));
        break;
      }
      case "Home":
      case "End": {
        const end = e.key === "End";
        if (view === "days") {
          const offset = (weekday(f) - this.weekStart + 7) % 7;
          next = addDays(f, end ? 6 - offset : -offset);
        } else if (view === "months") {
          const col = (m - 1) % 3;
          next = addMonths(f, end ? 2 - col : -col);
        } else {
          const col = (y - this.yearPageStart(y)) % 3;
          next = addMonths(f, (end ? 2 - col : -col) * 12);
        }
        break;
      }
      case "PageUp":
      case "PageDown": {
        const dir = e.key === "PageDown" ? 1 : -1;
        const months = view === "days" ? (e.shiftKey ? 12 : 1) : view === "months" ? 12 : 144;
        next = addMonths(f, dir * months);
        break;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        if (this.inRange(f) || view !== "days") this.onCellActivate(this.cellKey(f));
        return;
      default:
        return;
    }
    e.preventDefault();
    this.moveFocus(next);
    this.focusForced = true; // paging can replace the focused cell
    if (this.pending && view === "days") this.previewDate = this.focusDate;
  }

  private cellKey(iso: string) {
    return this.view === "days" ? iso : this.view === "months" ? iso.slice(0, 7) : String(dateParts(iso).y);
  }

  private yearPageStart(y: number) {
    return Math.max(1, Math.floor(y / 12) * 12);
  }

  /* ---------- rendering ---------- */

  private renderCell(key: string, text: string, label: string | undefined, o: { selected: boolean; current: boolean; disabled: boolean; cls?: string; mark?: string }) {
    const focused = !this.disabled && key === this.cellKey(this.focusDate);
    return html`<div role="gridcell" part="day" class="cell ${o.cls ?? ""}" data-key=${key}
        tabindex=${focused ? "0" : "-1"} aria-label=${ifDefined(label)} aria-selected=${o.selected ? "true" : "false"}
        aria-current=${ifDefined(o.current ? "date" : undefined)} aria-disabled=${ifDefined(o.disabled ? "true" : undefined)}><span aria-hidden=${ifDefined(label ? "true" : undefined)}>${text}</span>${o.mark ? html`<span class="mark ${o.mark}" part="mark" aria-hidden="true"></span>` : nothing}</div>`;
  }

  /** The range to draw: [low, high, preview?], or [] without a start. */
  private band(): [string, string, boolean] | [] {
    const s = this._start, e = this._end;
    if (!this.range || !s) return [];
    if (e) return s <= e ? [s, e, false] : [e, s, false];
    const p = this.previewDate;
    if (p && p !== s) return p < s ? [p, s, true] : [s, p, true];
    return [s, s, false];
  }

  private renderDays(first: string, multi: boolean) {
    const loc = this.loc;
    const { y, m } = dateParts(first);
    const start = addDays(first, -((weekday(first) - this.weekStart + 7) % 7));
    const today = todayIso();
    const [lo, hi, preview] = this.band();
    const committed = this.range && !!this._end;
    const weeks = this.weekNumbers;
    const pickedWeek = this.weekMode && this._value ? weekValue(this._value) : "";
    const header = weeks ? [html`<div role="columnheader" class="week-head"><span aria-hidden="true">${this.tr("weekNumber")}</span><span class="sr-only">${this.tr("week")}</span></div>`] : [];
    for (let i = 0; i < 7; i++) {
      const d = utc(addDays(start, i));
      header.push(html`<div role="columnheader"><span aria-hidden="true">${loc.weekdayHead.format(d).replace(/\.$/, "")}</span><span class="sr-only">${loc.weekdayLong.format(d)}</span></div>`);
    }
    const last = daysIn(y, m);
    const rows = [];
    let day = start;
    for (let w = 0; w < 6; w++) {
      const cells = [];
      // The week number is the ISO week of the Thursday of the row; a row without a day of this month (several months) has none.
      if (weeks) {
        const thursday = addDays(day, (4 - this.weekStart + 7) % 7);
        const shown = !multi || [0, 1, 2, 3, 4, 5, 6].some((i) => dateParts(addDays(day, i)).m === m);
        const n = isoWeek(thursday);
        cells.push(shown ? html`<span role="rowheader" class="week-no" part="week"><span aria-hidden="true">${loc.num.format(n)}</span><span class="sr-only">${this.tr("weekNumberOf", { n: loc.num.format(n) })}</span></span>`
          : html`<span role="gridcell" class="week-no"></span>`);
      }
      for (let i = 0; i < 7; i++) {
        const { m: dm, d } = dateParts(day);
        if (multi && dm !== m) {
          // Several months: each day exists once, so the neighbours' days stay empty.
          cells.push(html`<div role="gridcell" class="blank"></div>`);
        } else {
          let label = loc.full.format(utc(day));
          let cls = dm !== m ? "muted" : "";
          let selected = this.multiple ? this.values.includes(day) : day === this._value && !this.range;
          if (this.weekMode) {
            const wk = weekValue(day);
            label += `, ${this.tr("weekNumberOf", { n: loc.num.format(isoWeek(day)) })}`;
            selected = wk === pickedWeek;
            // The picked week is one band from Monday to Sunday.
            if (selected) cls += i === 0 ? " range-start" : i === 6 ? " range-end" : " in-range";
          }
          if (lo && hi) {
            if (day === lo) cls += " range-start";
            if (day === hi) cls += " range-end";
            if (day > lo && day < hi) cls += " in-range";
            if (preview && day >= lo && day <= hi) cls += " preview";
            if (multi && d === 1) cls += " month-first";
            if (multi && d === last) cls += " month-last";
            selected = committed ? day >= lo && day <= hi : day === this._start;
            if (selected && day === lo) label += `, ${this.tr("rangeStartDate")}`;
            if (selected && day === hi && (committed || lo !== hi)) label += `, ${this.tr("rangeEndDate")}`;
          }
          const info = this.dayInfo?.(day);
          if (info) {
            label += `, ${info.label}`;
            this.marks.set(`${info.tone}|${info.label}`, info);
          }
          cells.push(this.renderCell(day, loc.num.format(d), label, {
            selected, current: day === today, disabled: !this.selectable(day), cls, mark: info?.tone,
          }));
        }
        day = addDays(day, 1);
      }
      rows.push(html`<div role="row">${cells}</div>`);
    }
    return html`<div role="row">${header}</div>${rows}`;
  }

  private monthInRange(y: number, m: number) {
    const min = validIso(this.min), max = validIso(this.max);
    return (!min || toIso(y, m, daysIn(y, m)) >= min) && (!max || toIso(y, m, 1) <= max);
  }

  private renderMonths() {
    const loc = this.loc;
    const { y } = dateParts(this.focusDate);
    const sel = this._value.slice(0, 7);
    const now = todayIso().slice(0, 7);
    const rows = [];
    for (let r = 0; r < 4; r++) {
      const cells = [];
      for (let c = 1; c <= 3; c++) {
        const mo = r * 3 + c;
        const key = `${pad(y, 4)}-${pad(mo)}`;
        cells.push(this.renderCell(key, loc.monthLong.format(utc(`${key}-01`)), undefined, {
          selected: key === sel, current: key === now, disabled: !this.monthInRange(y, mo),
        }));
      }
      rows.push(html`<div role="row">${cells}</div>`);
    }
    return rows;
  }

  private renderYears() {
    const { y } = dateParts(this.focusDate);
    const from = this.yearPageStart(y);
    const min = validIso(this.min), max = validIso(this.max);
    const sel = this._value ? dateParts(this._value).y : 0;
    const now = dateParts(todayIso()).y;
    const rows = [];
    for (let r = 0; r < 4; r++) {
      const cells = [];
      for (let c = 0; c < 3; c++) {
        const yr = from + r * 3 + c;
        const disabled = yr > 9999 || (!!min && yr < dateParts(min).y) || (!!max && yr > dateParts(max).y);
        cells.push(this.renderCell(String(yr), String(yr), undefined, { selected: yr === sel, current: yr === now, disabled }));
      }
      rows.push(html`<div role="row">${cells}</div>`);
    }
    return rows;
  }

  /** One month (or the month/year grid): its header and its grid. */
  private renderPage(first: string, index: number, count: number) {
    const view = this.view;
    const { y } = dateParts(this.focusDate);
    const from = this.yearPageStart(y);
    const heading = view === "days" ? this.loc.monthYear.format(utc(first))
      : view === "months" ? String(y) : `${from} – ${from + 11}`;
    const [prev, next] = view === "days" ? [this.tr("previousMonth"), this.tr("nextMonth")]
      : view === "months" ? [this.tr("previousYear"), this.tr("nextYear")]
      : [this.tr("previousYears"), this.tr("nextYears")];
    const hint = view === "years" ? undefined : this.tr("selectMonthYear");
    const off = this.disabled ? "-1" : undefined;
    const id = index ? `heading-${index}` : "heading";
    const space = html`<span class="nav-space" aria-hidden="true"></span>`;
    return html`<div class="page">
      <div class="header" part="header">
        ${index === 0 ? html`<button type="button" class="nav" part="nav" tabindex=${ifDefined(off)} aria-label=${prev} @click=${() => this.page(-1)}><bk-icon name="chevron-left"></bk-icon></button>` : space}
        <h2 class="title">${count === 1
          ? html`<button type="button" class="heading" part="heading" id=${id} tabindex=${ifDefined(off)} aria-pressed=${view === "days" ? "false" : "true"}
              aria-label=${hint ? `${heading}, ${hint}` : heading} @click=${this.onHeadingClick}>${heading}<bk-icon name="chevron-down"></bk-icon></button>`
          : html`<span class="heading text" part="heading" id=${id}>${heading}</span>`}</h2>
        ${index === count - 1 ? html`<button type="button" class="nav" part="nav" tabindex=${ifDefined(off)} aria-label=${next} @click=${() => this.page(1)}><bk-icon name="chevron-right"></bk-icon></button>` : space}
      </div>
      <div role="grid" part="grid" class=${view === "days" && this.weekNumbers ? "days weeks" : view} aria-labelledby=${id} aria-multiselectable=${ifDefined(this.multiple ? "true" : undefined)} aria-disabled=${ifDefined(this.disabled ? "true" : undefined)}
          @click=${this.onGridClick} @keydown=${this.onGridKeydown}>
        ${view === "days" ? this.renderDays(first, count > 1) : view === "months" ? this.renderMonths() : this.renderYears()}
      </div>
    </div>`;
  }

  render() {
    const n = this.view === "days" ? this.monthCount : 1;
    const pages = Array.from({ length: n }, (_, i) => addMonths(this.pageStart, i));
    const loc = this.loc;
    const { y } = dateParts(this.focusDate);
    const from = this.yearPageStart(y);
    const live = this.view === "months" ? String(y) : this.view === "years" ? `${from} – ${from + 11}`
      : n > 1 ? loc.monthYear.formatRange(utc(pages[0]), utc(pages[n - 1])) : loc.monthYear.format(utc(pages[0]));
    this.marks = new Map();
    const pageHtml = pages.map((first, i) => this.renderPage(first, i, n));
    const slide = this.slide;
    return html`<div class="layout">
        <div class="presets" part="presets" ?hidden=${!this.slots.has("presets")} @click=${this.onPresetClick}><slot name="presets"></slot></div>
        <div>
          <div class="pages ${slide ? `slide-${slide}` : ""}" @pointerover=${this.onPointerOver} @pointerleave=${this.onPointerLeave}
              @pointerdown=${this.onSwipeStart} @pointerup=${this.onSwipeEnd} @pointercancel=${this.onSwipeEnd}
              @animationend=${(e: AnimationEvent) => e.target === e.currentTarget && (this.slide = "")}>
            ${pageHtml}
          </div>
          ${this.legend && this.view === "days" && this.marks.size ? html`<ul class="legend" part="legend" aria-label=${this.tr("calendarLegend")}>${[...this.marks.values()].map((m) => html`<li><span class="mark ${m.tone}" part="mark" aria-hidden="true"></span>${m.label}</li>`)}</ul>` : nothing}
        </div>
      </div>
      <div class="sr-only" aria-live="polite">${live}</div>
      <div class="sr-only" aria-live="polite">${this.announcement}</div>`;
  }
}

define("bk-calendar", BkCalendar);

declare global {
  interface HTMLElementTagNameMap { "bk-calendar": BkCalendar; }
}
