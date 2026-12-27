import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import { LocalizeController, translate } from "../i18n.js";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
import "#bk/i18n/parts/en/components/bk-calendar.js";
import "#bk/i18n/parts/de/components/bk-calendar.js";
import "#bk/i18n/parts/load/components/bk-calendar.js";
const ISO_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const pad = (n, w = 2) => String(n).padStart(w, "0");
const toIso = (y, m, d) => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;
const isLeap = (y) => y % 4 === 0 && y % 100 !== 0 || y % 400 === 0;
const daysIn = (y, m) => m === 2 ? isLeap(y) ? 29 : 28 : [31, 0, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1];
function dateParts(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m, d };
}
function validIso(s) {
  const m = s ? ISO_RE.exec(s) : null;
  if (!m)
    return null;
  const y = +m[1], mo = +m[2], d = +m[3];
  return y >= 1 && mo >= 1 && mo <= 12 && d >= 1 && d <= daysIn(y, mo) ? s : null;
}
function utc(iso) {
  const { y, m, d } = dateParts(iso);
  const date = /* @__PURE__ */ new Date(0);
  date.setUTCFullYear(y, m - 1, d);
  return date;
}
function fromUtc(date) {
  return toIso(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate());
}
function addDays(iso, n) {
  const date = utc(iso);
  date.setUTCDate(date.getUTCDate() + n);
  return fromUtc(date);
}
function addMonths(iso, n) {
  const { y, m, d } = dateParts(iso);
  const total = y * 12 + (m - 1) + n;
  const ny = Math.floor(total / 12), nm = total % 12 + 1;
  if (ny < 1 || ny > 9999)
    return iso;
  return toIso(ny, nm, Math.min(d, daysIn(ny, nm)));
}
const weekday = (iso) => utc(iso).getUTCDay();
function isoWeek(iso) {
  const d = utc(iso);
  const thursday = new Date(d.getTime() + (4 - (d.getUTCDay() || 7)) * 864e5);
  const jan1 = Date.UTC(thursday.getUTCFullYear(), 0, 1);
  return Math.ceil(((thursday.getTime() - jan1) / 864e5 + 1) / 7);
}
function weekValue(iso) {
  const d = utc(iso);
  const thursday = fromUtc(new Date(d.getTime() + (4 - (d.getUTCDay() || 7)) * 864e5));
  return `${thursday.slice(0, 4)}-W${pad(isoWeek(iso))}`;
}
const WEEK_RE = /^(\d{4})-W(\d{2})$/;
const MONTH_RE = /^(\d{4})-(\d{2})$/;
function weekStartOf(value) {
  const m = value ? WEEK_RE.exec(value) : null;
  if (!m)
    return null;
  const y = +m[1], w = +m[2];
  if (y < 1 || w < 1)
    return null;
  const jan4 = toIso(y, 1, 4);
  const monday = addDays(jan4, 1 - (weekday(jan4) || 7) + (w - 1) * 7);
  return weekValue(monday) === value ? monday : null;
}
function validMonth(value) {
  const m = value ? MONTH_RE.exec(value) : null;
  return m && +m[1] >= 1 && +m[2] >= 1 && +m[2] <= 12 ? value : null;
}
function validWeek(value) {
  return weekStartOf(value) ? value : null;
}
function firstDayOf(value) {
  if (validIso(value))
    return value;
  if (validMonth(value))
    return `${value}-01`;
  return weekStartOf(value);
}
function todayIso() {
  const now = /* @__PURE__ */ new Date();
  return toIso(now.getFullYear(), now.getMonth() + 1, now.getDate());
}
const localeCache = /* @__PURE__ */ new Map();
function dateLocaleData(tag) {
  let data = localeCache.get(tag);
  if (data)
    return data;
  let locale = tag;
  try {
    locale = Intl.DateTimeFormat.supportedLocalesOf(tag)[0] ?? new Intl.DateTimeFormat().resolvedOptions().locale;
  } catch {
    locale = "en";
  }
  const opts = (o) => new Intl.DateTimeFormat(locale, { timeZone: "UTC", ...o });
  const numeric = opts({ year: "numeric", month: "2-digit", day: "2-digit" });
  const sample = numeric.formatToParts(Date.UTC(2033, 10, 22));
  const order = sample.filter((p) => p.type === "day" || p.type === "month" || p.type === "year").map((p) => p.type);
  const separator = sample.find((p) => p.type === "literal")?.value ?? "/";
  const loc = new Intl.Locale(locale);
  const firstDay = (loc.getWeekInfo?.() ?? loc.weekInfo)?.firstDay ?? 1;
  const weekdayShort = opts({ weekday: "short" });
  const longest = Math.max(...[7, 8, 9, 10, 11, 12, 13].map((d) => [...weekdayShort.format(Date.UTC(2024, 0, d)).replace(/\.$/, "")].length));
  data = {
    locale,
    numeric,
    order: order.length === 3 ? order : ["year", "month", "day"],
    separator,
    monthYear: opts({ month: "long", year: "numeric" }),
    monthLong: opts({ month: "long" }),
    num: new Intl.NumberFormat(locale, { useGrouping: false }),
    weekdayShort,
    weekdayHead: longest > 4 ? opts({ weekday: "narrow" }) : weekdayShort,
    weekdayLong: opts({ weekday: "long" }),
    full: opts({ dateStyle: "full" }),
    long: opts({ dateStyle: "long" }),
    firstDay: firstDay % 7
  };
  localeCache.set(tag, data);
  return data;
}
const FOCUSABLE = "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1']), bk-button";
class BkCalendar extends LitElement {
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
    values: { converter: { fromAttribute: (v) => v ? v.split(/[\s,]+/).filter(Boolean) : [] } },
    size: { reflect: true, useDefault: true },
    disabled: { type: Boolean, reflect: true },
    view: { state: true },
    focusDate: { state: true },
    pageStart: { state: true },
    previewDate: { state: true },
    announcement: { state: true },
    slide: { state: true }
  };
  _value = "";
  _start = "";
  _end = "";
  /** The marks in the months of the last render, by legend key (tone and label). */
  marks = /* @__PURE__ */ new Map();
  /** A finger or pen drag in progress: where it began. */
  swipe;
  focusPending = false;
  focusForced = false;
  focusOptions;
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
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
    if (!v)
      return "";
    return this.selection === "week" ? weekValue(v) : this.selection === "month" ? v.slice(0, 7) : v;
  }
  set value(v) {
    const old = this.value;
    const day = firstDayOf(v) ?? "";
    const moved = day !== this._value;
    this._value = day;
    if (day && moved && !this.range)
      this.focusDate = this.clamp(day);
    this.requestUpdate("value", old);
  }
  /** Range mode: the first day of the range, ISO `yyyy-mm-dd`, or "". */
  get startValue() {
    return this._start;
  }
  set startValue(v) {
    const old = this._start;
    this._start = validIso(v) ?? "";
    if (this._start && this._start !== old)
      this.focusDate = this.clamp(this._start);
    this.requestUpdate("startValue", old);
  }
  /** Range mode: the last day of the range, ISO `yyyy-mm-dd`, or "" while the end is open. */
  get endValue() {
    return this._end;
  }
  set endValue(v) {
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
  focus(options) {
    this.focusPending = true;
    this.focusForced = true;
    this.focusOptions = options;
    this.requestUpdate();
  }
  /** The focusable parts in Tab order (presets, header buttons, then the grid's Tab stop), for hosts that must not let Tab leave. */
  get tabStops() {
    const slot = this.renderRoot?.querySelector('slot[name="presets"]');
    const presets = (slot?.assignedElements({ flatten: true }) ?? []).flatMap((el) => [el, ...el.querySelectorAll(FOCUSABLE)]).filter((el) => el instanceof HTMLElement && el.matches(FOCUSABLE) && !el.matches(":disabled, [disabled]"));
    return [...presets, ...this.renderRoot?.querySelectorAll('.header button, .cell[tabindex="0"]') ?? []];
  }
  /* ---------- lifecycle ---------- */
  get monthCount() {
    return this.monthMode ? 1 : Math.max(1, Math.min(12, Math.floor(this.months) || 1));
  }
  /** Picks a whole week (`range` wins). */
  get weekMode() {
    return this.selection === "week" && !this.range;
  }
  /** Picks a month in the month grid (`range` wins). */
  get monthMode() {
    return this.selection === "month" && !this.range;
  }
  /** Multiple days mode (`range` wins). */
  get multiple() {
    return this.selection === "multiple" && !this.range;
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("values")) {
      const clean = [...new Set((this.values ?? []).map((v) => validIso(v)).filter((v) => !!v))].sort();
      if (clean.length !== this.values.length || clean.some((v, i) => v !== this.values[i]))
        this.values = clean;
      if (clean.length && this.multiple && !changed.get("values")?.length)
        this.focusDate = this.clamp(clean[0]);
    }
    const month = `${this.focusDate.slice(0, 7)}-01`;
    const n = this.monthCount;
    if (!this.pageStart || month < this.pageStart)
      this.pageStart = month;
    else if (month > addMonths(this.pageStart, n - 1))
      this.pageStart = addMonths(month, 1 - n);
    if (n > 1 && this.view !== "days")
      this.view = "days";
    if (this.monthMode && this.view === "days")
      this.view = "months";
  }
  updated(changed) {
    super.updated(changed);
    if (this.focusPending) {
      if (this.focusForced || this.matches(":focus-within"))
        this.renderRoot.querySelector('.cell[tabindex="0"]')?.focus(this.focusOptions);
      this.focusPending = false;
      this.focusForced = false;
      this.focusOptions = void 0;
    }
  }
  /* ---------- locale ---------- */
  get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }
  /** Translates a catalog key in `locale` when set, else in the inherited language. */
  tr(key, params) {
    return this.locale ? translate(this.locale, key, params) : this.i18n.t(key, params);
  }
  get weekStart() {
    if (this.weekMode)
      return 1;
    const f = this.firstDay;
    return typeof f === "number" && f >= 0 && f <= 7 ? f % 7 : this.loc.firstDay;
  }
  /* ---------- navigation ---------- */
  inRange(iso) {
    const min = validIso(this.min), max = validIso(this.max);
    return (!min || iso >= min) && (!max || iso <= max);
  }
  /** True when the day is in min/max and isDateDisabled does not refuse it. */
  selectable(iso) {
    return this.inRange(iso) && !this.isDateDisabled?.(iso);
  }
  clamp(iso) {
    const min = validIso(this.min), max = validIso(this.max);
    if (min && iso < min)
      return min;
    if (max && iso > max)
      return max;
    return iso;
  }
  moveFocus(iso) {
    this.focusDate = this.clamp(iso);
    this.focusPending = true;
  }
  /** True while a range has a start and waits for its end. */
  get pending() {
    return this.range && !!this._start && !this._end;
  }
  pick(iso) {
    if (this.disabled || !this.selectable(iso))
      return;
    this.moveFocus(iso);
    if (this.range) {
      const s = this._start;
      const [start, end] = !this.pending ? [iso, ""] : iso < s ? [iso, s] : [s, iso];
      this.applyRange(iso, start, end);
      return;
    }
    if (this.multiple) {
      const next = this.values.includes(iso) ? this.values.filter((v) => v !== iso) : [...this.values, iso].sort();
      if (!emitDetail(this, "select", { value: iso, values: next }, true))
        return;
      this.values = next;
      emit(this, "change");
      return;
    }
    this.commit(iso);
  }
  /** Single, week and month mode: fires select for the day, week or month of `day`, then sets the value and fires change. */
  commit(day) {
    const first = this.weekMode ? addDays(day, -((weekday(day) + 6) % 7)) : this.monthMode ? `${day.slice(0, 7)}-01` : day;
    const detail = { value: first };
    if (this.weekMode)
      Object.assign(detail, { value: weekValue(first), start: first, end: addDays(first, 6) });
    if (this.monthMode) {
      const { y, m } = dateParts(first);
      Object.assign(detail, { value: first.slice(0, 7), start: first, end: toIso(y, m, daysIn(y, m)) });
    }
    if (!emitDetail(this, "select", detail, true))
      return;
    const changed = first !== this._value;
    this.value = first;
    if (changed)
      emit(this, "change");
  }
  /** Range mode: fires select, then sets the range, announces it and fires change once it is complete. */
  applyRange(value, start, end) {
    if (!emitDetail(this, "select", { value, start, end }, true))
      return;
    const changed = start !== this._start || end !== this._end;
    const old = [this._start, this._end];
    this._start = start;
    this._end = end;
    this.requestUpdate("startValue", old[0]);
    this.requestUpdate("endValue", old[1]);
    this.previewDate = "";
    const long = this.loc.long;
    this.announcement = end ? this.tr("rangeChosen", { range: long.formatRange(utc(start), utc(end)) }) : this.tr("rangeStartChosen", { date: long.format(utc(start)) });
    if (changed && end)
      emit(this, "change");
  }
  onPresetClick(e) {
    if (this.disabled)
      return;
    const preset = e.composedPath().find((n) => n instanceof HTMLElement && n.matches("[data-start], [data-value]"));
    if (!preset || preset.matches(":disabled, [disabled]"))
      return;
    if (this.range) {
      const a = validIso(preset.dataset.start), b = validIso(preset.dataset.end) ?? a;
      if (!a || !b)
        return;
      const [start, end] = a <= b ? [a, b] : [b, a];
      this.applyRange(start, start, end);
      this.focusDate = this.clamp(start);
      this.pageStart = "";
    } else if (!this.multiple) {
      const v = firstDayOf(preset.dataset.value);
      if (v)
        this.commit(v);
    }
  }
  /** Shifts the visible page: a month, a year or twelve years depending on the view. */
  page(dir) {
    this.slide = dir === 1 ? "next" : "prev";
    if (this.view === "days") {
      this.pageStart = addMonths(this.pageStart, dir);
      this.focusDate = this.clamp(addMonths(this.focusDate, dir));
      return;
    }
    const months = this.view === "months" ? 12 : 144;
    this.focusDate = this.clamp(addMonths(this.focusDate, dir * months));
  }
  onHeadingClick() {
    this.view = this.view === "days" ? "months" : this.view === "months" ? "years" : this.monthMode ? "months" : "days";
    this.focusPending = true;
    this.focusForced = true;
  }
  onCellActivate(key) {
    if (this.view === "days")
      return this.pick(key);
    const { m, d } = dateParts(this.focusDate);
    this.focusForced = true;
    if (this.view === "months") {
      const [y, mo] = key.split("-").map(Number);
      if (this.monthMode) {
        if (this.disabled || !this.monthInRange(y, mo))
          return;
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
  onGridClick(e) {
    const cell = e.target.closest(".cell");
    if (!cell || cell.getAttribute("aria-disabled") === "true" || this.disabled)
      return;
    this.onCellActivate(cell.dataset.key);
  }
  onPointerOver(e) {
    if (!this.pending || this.disabled || this.view !== "days")
      return;
    const cell = e.target.closest(".cell");
    if (cell && cell.getAttribute("aria-disabled") !== "true")
      this.previewDate = cell.dataset.key;
  }
  onSwipeStart(e) {
    if (this.disabled || e.pointerType === "mouse" || !e.isPrimary)
      return;
    this.swipe = { id: e.pointerId, x: e.clientX, y: e.clientY };
  }
  onSwipeEnd(e) {
    const s = this.swipe;
    this.swipe = void 0;
    if (!s || s.id !== e.pointerId || e.type === "pointercancel")
      return;
    const dx = e.clientX - s.x, dy = e.clientY - s.y;
    const width = this.renderRoot.querySelector(".pages")?.getBoundingClientRect().width ?? 0;
    if (Math.abs(dx) < width / 5 || Math.abs(dx) < 2 * Math.abs(dy))
      return;
    const rtl = this.matches(":dir(rtl)");
    this.page(dx < 0 !== rtl ? 1 : -1);
  }
  onPointerLeave() {
    if (this.previewDate)
      this.previewDate = this.pending && this.matches(":focus-within") ? this.focusDate : "";
  }
  onGridKeydown(e) {
    if (this.disabled)
      return;
    const f = this.focusDate;
    const rtl = this.matches(":dir(rtl)") ? -1 : 1;
    const view = this.view;
    const { y, m } = dateParts(f);
    let next;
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
        const months = view === "days" ? e.shiftKey ? 12 : 1 : view === "months" ? 12 : 144;
        next = addMonths(f, dir * months);
        break;
      }
      case "Enter":
      case " ":
        e.preventDefault();
        if (this.inRange(f) || view !== "days")
          this.onCellActivate(this.cellKey(f));
        return;
      default:
        return;
    }
    e.preventDefault();
    this.moveFocus(next);
    this.focusForced = true;
    if (this.pending && view === "days")
      this.previewDate = this.focusDate;
  }
  cellKey(iso) {
    return this.view === "days" ? iso : this.view === "months" ? iso.slice(0, 7) : String(dateParts(iso).y);
  }
  yearPageStart(y) {
    return Math.max(1, Math.floor(y / 12) * 12);
  }
  /* ---------- rendering ---------- */
  renderCell(key, text, label, o) {
    const focused = !this.disabled && key === this.cellKey(this.focusDate);
    return html`<div role="gridcell" part="day" class="cell ${o.cls ?? ""}" data-key=${key}
        tabindex=${focused ? "0" : "-1"} aria-label=${ifDefined(label)} aria-selected=${o.selected ? "true" : "false"}
        aria-current=${ifDefined(o.current ? "date" : void 0)} aria-disabled=${ifDefined(o.disabled ? "true" : void 0)}><span aria-hidden=${ifDefined(label ? "true" : void 0)}>${text}</span>${o.mark ? html`<span class="mark ${o.mark}" part="mark" aria-hidden="true"></span>` : nothing}</div>`;
  }
  /** The range to draw: [low, high, preview?], or [] without a start. */
  band() {
    const s = this._start, e = this._end;
    if (!this.range || !s)
      return [];
    if (e)
      return s <= e ? [s, e, false] : [e, s, false];
    const p = this.previewDate;
    if (p && p !== s)
      return p < s ? [p, s, true] : [s, p, true];
    return [s, s, false];
  }
  renderDays(first, multi) {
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
      if (weeks) {
        const thursday = addDays(day, (4 - this.weekStart + 7) % 7);
        const shown = !multi || [0, 1, 2, 3, 4, 5, 6].some((i) => dateParts(addDays(day, i)).m === m);
        const n = isoWeek(thursday);
        cells.push(shown ? html`<span role="rowheader" class="week-no" part="week"><span aria-hidden="true">${loc.num.format(n)}</span><span class="sr-only">${this.tr("weekNumberOf", { n: loc.num.format(n) })}</span></span>` : html`<span role="gridcell" class="week-no"></span>`);
      }
      for (let i = 0; i < 7; i++) {
        const { m: dm, d } = dateParts(day);
        if (multi && dm !== m) {
          cells.push(html`<div role="gridcell" class="blank"></div>`);
        } else {
          let label = loc.full.format(utc(day));
          let cls = dm !== m ? "muted" : "";
          let selected = this.multiple ? this.values.includes(day) : day === this._value && !this.range;
          if (this.weekMode) {
            const wk = weekValue(day);
            label += `, ${this.tr("weekNumberOf", { n: loc.num.format(isoWeek(day)) })}`;
            selected = wk === pickedWeek;
            if (selected)
              cls += i === 0 ? " range-start" : i === 6 ? " range-end" : " in-range";
          }
          if (lo && hi) {
            if (day === lo)
              cls += " range-start";
            if (day === hi)
              cls += " range-end";
            if (day > lo && day < hi)
              cls += " in-range";
            if (preview && day >= lo && day <= hi)
              cls += " preview";
            if (multi && d === 1)
              cls += " month-first";
            if (multi && d === last)
              cls += " month-last";
            selected = committed ? day >= lo && day <= hi : day === this._start;
            if (selected && day === lo)
              label += `, ${this.tr("rangeStartDate")}`;
            if (selected && day === hi && (committed || lo !== hi))
              label += `, ${this.tr("rangeEndDate")}`;
          }
          const info = this.dayInfo?.(day);
          if (info) {
            label += `, ${info.label}`;
            this.marks.set(`${info.tone}|${info.label}`, info);
          }
          cells.push(this.renderCell(day, loc.num.format(d), label, {
            selected,
            current: day === today,
            disabled: !this.selectable(day),
            cls,
            mark: info?.tone
          }));
        }
        day = addDays(day, 1);
      }
      rows.push(html`<div role="row">${cells}</div>`);
    }
    return html`<div role="row">${header}</div>${rows}`;
  }
  monthInRange(y, m) {
    const min = validIso(this.min), max = validIso(this.max);
    return (!min || toIso(y, m, daysIn(y, m)) >= min) && (!max || toIso(y, m, 1) <= max);
  }
  renderMonths() {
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
        cells.push(this.renderCell(key, loc.monthLong.format(utc(`${key}-01`)), void 0, {
          selected: key === sel,
          current: key === now,
          disabled: !this.monthInRange(y, mo)
        }));
      }
      rows.push(html`<div role="row">${cells}</div>`);
    }
    return rows;
  }
  renderYears() {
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
        const disabled = yr > 9999 || !!min && yr < dateParts(min).y || !!max && yr > dateParts(max).y;
        cells.push(this.renderCell(String(yr), String(yr), void 0, { selected: yr === sel, current: yr === now, disabled }));
      }
      rows.push(html`<div role="row">${cells}</div>`);
    }
    return rows;
  }
  /** One month (or the month/year grid): its header and its grid. */
  renderPage(first, index, count) {
    const view = this.view;
    const { y } = dateParts(this.focusDate);
    const from = this.yearPageStart(y);
    const heading = view === "days" ? this.loc.monthYear.format(utc(first)) : view === "months" ? String(y) : `${from} \u2013 ${from + 11}`;
    const [prev, next] = view === "days" ? [this.tr("previousMonth"), this.tr("nextMonth")] : view === "months" ? [this.tr("previousYear"), this.tr("nextYear")] : [this.tr("previousYears"), this.tr("nextYears")];
    const hint = view === "years" ? void 0 : this.tr("selectMonthYear");
    const off = this.disabled ? "-1" : void 0;
    const id = index ? `heading-${index}` : "heading";
    const space = html`<span class="nav-space" aria-hidden="true"></span>`;
    return html`<div class="page">
      <div class="header" part="header">
        ${index === 0 ? html`<button type="button" class="nav" part="nav" tabindex=${ifDefined(off)} aria-label=${prev} @click=${() => this.page(-1)}><bk-icon name="chevron-left"></bk-icon></button>` : space}
        <h2 class="title">${count === 1 ? html`<button type="button" class="heading" part="heading" id=${id} tabindex=${ifDefined(off)} aria-pressed=${view === "days" ? "false" : "true"}
              aria-label=${hint ? `${heading}, ${hint}` : heading} @click=${this.onHeadingClick}>${heading}<bk-icon name="chevron-down"></bk-icon></button>` : html`<span class="heading text" part="heading" id=${id}>${heading}</span>`}</h2>
        ${index === count - 1 ? html`<button type="button" class="nav" part="nav" tabindex=${ifDefined(off)} aria-label=${next} @click=${() => this.page(1)}><bk-icon name="chevron-right"></bk-icon></button>` : space}
      </div>
      <div role="grid" part="grid" class=${view === "days" && this.weekNumbers ? "days weeks" : view} aria-labelledby=${id} aria-multiselectable=${ifDefined(this.multiple ? "true" : void 0)} aria-disabled=${ifDefined(this.disabled ? "true" : void 0)}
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
    const live = this.view === "months" ? String(y) : this.view === "years" ? `${from} \u2013 ${from + 11}` : n > 1 ? loc.monthYear.formatRange(utc(pages[0]), utc(pages[n - 1])) : loc.monthYear.format(utc(pages[0]));
    this.marks = /* @__PURE__ */ new Map();
    const pageHtml = pages.map((first, i) => this.renderPage(first, i, n));
    const slide = this.slide;
    return html`<div class="layout">
        <div class="presets" part="presets" ?hidden=${!this.slots.has("presets")} @click=${this.onPresetClick}><slot name="presets"></slot></div>
        <div>
          <div class="pages ${slide ? `slide-${slide}` : ""}" @pointerover=${this.onPointerOver} @pointerleave=${this.onPointerLeave}
              @pointerdown=${this.onSwipeStart} @pointerup=${this.onSwipeEnd} @pointercancel=${this.onSwipeEnd}
              @animationend=${(e) => e.target === e.currentTarget && (this.slide = "")}>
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
export {
  BkCalendar,
  addDays,
  addMonths,
  dateLocaleData,
  dateParts,
  daysIn,
  firstDayOf,
  fromUtc,
  isoWeek,
  toIso,
  todayIso,
  utc,
  validIso,
  validMonth,
  validWeek,
  weekStartOf,
  weekValue
};
//# sourceMappingURL=bk-calendar.js.map
