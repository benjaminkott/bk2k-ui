import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit, emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import { addDays, dateLocaleData, utc, validIso } from "./bk-calendar.js";
import { dayNumber, eventMinutes, shiftEventTime, stampOf, wallClock } from "../internal/event-time.js";
import { announce } from "../internal/announcer.js";
import { scrollParents } from "../internal/drag.js";
import { EventDrag, arrowStep, isDrop, isPickUp, pickUpKeys } from "../internal/event-move.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import { mutationObserver } from "../internal/server.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
import "#bk/i18n/parts/en/components/bk-calendar-week.js";
import "#bk/i18n/parts/de/components/bk-calendar-week.js";
import "#bk/i18n/parts/load/components/bk-calendar-week.js";
function layout(segs) {
  const sorted = [...segs].sort((a, b) => a.from - b.from || b.to - a.to);
  const out = [];
  let cluster = [];
  let laneEnds = [];
  let clusterEnd = -Infinity;
  const flush = () => {
    for (const s of cluster)
      s.lanes = laneEnds.length;
    out.push(...cluster);
    cluster = [];
    laneEnds = [];
  };
  for (const s of sorted) {
    if (s.from >= clusterEnd) {
      flush();
      clusterEnd = -Infinity;
    }
    let lane = laneEnds.findIndex((end) => end <= s.from);
    if (lane < 0)
      lane = laneEnds.length;
    laneEnds[lane] = s.to;
    clusterEnd = Math.max(clusterEnd, s.to);
    cluster.push({ ...s, lane, lanes: 1 });
  }
  flush();
  return out;
}
const timeFormats = /* @__PURE__ */ new Map();
function timeFormat(locale) {
  let f = timeFormats.get(locale);
  if (!f)
    timeFormats.set(locale, f = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }));
  return f;
}
const clock = (locale, minutes) => timeFormat(locale).format(Date.UTC(2e3, 0, 1, 0, minutes));
const whenFormats = /* @__PURE__ */ new Map();
function whenText(locale, start, end) {
  let f = whenFormats.get(locale);
  if (!f)
    whenFormats.set(locale, f = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short", timeZone: "UTC" }));
  return f.formatRange(start * 6e4, end * 6e4);
}
const hourLabel = (locale, hour) => new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" }).format(Date.UTC(2e3, 0, 1, hour));
class BkCalendarWeek extends LitElement {
  static properties = {
    value: { noAccessor: true },
    days: { type: Number },
    startHour: { type: Number, attribute: "start-hour" },
    endHour: { type: Number, attribute: "end-hour" },
    step: { type: Number },
    firstDay: { type: Number, attribute: "first-day" },
    locale: {},
    timeZone: { attribute: "time-zone" },
    movable: { type: Boolean, reflect: true },
    uncontrolled: { type: Boolean, reflect: true },
    childEvents: { state: true },
    moving: { state: true },
    pos: { state: true },
    sel: { state: true },
    tick: { state: true }
  };
  _value = "";
  anchor = -1;
  drag;
  suppressClick = false;
  focusPending = false;
  timer;
  observer = mutationObserver(() => this.childEvents = this.readEvents());
  i18n = new LocalizeController(this);
  /** The press on an event, until the drag starts. */
  pressed;
  dragger = new EventDrag({
    dragStart: (x, y) => this.dragStart(x, y),
    dragMove: (x, y) => this.dragMove(x, y),
    dragEnd: (commit) => this.finishMove(commit)
  }, () => {
    const scroll = this.renderRoot.querySelector(".scroll");
    return scroll ? [scroll, ...scrollParents(scroll)] : scrollParents(this);
  });
  constructor() {
    super();
    this.days = 7;
    this.movable = false;
    this.uncontrolled = false;
    this.startHour = 8;
    this.endHour = 18;
    this.step = 30;
    this.childEvents = [];
    this.tick = Date.now();
  }
  /** Today and the minute of the day in `time-zone`. */
  get clock() {
    return wallClock(this.tick, this.timeZone);
  }
  /** Minutes (wall clock) of an event time; one with an offset is converted to `time-zone`. */
  minutes(value) {
    return eventMinutes(value, this.timeZone);
  }
  /** A day of the shown week, ISO `yyyy-mm-dd`. Default: today. */
  get value() {
    return this._value || this.clock.date;
  }
  set value(v) {
    const old = this._value;
    this._value = validIso(v) ?? "";
    this.pos = void 0;
    this.sel = void 0;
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
    this.dragger.cancel();
    this.moving = void 0;
  }
  static styles = [base, srOnly, css`
    :host {
      display: block; color: var(--bk-text); font-size: var(--bk-type-body);
      /* The heights grow with the text of the user. At the root font size of 16px they are the space steps. */
      --_bk-calendar-week-slot: var(--bk-calendar-week-slot-height, calc(var(--bk-space-8) + 32 * (var(--bk-text-px) - 1px)));
      --_bk-calendar-week-time-w: var(--bk-calendar-week-time-width, var(--bk-space-16));
      --_bk-calendar-week-head-h: var(--bk-calendar-week-head-height, calc(var(--bk-space-12) + 48 * (var(--bk-text-px) - 1px)));
      --_bk-calendar-week-ev-gap: var(--bk-calendar-event-gap, 0px);
      --_bk-calendar-week-day-w: var(--bk-calendar-week-day-width, calc(3 * var(--bk-space-8)));
      --_bk-calendar-week-line: var(--bk-calendar-week-line, var(--bk-line));
    }
    slot { display: none; }
    .header { display: flex; align-items: center; gap: var(--bk-space-1); margin-block-end: var(--bk-space-2); }
    .title { flex: 1; margin: 0; font: inherit; font-size: var(--bk-calendar-week-title-size, var(--bk-text-md)); font-weight: var(--bk-weight-semibold); }
    .scroll { overflow: auto; max-block-size: var(--bk-calendar-week-max-height, none); overscroll-behavior: contain; }
    /* The frame is as wide as the grid at its minimum, so the events layer (inset 0 of the frame) covers the same columns as the grid lines. */
    .frame { position: relative; min-inline-size: calc(var(--_bk-calendar-week-time-w) + var(--_bk-calendar-week-days) * var(--_bk-calendar-week-day-w)); }
    .grid {
      display: grid; grid-template-columns: var(--_bk-calendar-week-time-w) repeat(var(--_bk-calendar-week-days), minmax(var(--_bk-calendar-week-day-w), 1fr));
    }
    .row, [role="rowgroup"] { display: contents; }
    .head-cell {
      position: sticky; inset-block-start: 0; z-index: 2; box-sizing: border-box; block-size: var(--_bk-calendar-week-head-h); display: grid; place-content: center; justify-items: center;
      background: var(--bk-layer-base-bg, var(--bk-surface)); border-block-end: var(--bk-border-width) solid var(--_bk-calendar-week-line);
      font-size: var(--bk-text-sm); font-weight: var(--bk-weight-medium); color: var(--bk-calendar-week-time-color, var(--bk-text-muted));
    }
    .head-cell .num { font-size: var(--bk-text-lg); font-weight: var(--bk-weight-semibold); color: var(--bk-text); font-variant-numeric: tabular-nums; }
    .head-cell[aria-current="date"] .num { color: var(--bk-accent-text); }
    .time {
      box-sizing: border-box; block-size: var(--_bk-calendar-week-slot); padding-inline: var(--bk-space-2); text-align: end; font-size: var(--bk-text-xs);
      color: var(--bk-calendar-week-time-color, var(--bk-text-muted)); font-variant-numeric: tabular-nums;
      border-block-start: var(--bk-border-width) solid transparent; line-height: 1; padding-block-start: var(--bk-space-1);
    }
    .time.hour { border-block-start-color: transparent; }
    .cell {
      box-sizing: border-box; block-size: var(--_bk-calendar-week-slot); cursor: pointer; user-select: none; -webkit-tap-highlight-color: transparent;
      border-inline-start: var(--bk-border-width) solid var(--_bk-calendar-week-line); border-block-start: var(--bk-border-width) solid transparent;
    }
    .cell.hour { border-block-start-color: var(--_bk-calendar-week-line); }
    .cell.today { background: var(--bk-calendar-week-today-bg, var(--bk-layer-sunken-bg)); }
    @media (hover: hover) { .cell:hover { background: var(--bk-hover); } }
    .cell:active { background: var(--bk-pressed); }
    .cell[aria-selected="true"] { background: var(--bk-calendar-week-selected-bg, var(--bk-selected)); }
    .cell:focus { outline: none; }
    .cell:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .events {
      position: absolute; inset-inline: var(--_bk-calendar-week-time-w) 0; inset-block: var(--_bk-calendar-week-head-h) 0; display: grid;
      grid-template-columns: repeat(var(--_bk-calendar-week-days), minmax(0, 1fr)); pointer-events: none;
    }
    .lane { position: relative; min-inline-size: 0; }
    .event {
      /* A short event is still a target of --bk-target-min: it can reach into the next slot. */
      position: absolute; box-sizing: border-box; min-block-size: var(--bk-target-min); margin: 0; padding: var(--bk-calendar-event-padding, var(--bk-space-1-5));
      display: flex; flex-direction: column; align-items: flex-start; gap: 0; overflow: hidden; text-align: start; cursor: pointer; pointer-events: auto;
      font: inherit; font-size: var(--bk-calendar-event-font-size, var(--bk-text-xs)); line-height: var(--bk-line-height-tight);
      border-radius: var(--bk-calendar-event-radius, var(--bk-radius-sm));
      background: var(--bk-calendar-event-bg, var(--_bk-calendar-week-ev-bg)); color: var(--bk-calendar-event-fg, var(--_bk-calendar-week-ev-fg));
      border: var(--bk-border-width) solid var(--bk-calendar-event-border, var(--_bk-calendar-week-ev-line));
      --_bk-calendar-week-ev-bg: var(--bk-accent-soft); --_bk-calendar-week-ev-fg: var(--bk-accent-text); --_bk-calendar-week-ev-line: var(--bk-accent-solid);
    }
    .event.neutral { --_bk-calendar-week-ev-bg: var(--bk-neutral-soft); --_bk-calendar-week-ev-fg: var(--bk-neutral-text); --_bk-calendar-week-ev-line: var(--bk-neutral-solid); }
    .event.info { --_bk-calendar-week-ev-bg: var(--bk-info-soft); --_bk-calendar-week-ev-fg: var(--bk-info-text); --_bk-calendar-week-ev-line: var(--bk-info-solid); }
    .event.success { --_bk-calendar-week-ev-bg: var(--bk-success-soft); --_bk-calendar-week-ev-fg: var(--bk-success-text); --_bk-calendar-week-ev-line: var(--bk-success-solid); }
    .event.warning { --_bk-calendar-week-ev-bg: var(--bk-warning-soft); --_bk-calendar-week-ev-fg: var(--bk-warning-text); --_bk-calendar-week-ev-line: var(--bk-warning-solid); }
    .event.danger { --_bk-calendar-week-ev-bg: var(--bk-danger-soft); --_bk-calendar-week-ev-fg: var(--bk-danger-text); --_bk-calendar-week-ev-line: var(--bk-danger-solid); }
    .event.attention { --_bk-calendar-week-ev-bg: var(--bk-attention-soft); --_bk-calendar-week-ev-fg: var(--bk-attention-text); --_bk-calendar-week-ev-line: var(--bk-attention-solid); }
    .event[aria-disabled="true"] { opacity: var(--bk-disabled-opacity); cursor: not-allowed; }
    @media (hover: hover) { .event:not([aria-disabled="true"]):hover { background: linear-gradient(var(--bk-hover) 0 0) var(--bk-calendar-event-bg, var(--_bk-calendar-week-ev-bg)); } }
    .event:focus { outline: none; }
    .event:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); z-index: 1; }
    .event.movable { -webkit-touch-callout: none; touch-action: manipulation; }
    .resize { position: absolute; inset-inline: 0; inset-block-end: 0; block-size: var(--bk-calendar-week-resize-height, var(--bk-space-1-5)); cursor: ns-resize; }
    /*
     * The moved event stays in place, dimmed: muted text that keeps 4.5:1 and a dashed frame. No opacity: it takes the
     * text below the contrast minimum. The preview block has the colours of the event, a dashed frame and a shadow.
     */
    .event.dragging {
      background: none; color: var(--bk-calendar-week-event-dragging-fg, var(--bk-text-muted));
      border-style: dashed; border-color: var(--bk-calendar-week-event-dragging-border, var(--bk-line-strong));
    }
    .previews .event { pointer-events: none; cursor: inherit; }
    .event.preview {
      inset-inline: 0;
      outline: var(--bk-focus-width) dashed var(--bk-calendar-week-preview-border, var(--bk-accent-solid)); outline-offset: calc(-1 * var(--bk-focus-width));
      box-shadow: var(--bk-calendar-week-preview-shadow, var(--bk-layer-raised-shadow));
    }
    .frame.dragging, .frame.dragging .event { cursor: grabbing; }
    .frame.resizing, .frame.resizing .event { cursor: ns-resize; }
    .event.short { flex-direction: row; align-items: center; gap: var(--bk-space-1-5); }
    .event.short .event-title { flex: 0 0 auto; }
    .event.short .event-time { flex: 0 1 auto; min-inline-size: 0; }
    .event-title { font-weight: var(--bk-weight-medium); overflow: hidden; text-overflow: ellipsis; max-inline-size: 100%; white-space: nowrap; }
    .event-time { overflow: hidden; text-overflow: ellipsis; max-inline-size: 100%; white-space: nowrap; font-variant-numeric: tabular-nums; }
    .now {
      position: absolute; inset-inline: 0; block-size: 0; border-block-start: var(--bk-border-width) solid var(--bk-calendar-week-now, var(--bk-danger-solid)); pointer-events: none; z-index: 1;
    }
    .now::before {
      content: ""; position: absolute; inset-inline-start: 0; inset-block-start: 0; translate: -50% -50%; inline-size: var(--bk-space-2); block-size: var(--bk-space-2);
      border-radius: 50%; background: var(--bk-calendar-week-now, var(--bk-danger-solid));
    }
    :host(:dir(rtl)) .now::before { translate: 50% -50%; }
    :host(:dir(rtl)) .nav-prev bk-button, :host(:dir(rtl)) .nav-next bk-button { scale: -1 1; }
    @media (forced-colors: active) {
      .cell[aria-selected="true"] { background: Highlight; forced-color-adjust: none; }
      .event { border-color: CanvasText; forced-color-adjust: none; background: Canvas; color: CanvasText; }
      .now { border-color: Highlight; }
      .cell:focus-visible, .event:focus-visible { outline: 2px solid Highlight; }
      .event.dragging { color: GrayText; border-color: GrayText; }
      .event.preview { outline-color: Highlight; }
    }
  `];
  /* ---------- model ---------- */
  get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }
  get dayCount() {
    return Math.max(1, Math.min(7, Math.floor(this.days) || 7));
  }
  get from() {
    return Math.max(0, Math.min(23, Math.floor(this.startHour) || 0));
  }
  get to() {
    return Math.max(this.from + 1, Math.min(24, Math.floor(this.endHour) || 24));
  }
  get slotMinutes() {
    return Math.max(5, Math.min(60, Math.floor(this.step) || 30));
  }
  get slotCount() {
    return Math.max(1, Math.floor((this.to - this.from) * 60 / this.slotMinutes));
  }
  /** The days of the grid, ISO. */
  get dayList() {
    const n = this.dayCount;
    const start = this.value;
    let first = start;
    if (n === 7) {
      const weekday = utc(start).getUTCDay();
      const ws = this.firstDay !== void 0 && this.firstDay >= 0 && this.firstDay <= 7 ? this.firstDay % 7 : this.loc.firstDay;
      first = addDays(start, -((weekday - ws + 7) % 7));
    }
    return Array.from({ length: n }, (_, i) => addDays(first, i));
  }
  /** The minute of the day at which a slot starts. */
  slotStart(s) {
    return this.from * 60 + s * this.slotMinutes;
  }
  move(dir) {
    this.value = addDays(this.value, dir * this.dayCount);
    this.focusPending = false;
    emit(this, "change");
  }
  goToday() {
    this.value = wallClock(Date.now(), this.timeZone).date;
    emit(this, "change");
  }
  /** The slot that has the Tab stop: the last place of the user, otherwise the day of today in view (otherwise the first day) at the current slot (otherwise the first slot). */
  get tabPos() {
    if (this.pos)
      return this.pos;
    const days = this.dayList;
    const { date, minute } = this.clock;
    const today = days.indexOf(date);
    const slot = Math.floor((minute - this.from * 60) / this.slotMinutes);
    return { d: Math.max(0, today), s: today >= 0 && slot >= 0 && slot < this.slotCount ? slot : 0 };
  }
  /** The cell at a place. */
  cellAt(d, s) {
    return this.renderRoot?.querySelector(`.cell[data-d="${d}"][data-s="${s}"]`) ?? null;
  }
  /** Focuses the slot that has the Tab stop. */
  focus(options) {
    const { d, s } = this.tabPos;
    this.cellAt(d, s)?.focus(options);
  }
  updated(changed) {
    super.updated(changed);
    if (this.focusPending) {
      this.focusPending = false;
      this.focus();
    }
  }
  /* ---------- choosing ---------- */
  rangeOf(d, from, to) {
    const base2 = dayNumber(this.dayList[d]) * 1440;
    return { start: stampOf(base2 + this.slotStart(Math.min(from, to))), end: stampOf(base2 + this.slotStart(Math.max(from, to)) + this.slotMinutes) };
  }
  choose(d, from, to) {
    const [a, b] = from <= to ? [from, to] : [to, from];
    if (emitDetail(this, "select", this.rangeOf(d, a, b), true))
      this.sel = { d, from: a, to: b };
    this.anchor = -1;
  }
  onCellKeydown(e, d, s) {
    const rtl = this.matches(":dir(rtl)") ? -1 : 1;
    const days = this.dayCount, slots = this.slotCount;
    let nd = d, ns = s;
    switch (e.key) {
      case "ArrowLeft":
        nd = d - rtl;
        break;
      case "ArrowRight":
        nd = d + rtl;
        break;
      case "ArrowUp":
        ns = s - 1;
        break;
      case "ArrowDown":
        ns = s + 1;
        break;
      case "Home":
        nd = 0;
        if (e.ctrlKey)
          ns = 0;
        break;
      case "End":
        nd = days - 1;
        if (e.ctrlKey)
          ns = slots - 1;
        break;
      case "PageUp":
        e.preventDefault();
        this.move(-1);
        return;
      case "PageDown":
        e.preventDefault();
        this.move(1);
        return;
      case "Escape":
        if (this.sel || this.anchor >= 0) {
          e.preventDefault();
          e.stopPropagation();
          this.sel = void 0;
          this.anchor = -1;
        }
        return;
      case "Enter":
      case " ": {
        e.preventDefault();
        const range = this.anchor >= 0 && this.sel?.d === d ? this.sel : void 0;
        this.choose(d, range ? range.from : s, range ? range.to : s);
        return;
      }
      default:
        return;
    }
    e.preventDefault();
    nd = Math.max(0, Math.min(days - 1, nd));
    ns = Math.max(0, Math.min(slots - 1, ns));
    if (e.shiftKey && (e.key === "ArrowUp" || e.key === "ArrowDown")) {
      if (this.anchor < 0)
        this.anchor = s;
      this.sel = { d, from: Math.min(this.anchor, ns), to: Math.max(this.anchor, ns) };
    } else {
      this.anchor = -1;
    }
    this.pos = { d: nd, s: ns };
    this.focusPending = true;
  }
  placeOf(e) {
    const cell = e.target.closest?.(".cell");
    return cell ? { d: +cell.dataset.d, s: +cell.dataset.s } : void 0;
  }
  onPointerDown(e) {
    if (e.button !== 0 || e.pointerType === "touch")
      return;
    const p = this.placeOf(e);
    if (p)
      this.drag = { ...p, moved: false };
  }
  onPointerOver(e) {
    const drag = this.drag;
    const p = this.placeOf(e);
    if (!drag || !p || p.d !== drag.d)
      return;
    if (p.s !== drag.s)
      drag.moved = true;
    if (drag.moved)
      this.sel = { d: drag.d, from: Math.min(drag.s, p.s), to: Math.max(drag.s, p.s) };
  }
  onPointerUp() {
    const drag = this.drag;
    this.drag = void 0;
    if (!drag?.moved || !this.sel)
      return;
    this.suppressClick = true;
    this.pos = { d: drag.d, s: this.sel.to };
    this.choose(drag.d, this.sel.from, this.sel.to);
  }
  onCellFocus(d, s) {
    if (this.pos?.d !== d || this.pos.s !== s)
      this.pos = { d, s };
  }
  onCellClick(e) {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    const p = this.placeOf(e);
    if (!p)
      return;
    const focus = this.tabPos;
    const from = e.shiftKey && focus.d === p.d ? focus.s : p.s;
    this.pos = p;
    this.choose(p.d, from, p.s);
  }
  onEventClick(ev) {
    if (ev.disabled)
      return;
    emitDetail(this, "select", { start: ev.start, end: ev.end, event: ev }, true);
  }
  /* ---------- moving an event ---------- */
  /** Whether the user can move an event: `movable`, and the event is not `fixed` or `disabled`. */
  canMove(event) {
    return this.movable && !event.disabled && !event.fixed;
  }
  /** The event of a block. */
  eventOf(target) {
    const block = target?.closest?.(".event[data-event]");
    return block ? this.childEvents[+block.dataset.event] : void 0;
  }
  /** The slot under a point. A layout read: only during a drag. */
  placeAt(x, y) {
    const cell = this.shadowRoot?.elementsFromPoint(x, y).find((el) => el.matches(".cell"));
    return cell ? { d: +cell.dataset.d, s: +cell.dataset.s } : void 0;
  }
  beginMove(event, mode, resize, grab) {
    const s = this.minutes(event.start), e = this.minutes(event.end);
    return s < e ? { event, title: event.textContent?.trim() ?? "", s, e, delta: 0, length: 0, mode, resize, grab } : void 0;
  }
  /** Whether the moved event starts in a shown day and keeps a part in the visible hours of that day. */
  fits(m, delta, length) {
    const d0 = dayNumber(this.dayList[0]);
    const start = m.s + delta, end = m.e + delta + length;
    const day = Math.floor(start / 1440);
    return day >= d0 && day < d0 + this.dayCount && start - day * 1440 < this.to * 60 && end - day * 1440 > this.from * 60;
  }
  /** The shortest end change: the event keeps at least one slot (or its length, when it is shorter). */
  minLength(m) {
    const length = m.e - m.s;
    return Math.min(this.slotMinutes, length) - length;
  }
  onEventPointerDown(e) {
    if (!this.movable || this.moving || this.dragger.busy)
      return;
    const event = this.eventOf(e.target);
    if (!event || !this.canMove(event))
      return;
    this.pressed = { event, resize: !!e.target.closest?.(".resize") };
    this.dragger.press(e);
  }
  dragStart(x, y) {
    const p = this.pressed;
    const grab = this.placeAt(x, y);
    if (!p || !grab)
      return;
    this.moving = this.beginMove(p.event, "pointer", p.resize, grab);
  }
  dragMove(x, y) {
    const m = this.moving;
    const p = this.placeAt(x, y);
    if (m?.mode !== "pointer" || !p)
      return;
    const shift = (p.d - m.grab.d) * 1440 + (p.s - m.grab.s) * this.slotMinutes;
    if (m.resize) {
      const length = Math.max(this.minLength(m), shift);
      if (length !== m.length)
        this.moving = { ...m, length };
    } else if (shift !== m.delta && this.fits(m, shift, 0)) {
      this.moving = { ...m, delta: shift };
    }
  }
  onEventKeydown(e) {
    const m = this.moving;
    if (m?.mode === "keys") {
      this.keyStep(e, m);
      return;
    }
    if (m || !this.movable || !isPickUp(e))
      return;
    const event = this.eventOf(e.target);
    if (!event || !this.canMove(event))
      return;
    const moving = this.beginMove(event, "keys", false, { d: 0, s: 0 });
    if (!moving)
      return;
    e.preventDefault();
    this.moving = moving;
    announce(this.i18n.t("calendarMovePickedUp", { item: moving.title }), { source: this });
  }
  /** A key while an event is picked up: ←/→ the day, ↑/↓ the slot, Shift + ↑/↓ the end, Enter drops, Escape and Tab cancel. */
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
    let { delta, length } = m;
    if (e.shiftKey) {
      if (!step.y)
        return;
      length = Math.max(this.minLength(m), length + step.y * this.slotMinutes);
    } else {
      delta += step.x * 1440 + step.y * this.slotMinutes;
    }
    if (delta === m.delta && length === m.length || !this.fits(m, delta, length))
      return;
    this.moving = { ...m, delta, length };
    announce(this.i18n.t("calendarMoveTarget", { item: m.title, when: whenText(this.loc.locale, m.s + delta, m.e + delta + length) }), { source: this });
  }
  /** The focus leaves the event during a keyboard move: cancel. */
  onEventFocusOut() {
    if (this.moving?.mode === "keys")
      this.finishMove(false);
  }
  /** Ends a move. With `commit`, a drop at another time fires `move` and, with `uncontrolled`, sets the new times. */
  finishMove(commit) {
    const m = this.moving;
    this.pressed = void 0;
    if (!m)
      return;
    this.moving = void 0;
    const { event, title } = m;
    const keyboard = m.mode === "keys";
    const cancelled = () => {
      if (keyboard)
        announce(this.i18n.t("calendarMoveCancelled", { item: title }), { source: this });
    };
    if (!commit || !m.delta && !m.length) {
      cancelled();
      return;
    }
    const zone = this.timeZone;
    const detail = {
      event,
      start: shiftEventTime(event.start, m.delta, zone),
      end: shiftEventTime(event.end, m.delta + m.length, zone),
      oldStart: event.start,
      oldEnd: event.end
    };
    const hadFocus = !!this.shadowRoot?.activeElement?.matches(".event");
    if (!emitDetail(this, "move", detail, true)) {
      cancelled();
      return;
    }
    announce(this.i18n.t("calendarMoved", { item: title, when: whenText(this.loc.locale, m.s + m.delta, m.e + m.delta + m.length) }), { source: this });
    if (this.uncontrolled) {
      event.setAttribute("start", detail.start);
      event.setAttribute("end", detail.end);
    }
    if (keyboard || hadFocus) {
      requestAnimationFrame(async () => {
        await this.updateComplete;
        const block = this.renderRoot.querySelector(`.event[data-event="${this.childEvents.indexOf(event)}"]`);
        if (block && this.shadowRoot.activeElement !== block)
          block.focus(keyboard ? {} : { preventScroll: true, focusVisible: false });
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
  /* ---------- rendering ---------- */
  renderEvents(days) {
    const loc = this.loc.locale;
    const topMin = this.from * 60, total = (this.to - this.from) * 60;
    const lanes = days.map((day) => {
      const dayStart = dayNumber(day) * 1440 + topMin, dayEnd = dayNumber(day) * 1440 + this.to * 60;
      const segs = this.childEvents.flatMap((event, index) => {
        const s = this.minutes(event.start), e = this.minutes(event.end);
        if (!(s < e))
          return [];
        const from = Math.max(s, dayStart), to = Math.min(e, dayEnd);
        return from < to ? [{ event, index, from: from - dayStart, to: to - dayStart, ends: to === e }] : [];
      });
      return layout(segs);
    });
    const moving = this.moving?.event;
    const instructions = this.movable ? this.i18n.t("calendarWeekMoveInstructions", { keys: pickUpKeys(this.i18n.locale) }) : "";
    return html`<div class="events" @pointerdown=${this.onEventPointerDown} @keydown=${this.onEventKeydown} @focusout=${this.onEventFocusOut}>${lanes.map((segs) => html`<div class="lane">${segs.map((s) => {
      const range = new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).formatRange(Date.UTC(2e3, 0, 1, 0, this.minutes(s.event.start) % 1440), Date.UTC(2e3, 0, 1, 0, this.minutes(s.event.end) % 1440 || 1440));
      const title = s.event.textContent?.trim() ?? "";
      const movable = this.canMove(s.event);
      return html`<button type="button" part="event" data-event=${s.index}
          class="event ${s.event.tone}${s.to - s.from < 1.5 * this.slotMinutes ? " short" : ""}${movable ? " movable" : ""}${s.event === moving ? " dragging" : ""}"
          aria-disabled=${ifDefined(s.event.disabled ? "true" : void 0)} aria-description=${ifDefined(movable ? instructions : void 0)}
          @click=${() => this.onEventClick(s.event)}
          style=${styleMap({
        insetBlockStart: `${s.from / total * 100}%`,
        blockSize: `${(s.to - s.from) / total * 100}%`,
        insetInlineStart: `calc(${s.lane / s.lanes * 100}% + var(--_bk-calendar-week-ev-gap))`,
        inlineSize: `calc(${100 / s.lanes}% - 2 * var(--_bk-calendar-week-ev-gap))`
      })}>
        <span class="event-title">${title}</span><span class="event-time">${range}</span>
        ${movable && s.ends ? html`<span class="resize" part="resize" aria-hidden="true"></span>` : nothing}
      </button>`;
    })}</div>`)}</div>`;
  }
  /** The preview of a move: the event at the new time, one block in each day that it covers. */
  renderPreview(days) {
    const m = this.moving;
    if (!m)
      return nothing;
    const start = m.s + m.delta, end = m.e + m.delta + m.length;
    const top = this.from * 60, total = (this.to - this.from) * 60;
    const range = new Intl.DateTimeFormat(this.loc.locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).formatRange(Date.UTC(2e3, 0, 1, 0, start % 1440), Date.UTC(2e3, 0, 1, 0, end % 1440 || 1440));
    return html`<div class="events previews" aria-hidden="true">${days.map((day) => {
      const dayStart = dayNumber(day) * 1440 + top;
      const from = Math.max(start, dayStart), to = Math.min(end, dayStart + total);
      return html`<div class="lane">${from < to ? html`<div part="preview" class="event preview ${m.event.tone}${to - from < 1.5 * this.slotMinutes ? " short" : ""}"
          style=${styleMap({ insetBlockStart: `${(from - dayStart) / total * 100}%`, blockSize: `${(to - from) / total * 100}%` })}>
        <span class="event-title">${m.title}</span><span class="event-time">${range}</span>
      </div>` : nothing}</div>`;
    })}</div>`;
  }
  renderNow(days) {
    const { date, minute } = this.clock;
    const k = days.indexOf(date);
    const top = this.from * 60, total = (this.to - this.from) * 60;
    if (k < 0 || minute < top || minute >= top + total)
      return nothing;
    const n = days.length;
    return html`<div class="events" aria-hidden="true"><div class="lane" style=${styleMap({ gridColumn: String(k + 1) })}>
        <div class="now" part="now" style=${styleMap({ insetBlockStart: `${(minute - top) / total * 100}%` })} data-n=${n}></div>
      </div></div>`;
  }
  render() {
    const loc = this.loc;
    const days = this.dayList;
    const today = this.clock.date;
    const n = days.length;
    const slots = this.slotCount;
    const tab = this.tabPos;
    const first = utc(days[0]), last = utc(days[n - 1]);
    const title = n > 1 ? loc.long.formatRange(first, last) : loc.long.format(first);
    const sel = this.sel;
    const lc = loc.locale;
    return html`<div class="header" part="header">
        <h2 class="title" part="title" id="title" aria-live="polite">${title}</h2>
        <span class="nav-prev"><bk-button part="nav" variant="ghost" icon="chevron-left" label=${this.i18n.t("weekPrevious")} @click=${() => this.move(-1)}></bk-button></span>
        <bk-button part="nav" variant="ghost" @click=${this.goToday}>${this.i18n.t("today")}</bk-button>
        <span class="nav-next"><bk-button part="nav" variant="ghost" icon="chevron-right" label=${this.i18n.t("weekNext")} @click=${() => this.move(1)}></bk-button></span>
      </div>
      <div class="scroll">
        <div class="frame${this.moving?.mode === "pointer" ? this.moving.resize ? " resizing" : " dragging" : ""}" style=${styleMap({ "--_bk-calendar-week-days": String(n) })}>
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-rowcount=${slots + 1} aria-colcount=${n + 1}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => this.drag = void 0}
            @click=${this.onCellClick}>
          <div class="row" role="row">
            <span class="head-cell" role="columnheader"><span class="sr-only">${this.i18n.t("weekView")}</span></span>
            ${days.map((day) => html`<span class="head-cell" part="day" role="columnheader" aria-current=${ifDefined(day === today ? "date" : void 0)}>
              <span aria-hidden="true">${loc.weekdayShort.format(utc(day)).replace(/\.$/, "")}</span>
              <span class="num" aria-hidden="true">${loc.num.format(+day.slice(8))}</span>
              <span class="sr-only">${loc.full.format(utc(day))}</span>
            </span>`)}
          </div>
          <div role="rowgroup">
            ${Array.from({ length: slots }, (_, s) => {
      const minute = this.slotStart(s);
      const hour = minute % 60 === 0;
      return html`<div class="row" role="row" aria-rowindex=${s + 2}>
                <span class="time ${hour ? "hour" : ""}" part="time" role="rowheader">${hour ? html`<span aria-hidden="true">${hourLabel(lc, minute / 60)}</span>` : nothing}<span class="sr-only">${clock(lc, minute)}</span></span>
                ${days.map((day, d) => {
        const inSel = !!sel && sel.d === d && s >= sel.from && s <= sel.to;
        return html`<div class="cell ${hour ? "hour" : ""} ${day === today ? "today" : ""}" part="cell" role="gridcell" data-d=${d} data-s=${s}
                      tabindex=${tab.d === d && tab.s === s ? "0" : "-1"} aria-selected=${inSel ? "true" : "false"}
                      aria-label=${`${loc.full.format(utc(day))}, ${clock(lc, minute)}`}
                      @keydown=${(e) => this.onCellKeydown(e, d, s)} @focus=${() => this.onCellFocus(d, s)}></div>`;
      })}
              </div>`;
    })}
          </div>
        </div>
        ${this.renderEvents(days)}
        ${this.renderNow(days)}
        ${this.renderPreview(days)}
        </div>
      </div>
      <slot></slot>`;
  }
}
define("bk-calendar-week", BkCalendarWeek);
export {
  BkCalendarWeek
};
//# sourceMappingURL=bk-calendar-week.js.map
