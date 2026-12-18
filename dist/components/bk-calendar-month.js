import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { anchorPopover, popupOffset } from "../internal/anchor.js";
import { base, popupSurface, srOnly } from "../internal/styles.js";
import { mutationObserver } from "../internal/server.js";
import { announce } from "../internal/announcer.js";
import { scrollParents } from "../internal/drag.js";
import { EventDrag, arrowStep, isDrop, isPickUp, pickUpKeys } from "../internal/event-move.js";
import { dayNumber, eventMinutes, shiftEventTime, wallClock } from "../internal/event-time.js";
import { addDays, addMonths, dateLocaleData, dateParts, daysIn, utc, validIso } from "./bk-calendar.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
import "#bk/i18n/parts/en/components/bk-calendar-month.js";
import "#bk/i18n/parts/de/components/bk-calendar-month.js";
import "#bk/i18n/parts/load/components/bk-calendar-month.js";
const formats = /* @__PURE__ */ new Map();
function format(locale, key, options) {
  const id = `${locale}|${key}`;
  let f = formats.get(id);
  if (!f)
    formats.set(id, f = new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }));
  return f;
}
function lanes(bars) {
  const sorted = [...bars].sort((a, b) => a.from - b.from || b.to - b.from - (a.to - a.from) || Number(b.ev.allDay) - Number(a.ev.allDay) || a.ev.s - b.ev.s);
  const ends = [];
  return sorted.map((bar) => {
    let lane = ends.findIndex((end) => end < bar.from);
    if (lane < 0)
      lane = ends.length;
    ends[lane] = bar.to;
    return { ...bar, lane };
  });
}
class BkCalendarMonth extends LitElement {
  static properties = {
    value: { noAccessor: true },
    maxEvents: { type: Number, attribute: "max-events" },
    firstDay: { type: Number, attribute: "first-day" },
    locale: {},
    timeZone: { attribute: "time-zone" },
    movable: { type: Boolean, reflect: true },
    uncontrolled: { type: Boolean, reflect: true },
    childEvents: { state: true },
    moving: { state: true },
    focusDay: { state: true },
    sel: { state: true },
    moreDay: { state: true },
    tick: { state: true }
  };
  _value = "";
  anchor = "";
  drag;
  suppressClick = false;
  /** The Tab stop before a pointer press moved the focus. */
  tabBeforePress = "";
  focusPending = false;
  popupPending = false;
  returnFocus = false;
  stopAnchor;
  timer;
  observer = mutationObserver(() => this.childEvents = this.readEvents());
  i18n = new LocalizeController(this);
  /** The event under a press, until the drag starts. */
  pressed;
  dragger = new EventDrag({
    dragStart: (x, y) => this.dragStart(x, y),
    dragMove: (x, y) => this.dragMove(x, y),
    dragEnd: (commit) => this.finishMove(commit)
  }, () => scrollParents(this));
  constructor() {
    super();
    this.maxEvents = 3;
    this.movable = false;
    this.uncontrolled = false;
    this.childEvents = [];
    this.focusDay = "";
    this.moreDay = "";
    this.tick = Date.now();
  }
  /** Today in `time-zone`. */
  get today() {
    return wallClock(this.tick, this.timeZone).date;
  }
  /** A day of the shown month, ISO `yyyy-mm-dd`. Default: today. */
  get value() {
    return this._value || this.today;
  }
  set value(v) {
    const old = this._value;
    this._value = validIso(v) ?? "";
    this.focusDay = "";
    this.sel = void 0;
    this.anchor = "";
    this.requestUpdate("value", old);
  }
  readEvents() {
    return [...this.children].filter((el) => el.localName === "bk-calendar-event");
  }
  connectedCallback() {
    super.connectedCallback();
    this.childEvents = this.readEvents();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
    this.timer = setInterval(() => this.tick = Date.now(), 6e4);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    clearInterval(this.timer);
    this.stopAnchor?.();
    this.stopAnchor = void 0;
    this.dragger.cancel();
    this.moving = void 0;
  }
  static styles = [base, srOnly, popupSurface, css`
    :host {
      display: block; color: var(--bk-text); font-size: var(--bk-type-body);
      --_bk-calendar-month-head-h: var(--bk-calendar-month-head-height, var(--bk-control-sm));
      --_bk-calendar-month-num: var(--bk-calendar-month-number-size, var(--bk-control-sm));
      --_bk-calendar-month-pad: var(--bk-calendar-month-day-padding, var(--bk-space-1));
      --_bk-calendar-month-bar: var(--bk-calendar-month-event-height, var(--bk-target-min));
      --_bk-calendar-month-gap: var(--bk-calendar-month-event-gap, var(--bk-space-0));
      --_bk-calendar-month-inset: var(--bk-calendar-month-event-inset, var(--bk-space-1));
      --_bk-calendar-month-line: var(--bk-calendar-month-line, var(--bk-line));
    }
    slot { display: none; }
    .root {
      container-type: inline-size;
      /* The height of a day: the number, then the rows of bars. The root sets the number of rows (max-events), so the sum is here. */
      --_bk-calendar-month-day-h: calc(2 * var(--_bk-calendar-month-pad) + var(--_bk-calendar-month-num)
        + var(--_bk-calendar-month-rows, 3) * (var(--_bk-calendar-month-bar) + var(--_bk-calendar-month-gap)) + var(--_bk-calendar-month-gap));
    }
    .header { display: flex; align-items: center; gap: var(--bk-space-1); margin-block-end: var(--bk-space-2); }
    .title { flex: 1; margin: 0; font: inherit; font-size: var(--bk-calendar-month-title-size, var(--bk-text-md)); font-weight: var(--bk-weight-semibold); }
    :host(:dir(rtl)) .nav-flip { scale: -1 1; }
    .frame { position: relative; }
    .grid { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); }
    .row, [role="rowgroup"] { display: contents; }
    .head {
      box-sizing: border-box; block-size: var(--_bk-calendar-month-head-h); display: grid; place-items: center;
      font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); color: var(--bk-calendar-month-weekday-color, var(--bk-text-muted));
      text-transform: capitalize;
    }
    .day {
      position: relative; box-sizing: border-box; block-size: var(--_bk-calendar-month-day-h); min-inline-size: 0; padding: var(--_bk-calendar-month-pad);
      border-block-start: var(--bk-border-width) solid var(--_bk-calendar-month-line); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
    }
    .row > .day + .day { border-inline-start: var(--bk-border-width) solid var(--_bk-calendar-month-line); }
    @media (hover: hover) { .day:hover { background: var(--bk-hover); } }
    .day:active { background: var(--bk-pressed); }
    .day[aria-selected="true"] { background: var(--bk-calendar-month-selected-bg, var(--bk-selected)); }
    .day:focus { outline: none; }
    .day:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .num {
      display: inline-grid; place-items: center; min-inline-size: var(--_bk-calendar-month-num); block-size: var(--_bk-calendar-month-num);
      padding-inline: var(--bk-space-1); border-radius: var(--bk-radius-full); font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium);
      font-variant-numeric: tabular-nums; line-height: var(--bk-line-height-tight);
    }
    .day.muted .num { color: var(--bk-calendar-month-muted-fg, var(--bk-text-muted)); font-weight: var(--bk-weight-regular); }
    .day[aria-current="date"] .num {
      background: var(--bk-calendar-month-today-bg, var(--bk-accent-solid)); color: var(--bk-calendar-month-today-fg, var(--bk-on-accent)); font-weight: var(--bk-weight-semibold);
    }
    .dots { display: none; gap: var(--bk-space-0); justify-content: center; padding-block-start: var(--bk-space-0); }
    .dot {
      flex: none; inline-size: var(--bk-calendar-month-dot-size, var(--bk-space-1-5)); block-size: var(--bk-calendar-month-dot-size, var(--bk-space-1-5));
      border-radius: var(--bk-radius-full); background: var(--_bk-calendar-month-tone-line);
    }

    /* The bars: a layer over the weeks with the same rows and columns (week view: the same idea). */
    .events {
      position: absolute; inset-inline: 0; inset-block-start: var(--_bk-calendar-month-head-h); display: grid; pointer-events: none;
      grid-template-columns: repeat(7, minmax(0, 1fr)); grid-template-rows: repeat(var(--_bk-calendar-month-weeks), var(--_bk-calendar-month-day-h));
    }
    .event, .more {
      position: relative; align-self: start; box-sizing: border-box; block-size: var(--_bk-calendar-month-bar); min-inline-size: 0; pointer-events: auto;
      margin-block-start: calc(var(--_bk-calendar-month-pad) + var(--_bk-calendar-month-num) + var(--_bk-calendar-month-gap)
        + var(--_bk-calendar-month-lane, 0) * (var(--_bk-calendar-month-bar) + var(--_bk-calendar-month-gap)));
      margin-inline: var(--_bk-calendar-month-inset);
      font: inherit; font-size: var(--bk-calendar-event-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight); cursor: pointer;
    }
    .event {
      display: flex; align-items: center; gap: var(--bk-space-1); padding: 0 var(--bk-calendar-event-padding, var(--bk-space-1-5)); text-align: start;
      border-radius: var(--bk-calendar-event-radius, var(--bk-radius-sm));
      background: var(--bk-calendar-event-bg, var(--_bk-calendar-month-tone-bg)); color: var(--bk-calendar-event-fg, var(--_bk-calendar-month-tone-fg));
      border: var(--bk-border-width) solid var(--bk-calendar-event-border, var(--_bk-calendar-month-tone-line));
    }
    .event.before { border-start-start-radius: 0; border-end-start-radius: 0; border-inline-start-style: dashed; margin-inline-start: 0; }
    .event.after { border-start-end-radius: 0; border-end-end-radius: 0; border-inline-end-style: dashed; margin-inline-end: 0; }
    .tone {
      --_bk-calendar-month-tone-bg: var(--bk-accent-soft); --_bk-calendar-month-tone-fg: var(--bk-accent-text); --_bk-calendar-month-tone-line: var(--bk-accent-solid);
    }
    .tone.neutral { --_bk-calendar-month-tone-bg: var(--bk-neutral-soft); --_bk-calendar-month-tone-fg: var(--bk-neutral-text); --_bk-calendar-month-tone-line: var(--bk-neutral-solid); }
    .tone.info { --_bk-calendar-month-tone-bg: var(--bk-info-soft); --_bk-calendar-month-tone-fg: var(--bk-info-text); --_bk-calendar-month-tone-line: var(--bk-info-solid); }
    .tone.success { --_bk-calendar-month-tone-bg: var(--bk-success-soft); --_bk-calendar-month-tone-fg: var(--bk-success-text); --_bk-calendar-month-tone-line: var(--bk-success-solid); }
    .tone.warning { --_bk-calendar-month-tone-bg: var(--bk-warning-soft); --_bk-calendar-month-tone-fg: var(--bk-warning-text); --_bk-calendar-month-tone-line: var(--bk-warning-solid); }
    .tone.danger { --_bk-calendar-month-tone-bg: var(--bk-danger-soft); --_bk-calendar-month-tone-fg: var(--bk-danger-text); --_bk-calendar-month-tone-line: var(--bk-danger-solid); }
    .tone.attention { --_bk-calendar-month-tone-bg: var(--bk-attention-soft); --_bk-calendar-month-tone-fg: var(--bk-attention-text); --_bk-calendar-month-tone-line: var(--bk-attention-solid); }
    .event-title { flex: 0 1 auto; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .event-time { flex: none; font-variant-numeric: tabular-nums; }
    .event[aria-disabled="true"], .item[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (hover: hover) { .event:not([aria-disabled="true"]):hover { background: linear-gradient(var(--bk-hover) 0 0) var(--bk-calendar-event-bg, var(--_bk-calendar-month-tone-bg)); } }
    .more {
      display: flex; align-items: center; padding: 0 var(--bk-calendar-event-padding, var(--bk-space-1-5)); border: 0; border-radius: var(--bk-calendar-event-radius, var(--bk-radius-sm));
      background: none; color: var(--bk-text-muted); font-weight: var(--bk-weight-medium); white-space: nowrap; overflow: hidden;
    }
    @media (hover: hover) { .more:hover { background: var(--bk-hover); color: var(--bk-text); } }
    .more:active, .event:not([aria-disabled="true"]):active { background: var(--bk-pressed); }
    .event:focus, .more:focus, .item:focus { outline: none; }
    .event.movable { -webkit-touch-callout: none; touch-action: manipulation; }
    /*
     * The moved event stays in place, dimmed: muted text that keeps 4.5:1 and a dashed frame. No opacity: it takes the
     * text below the contrast minimum. The preview bar has the colours of the event, a dashed frame and a shadow.
     */
    .event.dragging {
      background: none; color: var(--bk-calendar-month-event-dragging-fg, var(--bk-text-muted));
      border-style: dashed; border-color: var(--bk-calendar-month-event-dragging-border, var(--bk-line-strong));
    }
    .previews .event { pointer-events: none; cursor: inherit; }
    .event.preview {
      outline: var(--bk-focus-width) dashed var(--bk-calendar-month-preview-border, var(--bk-accent-solid)); outline-offset: calc(-1 * var(--bk-focus-width));
      box-shadow: var(--bk-calendar-month-preview-shadow, var(--bk-layer-raised-shadow));
    }
    .root.dragging, .root.dragging .event { cursor: grabbing; }
    .event:focus-visible, .more:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); z-index: 1; }

    /* The events of one day as a list: in the popup and under the grid on a narrow container. */
    .list-title { margin: 0; padding: var(--bk-space-1) var(--bk-space-2); font: inherit; font-size: var(--bk-text-sm); font-weight: var(--bk-weight-semibold); }
    .items { margin: 0; padding: 0; list-style: none; }
    .item {
      display: flex; align-items: center; gap: var(--bk-space-2); inline-size: 100%; min-block-size: var(--bk-target-min); margin: 0;
      padding: var(--bk-row-pad) var(--bk-space-2); border: 0; border-radius: var(--bk-row-radius, var(--bk-radius-sm)); background: none;
      color: inherit; font: inherit; font-size: var(--bk-text-sm); text-align: start; cursor: pointer;
    }
    @media (hover: hover) { .item:not([aria-disabled="true"]):hover { background: var(--bk-hover); } }
    .item:not([aria-disabled="true"]):active { background: var(--bk-pressed); }
    .item:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .item .dot { flex: none; }
    .item-title { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .item-time { flex: none; color: var(--bk-text-muted); font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; }
    .empty { margin: 0; padding: var(--bk-row-pad) var(--bk-space-2); color: var(--bk-text-muted); font-size: var(--bk-text-sm); }
    [popover] {
      --_bk-popup-bg: var(--bk-calendar-month-popup-bg); --_bk-popup-border: var(--bk-calendar-month-popup-border);
      --_bk-popup-radius: var(--bk-calendar-month-popup-radius); --_bk-popup-shadow: var(--bk-calendar-month-popup-shadow);
      --_bk-popup-padding: var(--bk-calendar-month-popup-padding, var(--bk-space-2));
      inline-size: max-content; min-inline-size: var(--bk-popup-width-sm); max-inline-size: var(--bk-popup-width-md); font-size: var(--bk-type-body);
    }
    .agenda { display: none; margin-block-start: var(--bk-space-2); border-block-start: var(--bk-border-width) solid var(--_bk-calendar-month-line); padding-block-start: var(--bk-space-1); }

    /* A narrow container: dots in the days and a list of the focused day instead of bars. */
    @container (max-width: 36rem) {
      .day { block-size: var(--bk-calendar-month-compact-height, var(--bk-control-lg)); display: flex; flex-direction: column; align-items: center; }
      .dots { display: flex; }
      .events { display: none; }
      .agenda { display: block; }
    }

    @media (forced-colors: active) {
      .day[aria-selected="true"] { background: Highlight; forced-color-adjust: none; color: HighlightText; }
      .day[aria-current="date"] .num { forced-color-adjust: none; background: CanvasText; color: Canvas; }
      .event { forced-color-adjust: none; border-color: CanvasText; background: Canvas; color: CanvasText; }
      .dot { forced-color-adjust: none; background: CanvasText; }
      .day:focus-visible, .event:focus-visible, .more:focus-visible, .item:focus-visible { outline: 2px solid Highlight; }
      .event.dragging { color: GrayText; border-color: GrayText; }
      .event.preview { outline-color: Highlight; }
    }
  `];
  /* ---------- model ---------- */
  get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }
  get weekStart() {
    const f = this.firstDay;
    return typeof f === "number" && f >= 0 && f <= 7 ? f % 7 : this.loc.firstDay;
  }
  get rows() {
    return Math.max(1, Math.min(10, Math.floor(this.maxEvents) || 3));
  }
  /** The days of the grid, ISO: whole weeks from the week of the first day to the week of the last day. */
  get dayList() {
    const { y, m } = dateParts(this.value);
    const first = `${this.value.slice(0, 7)}-01`;
    const offset = (utc(first).getUTCDay() - this.weekStart + 7) % 7;
    const weeks = Math.ceil((offset + daysIn(y, m)) / 7);
    const start = addDays(first, -offset);
    return Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
  }
  /** The day that has the Tab stop: the last place of the user, else `value`. */
  get tabDay() {
    return this.focusDay || this.value;
  }
  /** The events with their minutes and days; events that do not parse are left out. */
  get events() {
    const out = [];
    for (const [index, event] of this.childEvents.entries()) {
      const startDay = validIso(event.start), endDay = validIso(event.end);
      const allDay = !!startDay;
      const s = startDay ? dayNumber(startDay) * 1440 : eventMinutes(event.start, this.timeZone);
      let e = allDay ? (endDay ? dayNumber(endDay) + 1 : s / 1440 + 1) * 1440 : eventMinutes(event.end, this.timeZone);
      if (!Number.isFinite(s))
        continue;
      if (!Number.isFinite(e) || e === s)
        e = s + 1;
      if (e < s)
        continue;
      out.push({ event, index, title: event.textContent?.trim() ?? "", s, e, first: Math.floor(s / 1440), last: Math.floor((e - 1) / 1440), allDay });
    }
    return out.sort((a, b) => a.first - b.first || Number(b.allDay) - Number(a.allDay) || b.last - b.first - (a.last - a.first) || a.s - b.s);
  }
  /** The bars of each week row, the bars that fit and the number of hidden events of each day. */
  layout(days, events) {
    const max = this.rows;
    const out = [];
    for (let w = 0; w < days.length / 7; w++) {
      const d0 = dayNumber(days[w * 7]);
      const inRow = events.filter((ev) => ev.first <= d0 + 6 && ev.last >= d0);
      const bars = lanes(inRow.map((ev) => ({ ev, from: Math.max(0, ev.first - d0), to: Math.min(6, ev.last - d0), before: ev.first < d0, after: ev.last > d0 + 6 })));
      const counts = [0, 1, 2, 3, 4, 5, 6].map((i) => bars.filter((b) => b.from <= i && b.to >= i).length);
      const limit = counts.map((c) => c > max ? max - 1 : max);
      const shown = bars.filter((b) => {
        for (let i = b.from; i <= b.to; i++)
          if (b.lane >= limit[i])
            return false;
        return true;
      });
      const more = counts.map((c, i) => c - shown.filter((b) => b.from <= i && b.to >= i).length);
      const perDay = [0, 1, 2, 3, 4, 5, 6].map((i) => inRow.filter((ev) => ev.first <= d0 + i && ev.last >= d0 + i));
      out.push({ all: bars, shown, more, perDay });
    }
    return out;
  }
  /** The time of an event for a bar: the start time of a timed event that starts on this day, else nothing. */
  startTime(ev) {
    return ev.allDay ? "" : format(this.loc.locale, "time", { hour: "numeric", minute: "2-digit" }).format(ev.s * 6e4);
  }
  /** The time of an event in a list ("09:00–09:30", "All day"). */
  timeText(ev) {
    if (ev.allDay)
      return this.i18n.t("allDay");
    const loc = this.loc.locale;
    if (ev.first === ev.last)
      return format(loc, "time", { hour: "numeric", minute: "2-digit" }).formatRange(ev.s * 6e4, ev.e * 6e4);
    return format(loc, "span", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).formatRange(ev.s * 6e4, ev.e * 6e4);
  }
  /**
   * The accessible name of an event. It starts with the visible text (WCAG 2.5.3), then names the days and the time.
   * `shown` is the visible time of a bar; a row of the list (`list`) shows the title and the time.
   */
  eventLabel(ev, shown = "", list = false) {
    const loc = this.loc;
    if (ev.allDay) {
      const when = ev.first === ev.last ? loc.full.format(ev.s * 6e4) : loc.long.formatRange(ev.s * 6e4, ev.last * 864e5);
      return list ? `${ev.title} ${this.i18n.t("allDay")}, ${when}` : `${ev.title}, ${when}, ${this.i18n.t("allDay")}`;
    }
    const range = format(loc.locale, "when", { dateStyle: "long", timeStyle: "short" }).formatRange(ev.s * 6e4, ev.e * 6e4);
    if (list)
      return ev.first === ev.last ? `${ev.title} ${this.timeText(ev)}, ${loc.full.format(ev.s * 6e4)}` : `${ev.title} ${this.timeText(ev)}`;
    return shown ? `${shown} ${ev.title}, ${range}` : `${ev.title}, ${range}`;
  }
  /* ---------- navigation ---------- */
  /** Moves `value` and fires change. */
  show(day) {
    this.value = day;
    emit(this, "change");
  }
  move(dir) {
    this.show(addMonths(this.tabDay, dir));
  }
  goToday() {
    this.show(wallClock(Date.now(), this.timeZone).date);
  }
  /** Focuses the day that has the Tab stop. */
  focus(options) {
    this.renderRoot?.querySelector('.day[tabindex="0"]')?.focus(options);
  }
  updated(changed) {
    super.updated(changed);
    if (this.focusPending) {
      this.focusPending = false;
      this.focus();
    }
    if (this.popupPending) {
      this.popupPending = false;
      this.openPopup();
    }
  }
  /* ---------- choosing ---------- */
  choose(a, b) {
    const [from, to] = a <= b ? [a, b] : [b, a];
    if (emitDetail(this, "select", { start: `${from}T00:00`, end: `${addDays(to, 1)}T00:00` }, true))
      this.sel = { from, to };
    this.anchor = "";
  }
  /** Moves the Tab stop to a day; a day outside the grid shows its month. */
  moveTo(day) {
    if (!this.dayList.includes(day)) {
      const sel = this.sel, anchor = this.anchor;
      this.show(day);
      this.sel = sel;
      this.anchor = anchor;
    }
    this.focusDay = day;
    this.focusPending = true;
  }
  onKeydown(e) {
    const cell = e.target.closest?.(".day");
    if (!cell)
      return;
    const day = cell.dataset.day;
    const rtl = this.matches(":dir(rtl)") ? -1 : 1;
    const offset = (utc(day).getUTCDay() - this.weekStart + 7) % 7;
    const { y, m } = dateParts(this.value);
    let next;
    switch (e.key) {
      case "ArrowLeft":
        next = addDays(day, -rtl);
        break;
      case "ArrowRight":
        next = addDays(day, rtl);
        break;
      case "ArrowUp":
        next = addDays(day, -7);
        break;
      case "ArrowDown":
        next = addDays(day, 7);
        break;
      case "Home":
        next = e.ctrlKey ? `${this.value.slice(0, 7)}-01` : addDays(day, -offset);
        break;
      case "End":
        next = e.ctrlKey ? `${this.value.slice(0, 7)}-${daysIn(y, m)}` : addDays(day, 6 - offset);
        break;
      case "PageUp":
      case "PageDown": {
        e.preventDefault();
        const to = addMonths(day, (e.key === "PageDown" ? 1 : -1) * (e.shiftKey ? 12 : 1));
        this.show(to);
        this.focusDay = to;
        this.focusPending = true;
        return;
      }
      case "Escape":
        if (this.sel || this.anchor) {
          e.preventDefault();
          e.stopPropagation();
          this.sel = void 0;
          this.anchor = "";
        }
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        if (this.anchor && this.sel)
          this.choose(this.sel.from, this.sel.to);
        else
          this.choose(day, day);
        return;
      default:
        return;
    }
    e.preventDefault();
    if (e.shiftKey && e.key.startsWith("Arrow")) {
      if (!this.anchor)
        this.anchor = day;
      this.sel = this.anchor <= next ? { from: this.anchor, to: next } : { from: next, to: this.anchor };
    } else {
      this.anchor = "";
    }
    this.moveTo(next);
  }
  dayOf(e) {
    return e.target.closest?.(".day")?.dataset.day;
  }
  onPointerDown(e) {
    this.tabBeforePress = this.tabDay;
    if (e.button !== 0 || e.pointerType === "touch")
      return;
    const day = this.dayOf(e);
    if (day)
      this.drag = { day, moved: false };
  }
  onPointerOver(e) {
    const drag = this.drag;
    const day = this.dayOf(e);
    if (!drag || !day)
      return;
    if (day !== drag.day)
      drag.moved = true;
    if (drag.moved)
      this.sel = drag.day <= day ? { from: drag.day, to: day } : { from: day, to: drag.day };
  }
  onPointerUp() {
    const drag = this.drag;
    this.drag = void 0;
    if (!drag?.moved || !this.sel)
      return;
    this.suppressClick = true;
    this.focusDay = drag.day === this.sel.from ? this.sel.to : this.sel.from;
    this.choose(this.sel.from, this.sel.to);
  }
  /** True while the container is narrow: the list of the focused day shows instead of the bars. */
  get compact() {
    const agenda = this.renderRoot?.querySelector(".agenda");
    return !!agenda && getComputedStyle(agenda).display !== "none";
  }
  onClick(e) {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    const day = this.dayOf(e);
    if (!day)
      return;
    const before = this.tabBeforePress || this.tabDay;
    this.tabBeforePress = "";
    this.focusDay = day;
    if (this.compact && before !== day && !e.shiftKey)
      return;
    this.choose(e.shiftKey ? before : day, day);
  }
  onDayFocus(e) {
    const day = this.dayOf(e);
    if (day && day !== this.focusDay)
      this.focusDay = day;
  }
  onEventClick(ev) {
    if (ev.event.disabled)
      return;
    if (this.moreDay)
      this.popup?.hidePopover();
    emitDetail(this, "select", { start: ev.event.start, end: ev.event.end, event: ev.event }, true);
  }
  /* ---------- moving an event ---------- */
  /** Whether the user can move an event: `movable`, and the event is not `fixed` or `disabled`. */
  canMove(event) {
    return this.movable && !event.disabled && !event.fixed;
  }
  /** The event of a bar. */
  eventOf(target) {
    const bar = target?.closest?.(".event[data-event]");
    return bar ? this.events.find((ev) => ev.index === +bar.dataset.event) : void 0;
  }
  /** The day (day number) under a point, or NaN. A layout read: only during a drag. */
  dayAt(x, y) {
    const cell = this.shadowRoot?.elementsFromPoint(x, y).find((el) => el.matches(".day"));
    return cell ? dayNumber(cell.dataset.day) : NaN;
  }
  /** The days of a move, limited so that the event keeps at least one day in the grid. */
  clampDays(ev, days) {
    const list = this.dayList;
    return Math.max(dayNumber(list[0]) - ev.last, Math.min(dayNumber(list[list.length - 1]) - ev.first, days));
  }
  /** The event after a move by `days`. */
  shifted(ev, days) {
    return { ...ev, s: ev.s + days * 1440, e: ev.e + days * 1440, first: ev.first + days, last: ev.last + days };
  }
  /** The days and the time of an event, for the announcements of a move. */
  whenText(ev) {
    const loc = this.loc;
    if (ev.allDay)
      return ev.first === ev.last ? loc.full.format(ev.s * 6e4) : loc.long.formatRange(ev.s * 6e4, ev.last * 864e5);
    return format(loc.locale, "when", { dateStyle: "long", timeStyle: "short" }).formatRange(ev.s * 6e4, ev.e * 6e4);
  }
  onBarPointerDown(e) {
    if (!this.movable || this.moving || this.dragger.busy)
      return;
    const ev = this.eventOf(e.target);
    if (!ev || !this.canMove(ev.event))
      return;
    this.pressed = ev;
    this.dragger.press(e);
  }
  dragStart(x, y) {
    const ev = this.pressed;
    if (!ev)
      return;
    const grab = this.dayAt(x, y);
    this.moving = { ev, days: 0, mode: "pointer", grab: Number.isFinite(grab) ? grab : ev.first };
  }
  dragMove(x, y) {
    const m = this.moving;
    const day = this.dayAt(x, y);
    if (m?.mode !== "pointer" || !Number.isFinite(day))
      return;
    const days = this.clampDays(m.ev, day - m.grab);
    if (days !== m.days)
      this.moving = { ...m, days };
  }
  onBarKeydown(e) {
    const m = this.moving;
    if (m?.mode === "keys") {
      this.keyStep(e, m);
      return;
    }
    if (m || !this.movable || !isPickUp(e))
      return;
    const ev = this.eventOf(e.target);
    if (!ev || !this.canMove(ev.event))
      return;
    e.preventDefault();
    this.moving = { ev, days: 0, mode: "keys", grab: ev.first };
    announce(this.i18n.t("calendarMovePickedUp", { item: ev.title }), { source: this });
  }
  /** A key while an event is picked up: the arrow keys choose the days, Enter drops, Escape and Tab cancel. */
  keyStep(e, m) {
    if (e.key === "Tab") {
      this.finishMove(false);
      return;
    }
    e.preventDefault();
    e.stopPropagation();
    if (e.key === "Escape") {
      this.finishMove(false);
      return;
    }
    if (isDrop(e)) {
      if (e.key === " ")
        e.target?.addEventListener("keyup", (k) => k.preventDefault(), { once: true });
      this.finishMove(true);
      return;
    }
    const step = arrowStep(e, this.matches(":dir(rtl)"));
    if (!step)
      return;
    const days = this.clampDays(m.ev, m.days + step.x + 7 * step.y);
    if (days === m.days)
      return;
    this.moving = { ...m, days };
    announce(this.i18n.t("calendarMoveTarget", { item: m.ev.title, when: this.whenText(this.shifted(m.ev, days)) }), { source: this });
  }
  /** The focus leaves the event during a keyboard move: cancel. */
  onBarFocusOut() {
    if (this.moving?.mode === "keys")
      this.finishMove(false);
  }
  /** Ends a move. With `commit`, a drop on other days fires `move` and, with `uncontrolled`, sets the new times. */
  finishMove(commit) {
    const m = this.moving;
    this.pressed = void 0;
    if (!m)
      return;
    this.moving = void 0;
    const { ev } = m;
    const event = ev.event;
    const keyboard = m.mode === "keys";
    const cancelled = () => {
      if (keyboard)
        announce(this.i18n.t("calendarMoveCancelled", { item: ev.title }), { source: this });
    };
    if (!commit || !m.days) {
      cancelled();
      return;
    }
    const delta = m.days * 1440, zone = this.timeZone;
    const detail = {
      event,
      start: shiftEventTime(event.start, delta, zone),
      end: shiftEventTime(event.end, delta, zone),
      oldStart: event.start,
      oldEnd: event.end
    };
    const hadFocus = !!this.shadowRoot?.activeElement?.matches(".event");
    if (!emitDetail(this, "move", detail, true)) {
      cancelled();
      return;
    }
    announce(this.i18n.t("calendarMoved", { item: ev.title, when: this.whenText(this.shifted(ev, m.days)) }), { source: this });
    if (this.uncontrolled) {
      event.setAttribute("start", detail.start);
      if (detail.end)
        event.setAttribute("end", detail.end);
    }
    if (keyboard || hadFocus) {
      requestAnimationFrame(async () => {
        await this.updateComplete;
        const bar = this.renderRoot.querySelector(`.event[data-event="${this.childEvents.indexOf(event)}"]`);
        if (bar && this.shadowRoot.activeElement !== bar)
          bar.focus(keyboard ? {} : { preventScroll: true, focusVisible: false });
      });
    }
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (changed.has("movable") && !this.movable && this.moving) {
      this.dragger.cancel();
      this.moving = void 0;
    }
  }
  /* ---------- the popup of a day ---------- */
  get popup() {
    return this.renderRoot?.querySelector("[popover]") ?? null;
  }
  onMoreClick(day) {
    if (this.moreDay === day && this.popup?.matches(":popover-open")) {
      this.popup.hidePopover();
      return;
    }
    this.moreDay = day;
    this.popupPending = true;
  }
  openPopup() {
    const pop = this.popup;
    const button = this.renderRoot.querySelector(`.more[data-day="${this.moreDay}"]`);
    if (!pop || !button)
      return;
    if (!pop.matches(":popover-open"))
      pop.showPopover();
    this.stopAnchor?.();
    this.stopAnchor = anchorPopover(pop, button, { placement: "bottom-start", offset: popupOffset(pop) });
    pop.querySelector(".item")?.focus();
  }
  /** Before the popup closes: the focus goes back to the button that opened it, if the focus is in the popup. */
  onPopupBeforeToggle(e) {
    if (e.newState === "closed")
      this.returnFocus = !!this.popup?.matches(":focus-within");
  }
  onPopupToggle(e) {
    if (e.newState !== "closed")
      return;
    this.stopAnchor?.();
    this.stopAnchor = void 0;
    const day = this.moreDay;
    this.moreDay = "";
    if (this.returnFocus)
      this.renderRoot.querySelector(`.more[data-day="${day}"]`)?.focus();
    this.returnFocus = false;
  }
  /* ---------- rendering ---------- */
  renderItems(events) {
    if (!events.length)
      return html`<p class="empty">${this.i18n.t("noEvents")}</p>`;
    return html`<ul class="items">${events.map((ev) => html`<li>
      <button type="button" part="event" class="item tone ${ev.event.tone}" aria-disabled=${ifDefined(ev.event.disabled ? "true" : void 0)}
          aria-label=${this.eventLabel(ev, "", true)} @click=${() => this.onEventClick(ev)}>
        <span class="dot" aria-hidden="true"></span><span class="item-title">${ev.title}</span> <span class="item-time">${this.timeText(ev)}</span>
      </button></li>`)}</ul>`;
  }
  renderBars(weeks, days) {
    const items = [];
    const moving = this.moving?.ev.event;
    const instructions = this.movable ? this.i18n.t("calendarMonthMoveInstructions", { keys: pickUpKeys(this.i18n.locale) }) : "";
    for (let w = 0; w < weeks.length; w++) {
      const { shown, more } = weeks[w];
      const byDay = [...shown].sort((a, b) => a.from - b.from || a.lane - b.lane);
      for (let i = 0; i < 7; i++) {
        for (const bar of byDay.filter((b) => b.from === i)) {
          const ev = bar.ev;
          const time = !bar.before && ev.first === ev.last ? this.startTime(ev) : "";
          const movable = this.canMove(ev.event);
          items.push(html`<button type="button" part="event" data-event=${ev.index}
              class="event tone ${ev.event.tone}${bar.before ? " before" : ""}${bar.after ? " after" : ""}${movable ? " movable" : ""}${ev.event === moving ? " dragging" : ""}"
              aria-disabled=${ifDefined(ev.event.disabled ? "true" : void 0)} aria-label=${this.eventLabel(ev, time)}
              aria-description=${ifDefined(movable ? instructions : void 0)} @click=${() => this.onEventClick(ev)}
              style=${styleMap({ gridRow: String(w + 1), gridColumn: `${bar.from + 1} / span ${bar.to - bar.from + 1}`, "--_bk-calendar-month-lane": String(bar.lane) })}>
            ${time ? html`<span class="event-time" aria-hidden="true">${time}</span> ` : nothing}<span class="event-title" aria-hidden="true">${ev.title}</span>
          </button>`);
        }
        if (more[i] > 0) {
          const day = days[w * 7 + i];
          items.push(html`<button type="button" part="more" class="more" data-day=${day} aria-haspopup="dialog" aria-controls="popup"
              aria-expanded=${this.moreDay === day ? "true" : "false"} aria-label=${this.i18n.t("eventsMoreLabel", { count: more[i], date: this.loc.full.format(utc(day)) })}
              @click=${() => this.onMoreClick(day)}
              style=${styleMap({ gridRow: String(w + 1), gridColumn: String(i + 1), "--_bk-calendar-month-lane": String(this.rows - 1) })}>
            ${this.i18n.t("eventsMore", { count: more[i] })}</button>`);
        }
      }
    }
    return html`<div class="events" @pointerdown=${this.onBarPointerDown} @keydown=${this.onBarKeydown} @focusout=${this.onBarFocusOut}>${items}</div>`;
  }
  /** The preview of a move: the bars of the event at the new days, in the lanes that it gets there. */
  renderPreview(days, events) {
    const m = this.moving;
    if (!m)
      return nothing;
    const moved = this.shifted(m.ev, m.days);
    const weeks = this.layout(days, events.map((ev) => ev.event === m.ev.event ? moved : ev));
    const last = this.rows - 1;
    return html`<div class="events previews" aria-hidden="true">${weeks.flatMap(({ all }, w) => all.filter((b) => b.ev === moved).map((bar) => {
      const time = !bar.before && moved.first === moved.last ? this.startTime(moved) : "";
      return html`<div part="preview" class="event preview tone ${moved.event.tone}${bar.before ? " before" : ""}${bar.after ? " after" : ""}"
          style=${styleMap({ gridRow: String(w + 1), gridColumn: `${bar.from + 1} / span ${bar.to - bar.from + 1}`, "--_bk-calendar-month-lane": String(Math.min(bar.lane, last)) })}>
        ${time ? html`<span class="event-time">${time}</span> ` : nothing}<span class="event-title">${moved.title}</span>
      </div>`;
    }))}</div>`;
  }
  render() {
    const loc = this.loc;
    const days = this.dayList;
    const today = this.today;
    const month = this.value.slice(0, 7);
    const tab = days.includes(this.tabDay) ? this.tabDay : this.value;
    const sel = this.sel;
    const events = this.events;
    const weeks = this.layout(days, events);
    const perDay = (day) => weeks[Math.floor(days.indexOf(day) / 7)]?.perDay[days.indexOf(day) % 7] ?? [];
    const title = loc.monthYear.format(utc(`${month}-01`));
    const n = days.length / 7;
    const more = this.moreDay;
    return html`<div class="root${this.moving?.mode === "pointer" ? " dragging" : ""}" style=${styleMap({ "--_bk-calendar-month-rows": String(this.rows), "--_bk-calendar-month-weeks": String(n) })}>
      <div class="header" part="header">
        <h2 class="title" part="title" id="title" aria-live="polite">${title}</h2>
        <bk-button part="nav" class="nav-flip" variant="ghost" icon="chevron-left" label=${this.i18n.t("previousMonth")} @click=${() => this.move(-1)}></bk-button>
        <bk-button part="nav" variant="ghost" @click=${this.goToday}>${this.i18n.t("today")}</bk-button>
        <bk-button part="nav" class="nav-flip" variant="ghost" icon="chevron-right" label=${this.i18n.t("nextMonth")} @click=${() => this.move(1)}></bk-button>
      </div>
      <div class="frame">
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-multiselectable="true"
            @keydown=${this.onKeydown} @click=${this.onClick} @focusin=${this.onDayFocus}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => this.drag = void 0}>
          <div class="row" role="row">
            ${days.slice(0, 7).map((day) => html`<span class="head" part="weekday" role="columnheader">
              <span aria-hidden="true">${loc.weekdayShort.format(utc(day)).replace(/\.$/, "")}</span><span class="sr-only">${loc.weekdayLong.format(utc(day))}</span>
            </span>`)}
          </div>
          <div role="rowgroup">
            ${Array.from({ length: n }, (_, w) => html`<div class="row" role="row">
              ${days.slice(w * 7, w * 7 + 7).map((day, i) => {
      const list = weeks[w].perDay[i];
      const count = list.length;
      const chosen = !!sel && day >= sel.from && day <= sel.to;
      const label = `${loc.full.format(utc(day))}${count ? `, ${this.i18n.t("eventCount", { count })}` : ""}`;
      return html`<div class="day${day.slice(0, 7) !== month ? " muted" : ""}" part="day" role="gridcell" data-day=${day}
                    tabindex=${day === tab ? "0" : "-1"} aria-selected=${chosen ? "true" : "false"} aria-current=${ifDefined(day === today ? "date" : void 0)}
                    aria-label=${label}>
                  <span class="num" part="number" aria-hidden="true">${loc.num.format(+day.slice(8))}</span>
                  ${count ? html`<span class="dots" aria-hidden="true">${list.slice(0, 3).map((ev) => html`<span class="dot tone ${ev.event.tone}"></span>`)}</span>` : nothing}
                </div>`;
    })}
            </div>`)}
          </div>
        </div>
        ${this.renderBars(weeks, days)}
        ${this.renderPreview(days, events)}
      </div>
      <section class="agenda" part="agenda" aria-labelledby="agenda-title">
        <h3 class="list-title" id="agenda-title">${loc.full.format(utc(tab))}</h3>
        ${this.renderItems(perDay(tab))}
      </section>
      <div popover="auto" part="popup" id="popup" role="dialog" aria-labelledby="popup-title" @beforetoggle=${this.onPopupBeforeToggle} @toggle=${this.onPopupToggle}>
        ${more ? html`<h3 class="list-title" id="popup-title">${loc.full.format(utc(more))}</h3>${this.renderItems(perDay(more))}` : nothing}
      </div>
    </div>
    <slot></slot>`;
  }
}
define("bk-calendar-month", BkCalendarMonth);
export {
  BkCalendarMonth
};
//# sourceMappingURL=bk-calendar-month.js.map
