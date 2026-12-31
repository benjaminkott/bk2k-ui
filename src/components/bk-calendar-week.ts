import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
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
import type { BkCalendarEvent } from "./bk-calendar-event.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import { mutationObserver } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-calendar-week.js";
import "#bk/i18n/parts/de/components/bk-calendar-week.js";
import "#bk/i18n/parts/load/components/bk-calendar-week.js";
// end of texts

export interface CalendarWeekSelectDetail {
  /** Start of the chosen range, `yyyy-mm-ddThh:mm` (local time). */
  start: string;
  /** End of the chosen range, `yyyy-mm-ddThh:mm`. */
  end: string;
  /** Set when the user activates an event block (`start` and `end` are the values of the event). */
  event?: BkCalendarEvent;
}

export interface CalendarWeekMoveDetail {
  /** The event that the user moved, or whose end the user changed. */
  event: BkCalendarEvent;
  /** The new start, in the form of the old one: a time keeps its offset. */
  start: string;
  /** The new end. A move keeps the length of the event. */
  end: string;
  /** The start before the move. */
  oldStart: string;
  /** The end before the move. */
  oldEnd: string;
}

/** A move of an event: its minutes, the minutes that the start moves, the minutes that the end moves in addition, and how. */
interface Moving {
  event: BkCalendarEvent;
  title: string;
  s: number;
  e: number;
  delta: number;
  length: number;
  mode: "pointer" | "keys";
  /** A pointer drag of the end of the event. */
  resize: boolean;
  /** The slot under the pointer at the press. */
  grab: { d: number; s: number };
}

/** One piece of an event inside one day: its minutes from the top of the day grid, and its lane. */
interface Segment {
  event: BkCalendarEvent;
  /** The place of the event among the children (the key of its blocks). */
  index: number;
  from: number;
  to: number;
  /** The piece contains the end of the event. */
  ends: boolean;
  lane: number;
  lanes: number;
}

/** Puts the segments of one day side by side where they overlap (the first free lane; a cluster of segments uses one lane count). */
function layout(segs: Omit<Segment, "lane" | "lanes">[]): Segment[] {
  const sorted = [...segs].sort((a, b) => a.from - b.from || b.to - a.to);
  const out: Segment[] = [];
  let cluster: Segment[] = [];
  let laneEnds: number[] = [];
  let clusterEnd = -Infinity;
  const flush = () => {
    for (const s of cluster) s.lanes = laneEnds.length;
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
    if (lane < 0) lane = laneEnds.length;
    laneEnds[lane] = s.to;
    clusterEnd = Math.max(clusterEnd, s.to);
    cluster.push({ ...s, lane, lanes: 1 });
  }
  flush();
  return out;
}

const timeFormats = new Map<string, Intl.DateTimeFormat>();
function timeFormat(locale: string) {
  let f = timeFormats.get(locale);
  if (!f) timeFormats.set(locale, (f = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" })));
  return f;
}
const clock = (locale: string, minutes: number) => timeFormat(locale).format(Date.UTC(2000, 0, 1, 0, minutes));
const whenFormats = new Map<string, Intl.DateTimeFormat>();
/** The day and the times of a range of wall-clock minutes, for the announcements of a move. */
function whenText(locale: string, start: number, end: number) {
  let f = whenFormats.get(locale);
  if (!f) whenFormats.set(locale, (f = new Intl.DateTimeFormat(locale, { dateStyle: "full", timeStyle: "short", timeZone: "UTC" })));
  return f.formatRange(start * 60000, end * 60000);
}
const hourLabel = (locale: string, hour: number) => new Intl.DateTimeFormat(locale, { hour: "numeric", timeZone: "UTC" }).format(Date.UTC(2000, 0, 1, hour));

/**
 * A week (or day) schedule: days as columns, the hours as rows, events as blocks, a line for "now". Use it for
 * bookings, team calendars, shift and room plans. It is content, not a container, and draws no surface. Put it in a
 * card or a panel. The month of events is `<bk-calendar-month>`; the date picker is `<bk-calendar>`.
 *
 * ```html
 * <bk-calendar-week value="2026-11-24" start-hour="8" end-hour="18" step="30">
 *   <bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30" tone="accent">Standup</bk-calendar-event>
 * </bk-calendar-week>
 * ```
 *
 * - **Days**: `value` is any day (ISO `yyyy-mm-dd`, default today). With `days="7"` the week starts on `first-day` (default: the week start of the locale).
 *   With fewer days (a day view: `days="1"`) the first column is `value`. The header shows the range with `Intl` and
 *   has previous, next and today buttons. PageUp and PageDown do the same. `change` fires when the user moves `value`.
 * - **Hours**: `start-hour` and `end-hour` (default 8 and 18) limit the day. `step` (minutes, default 30) sets the slot. Times use
 *   `Intl` in `locale` (default: the nearest `lang`).
 * - **Events** are `<bk-calendar-event>` children (`start`, `end`, `tone`, the text is the title). An event that overlaps another uses part of the
 *   column. An event is a button: a click or Enter fires `select` with its range and `event`.
 * - **Choosing a range**: the cells are an APG grid. ←/→ move between days, ↑/↓ between slots, Home/End to the first and last day,
 *   Ctrl + Home/End to the first and last cell. Enter or Space chooses the slot. Shift + ↑/↓ extends the range in one day first
 *   (then Enter). A click chooses a slot. Shift + click extends the range from the focused slot. A drag with the mouse or a pen chooses
 *   the slots that it crosses. A tap on a touch screen chooses one slot, and the app asks for the length. `select` is cancelable
 *   (`{ start, end }`). Unless the app cancels it, the range stays marked until Escape or the next choice.
 * - **Now**: a line in the column of today. It moves every minute. It shows only while today and the time are in view.
 *
 * - **Move**: with `movable` the user moves an event to another day or time. A mouse or a pen drags the block; on touch, a long
 *   press starts the drag. The move snaps to the slots (`step`) and keeps the length. A drag of the lower edge of a block changes
 *   its end. A preview block shows the new time, and Escape cancels. With the keyboard, Ctrl+X (⌘X on a Mac) on an event picks it
 *   up. ←/→ choose the day, ↑/↓ the slot, Shift + ↑/↓ the end. Enter, Space or Ctrl+V drops, Escape or Tab cancels. A live region
 *   announces each step. A `fixed` or `disabled` event does not move.
 * - **The data belongs to the app**: a drop fires a cancelable `move` with `{ event, start, end, oldStart, oldEnd }`. The app
 *   sets `start` and `end` of the event (in its data, then the markup). With `uncontrolled` (static markup) the calendar sets
 *   them itself, unless the app cancels the event. The new values keep the form of the old ones (a time with an offset keeps it).
 *
 * To edit an event, the app handles `select` (`detail.event`) and opens its own editor.
 *
 * i18n keys: `weekView`, `weekPrevious`, `weekNext`, `today`, `calendarWeekMoveInstructions`, `calendarMovePickedUp`,
 * `calendarMoveTarget`, `calendarMoved`, `calendarMoveCancelled`.
 *
 * @keyboard ←, → - Move to the day before or after (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - Move to the slot before or after.
 * @keyboard Shift + ↑, Shift + ↓ - Extend the range inside the day.
 * @keyboard Home, End - First and last day. With Ctrl: first and last cell.
 * @keyboard Enter, Space - Choose the slot or the range (fires `select`).
 * @keyboard PageUp, PageDown - Previous and next week.
 * @keyboard Escape - Clear the range.
 * @keyboard Ctrl + X, Meta + X - On an event, with `movable`: pick up the event to move it (⌘X on a Mac).
 * @keyboard ←, → - With an event picked up: the day before or after (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - With an event picked up: one slot earlier or later.
 * @keyboard Shift + ↑, Shift + ↓ - With an event picked up: end one slot earlier or later.
 * @keyboard Enter, Space, Ctrl + V - With an event picked up: drop it.
 * @keyboard Escape, Tab - With an event picked up: cancel the move.
 * @a11y WAI-ARIA APG grid: one Tab stop in the cells (roving). Column headers name the days and row headers name the times. `aria-current="date"` marks today. Events are buttons after the grid, named with their title and time, at least `--bk-target-min` high (a short event extends into the next slot). The now line is decoration. With `movable` each event that can move describes its keys (`aria-description`), and a live region announces the pick-up, each new time and the result. The keyboard can do all that the pointer does, also the change of the end.
 * @tag bk-calendar-week
 * @slot - `<bk-calendar-event>` elements (read as data, not rendered).
 * @csspart header - The row with the title and the buttons.
 * @csspart title - The range of days.
 * @csspart nav - The previous, next and today buttons.
 * @csspart grid - The time grid.
 * @csspart day - A day heading.
 * @csspart time - A time label.
 * @csspart cell - A slot.
 * @csspart event - An event block.
 * @csspart now - The line for the current time.
 * @csspart resize - The lower edge of a movable event: a drag changes the end.
 * @csspart preview - A block that shows the new time of an event during a move.
 * @cssprop --bk-calendar-week-slot-height - Height of one slot, at least 24px of target (default --bk-space-8; it grows with the root font size).
 * @cssprop --bk-calendar-week-day-width - Minimum width of a day column (default 3 × --bk-space-8); the week scrolls sideways below it.
 * @cssprop --bk-calendar-week-time-width - Width of the time column (default --bk-space-16).
 * @cssprop --bk-calendar-week-head-height - Height of the day headings (default --bk-space-12; it grows with the root font size).
 * @cssprop --bk-calendar-week-max-height - Height after which the grid scrolls (default none).
 * @cssprop --bk-calendar-week-line - Colour of the hour lines (default --bk-line).
 * @cssprop --bk-calendar-week-today-bg - Background of today's column (default --bk-layer-sunken-bg).
 * @cssprop --bk-calendar-week-selected-bg - Background of the chosen slots (default --bk-selected).
 * @cssprop --bk-calendar-week-now - Colour of the now line (default --bk-danger-solid).
 * @cssprop --bk-calendar-week-time-color - Colour of the time labels (default --bk-text-muted).
 * @cssprop --bk-calendar-week-title-size - Size of the range title (default --bk-text-md).
 * @cssprop --bk-calendar-week-resize-height - Height of the lower edge of a movable event that changes its end (default --bk-space-1-5).
 * @cssprop --bk-calendar-week-preview-border - Colour of the dashed frame of the preview block during a move (default --bk-accent-solid).
 * @cssprop --bk-calendar-week-preview-shadow - Shadow of the preview block (default --bk-layer-raised-shadow).
 * @cssprop --bk-calendar-week-event-dragging-fg - Text colour of the block of the moved event during the move (default --bk-text-muted).
 * @cssprop --bk-calendar-week-event-dragging-border - Colour of the dashed frame of the moved event (default --bk-line-strong).
 * @cssprop --bk-calendar-event-radius - Corner radius of an event (default --bk-radius-sm).
 * @cssprop --bk-calendar-event-padding - Padding inside an event (default --bk-space-1-5).
 * @cssprop --bk-calendar-event-gap - Space between an event and the edge of its lane or the next event (default 0: the borders of the events separate them, and no strip of a slot is too small to click).
 * @cssprop --bk-calendar-event-font-size - Text size in an event (default --bk-text-xs).
 * @cssprop --bk-calendar-event-bg - Event background (default the soft colour of its tone).
 * @cssprop --bk-calendar-event-fg - Event text colour (default the text colour of its tone).
 * @cssprop --bk-calendar-event-border - Event border colour (default the solid colour of its tone).
 * @fires {CustomEvent<CalendarWeekSelectDetail>} select - The element fires `CustomEvent<{ start, end, event? }>` when the user chooses a slot, a range or an event. It bubbles and is cancelable: `preventDefault()` stops the marking of the range.
 * @fires {CustomEvent<CalendarWeekMoveDetail>} move - `CustomEvent<{ event, start, end, oldStart, oldEnd }>` when the user drops an event at another time or changes its end. It bubbles and is cancelable: with `uncontrolled`, cancel it to keep the event; else the app sets `start` and `end`.
 * @fires {Event} change - The user moved to another week (`value` changed).
 */
export class BkCalendarWeek extends BkElement {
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
    tick: { state: true },
  };

  /** Number of day columns, 1 to 7 (default 7). */
  declare days: number;
  /** First hour of the grid, 0 to 23 (default 8). */
  declare startHour: number;
  /** End of the grid, after this hour (default 18; 24 runs to midnight). */
  declare endHour: number;
  /** Length of a slot in minutes (default 30). */
  declare step: number;
  /** First day of the week with `days="7"`: 0 or 7 = Sunday, 1 = Monday … Defaults to the week start of the locale. */
  declare firstDay: number | undefined;
  /** BCP 47 locale for names and times. Defaults to the nearest `lang`. */
  declare locale: string | undefined;
  /** IANA time zone (`Europe/Berlin`) of the grid: "today" and the now line use it. The grid shows events with an offset or `Z` (`2026-11-24T09:00Z`) in this zone. Events without an offset are wall-clock times and the grid does not convert them. Default: the zone of the browser. */
  declare timeZone: string | undefined;
  /** The user can move events to another day or time and change their end (drag, or Ctrl+X and the arrow keys). */
  declare movable: boolean;
  /** For static markup: after a `move` that the app does not cancel, the calendar sets `start` and `end` of the event. */
  declare uncontrolled: boolean;
  private declare childEvents: BkCalendarEvent[];
  /** The event that the user moves, and the minutes of the move. */
  private declare moving: Moving | undefined;
  /** The slot that has the Tab stop: day column and slot row. */
  private declare pos: { d: number; s: number } | undefined;
  /** The chosen slots in one day, `from` and `to` inclusive. */
  private declare sel: { d: number; from: number; to: number } | undefined;
  /** The clock (ms), moved every minute. */
  private declare tick: number;

  private _value = "";
  private anchor = -1;
  private drag?: { d: number; s: number; moved: boolean };
  private suppressClick = false;
  private focusPending = false;
  private timer?: ReturnType<typeof setInterval>;
  private observer = mutationObserver(() => (this.childEvents = this.readEvents()));
  private readonly i18n = new LocalizeController(this);
  /** The press on an event, until the drag starts. */
  private pressed?: { event: BkCalendarEvent; resize: boolean };
  private readonly dragger = new EventDrag({
    dragStart: (x, y) => this.dragStart(x, y),
    dragMove: (x, y) => this.dragMove(x, y),
    dragEnd: (commit) => this.finishMove(commit),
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
  private get clock() {
    return wallClock(this.tick, this.timeZone);
  }

  /** Minutes (wall clock) of an event time; one with an offset is converted to `time-zone`. */
  private minutes(value: string) {
    return eventMinutes(value, this.timeZone);
  }

  /** A day of the shown week, ISO `yyyy-mm-dd`. Default: today. */
  get value() {
    return this._value || this.clock.date;
  }

  set value(v: string) {
    const old = this._value;
    this._value = validIso(v) ?? "";
    this.pos = undefined;
    this.sel = undefined;
    this.requestUpdate("value", old);
  }

  private readEvents() {
    return [...this.children].filter((el): el is BkCalendarEvent => el.localName === "bk-calendar-event");
  }

  connectedCallback() {
    super.connectedCallback();
    this.childEvents = this.readEvents();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, characterData: true });
    // The now line moves once a minute.
    this.timer = setInterval(() => (this.tick = Date.now()), 60000);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
    clearInterval(this.timer);
    this.dragger.cancel();
    this.moving = undefined;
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

  private get loc() {
    return dateLocaleData(this.locale || this.i18n.locale);
  }

  private get dayCount() {
    return Math.max(1, Math.min(7, Math.floor(this.days) || 7));
  }

  private get from() {
    return Math.max(0, Math.min(23, Math.floor(this.startHour) || 0));
  }

  private get to() {
    return Math.max(this.from + 1, Math.min(24, Math.floor(this.endHour) || 24));
  }

  private get slotMinutes() {
    return Math.max(5, Math.min(60, Math.floor(this.step) || 30));
  }

  private get slotCount() {
    return Math.max(1, Math.floor(((this.to - this.from) * 60) / this.slotMinutes));
  }

  /** The days of the grid, ISO. */
  private get dayList() {
    const n = this.dayCount;
    const start = this.value;
    let first = start;
    if (n === 7) {
      const weekday = utc(start).getUTCDay();
      const ws = this.firstDay !== undefined && this.firstDay >= 0 && this.firstDay <= 7 ? this.firstDay % 7 : this.loc.firstDay;
      first = addDays(start, -((weekday - ws + 7) % 7));
    }
    return Array.from({ length: n }, (_, i) => addDays(first, i));
  }

  /** The minute of the day at which a slot starts. */
  private slotStart(s: number) {
    return this.from * 60 + s * this.slotMinutes;
  }

  private move(dir: -1 | 1) {
    this.value = addDays(this.value, dir * this.dayCount);
    this.focusPending = false;
    emit(this, "change");
  }

  private goToday() {
    this.value = wallClock(Date.now(), this.timeZone).date;
    emit(this, "change");
  }

  /** The slot that has the Tab stop: the last place of the user, otherwise the day of today in view (otherwise the first day) at the current slot (otherwise the first slot). */
  private get tabPos() {
    if (this.pos) return this.pos;
    const days = this.dayList;
    const { date, minute } = this.clock;
    const today = days.indexOf(date);
    const slot = Math.floor((minute - this.from * 60) / this.slotMinutes);
    return { d: Math.max(0, today), s: today >= 0 && slot >= 0 && slot < this.slotCount ? slot : 0 };
  }

  /** The cell at a place. */
  private cellAt(d: number, s: number) {
    return this.renderRoot?.querySelector<HTMLElement>(`.cell[data-d="${d}"][data-s="${s}"]`) ?? null;
  }

  /** Focuses the slot that has the Tab stop. */
  focus(options?: FocusOptions) {
    const { d, s } = this.tabPos;
    this.cellAt(d, s)?.focus(options);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (this.focusPending) {
      this.focusPending = false;
      this.focus();
    }
  }

  /* ---------- choosing ---------- */

  private rangeOf(d: number, from: number, to: number): CalendarWeekSelectDetail {
    const base = dayNumber(this.dayList[d]) * 1440;
    return { start: stampOf(base + this.slotStart(Math.min(from, to))), end: stampOf(base + this.slotStart(Math.max(from, to)) + this.slotMinutes) };
  }

  private choose(d: number, from: number, to: number) {
    const [a, b] = from <= to ? [from, to] : [to, from];
    if (emitDetail<CalendarWeekSelectDetail>(this, "select", this.rangeOf(d, a, b), true)) this.sel = { d, from: a, to: b };
    this.anchor = -1;
  }

  private onCellKeydown(e: KeyboardEvent, d: number, s: number) {
    const rtl = this.matches(":dir(rtl)") ? -1 : 1;
    const days = this.dayCount, slots = this.slotCount;
    let nd = d, ns = s;
    switch (e.key) {
      case "ArrowLeft": nd = d - rtl; break;
      case "ArrowRight": nd = d + rtl; break;
      case "ArrowUp": ns = s - 1; break;
      case "ArrowDown": ns = s + 1; break;
      case "Home": nd = 0; if (e.ctrlKey) ns = 0; break;
      case "End": nd = days - 1; if (e.ctrlKey) ns = slots - 1; break;
      case "PageUp": e.preventDefault(); this.move(-1); return;
      case "PageDown": e.preventDefault(); this.move(1); return;
      case "Escape":
        if (this.sel || this.anchor >= 0) {
          e.preventDefault();
          e.stopPropagation();
          this.sel = undefined;
          this.anchor = -1;
        }
        return;
      case "Enter":
      case " ": {
        e.preventDefault();
        const range = this.anchor >= 0 && this.sel?.d === d ? this.sel : undefined;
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
      if (this.anchor < 0) this.anchor = s;
      this.sel = { d, from: Math.min(this.anchor, ns), to: Math.max(this.anchor, ns) };
    } else {
      this.anchor = -1;
    }
    this.pos = { d: nd, s: ns };
    this.focusPending = true;
  }

  private placeOf(e: Event) {
    const cell = (e.target as Element).closest?.<HTMLElement>(".cell");
    return cell ? { d: +cell.dataset.d!, s: +cell.dataset.s! } : undefined;
  }

  private onPointerDown(e: PointerEvent) {
    if (e.button !== 0 || e.pointerType === "touch") return;
    const p = this.placeOf(e);
    if (p) this.drag = { ...p, moved: false };
  }

  private onPointerOver(e: PointerEvent) {
    const drag = this.drag;
    const p = this.placeOf(e);
    if (!drag || !p || p.d !== drag.d) return;
    if (p.s !== drag.s) drag.moved = true;
    if (drag.moved) this.sel = { d: drag.d, from: Math.min(drag.s, p.s), to: Math.max(drag.s, p.s) };
  }

  private onPointerUp() {
    const drag = this.drag;
    this.drag = undefined;
    if (!drag?.moved || !this.sel) return;
    this.suppressClick = true;
    this.pos = { d: drag.d, s: this.sel.to };
    this.choose(drag.d, this.sel.from, this.sel.to);
  }

  private onCellFocus(d: number, s: number) {
    if (this.pos?.d !== d || this.pos.s !== s) this.pos = { d, s };
  }

  private onCellClick(e: MouseEvent) {
    if (this.suppressClick) {
      this.suppressClick = false;
      return;
    }
    const p = this.placeOf(e);
    if (!p) return;
    const focus = this.tabPos;
    // Shift + click extends from the focused slot of the same day: a range without a drag.
    const from = e.shiftKey && focus.d === p.d ? focus.s : p.s;
    this.pos = p;
    this.choose(p.d, from, p.s);
  }

  private onEventClick(ev: BkCalendarEvent) {
    if (ev.disabled) return;
    emitDetail<CalendarWeekSelectDetail>(this, "select", { start: ev.start, end: ev.end, event: ev }, true);
  }

  /* ---------- moving an event ---------- */

  /** Whether the user can move an event: `movable`, and the event is not `fixed` or `disabled`. */
  private canMove(event: BkCalendarEvent) {
    return this.movable && !event.disabled && !event.fixed;
  }

  /** The event of a block. */
  private eventOf(target: EventTarget | null) {
    const block = (target as Element | null)?.closest?.<HTMLElement>(".event[data-event]");
    return block ? this.childEvents[+block.dataset.event!] : undefined;
  }

  /** The slot under a point. A layout read: only during a drag. */
  private placeAt(x: number, y: number) {
    const cell = this.shadowRoot?.elementsFromPoint(x, y).find((el) => el.matches(".cell")) as HTMLElement | undefined;
    return cell ? { d: +cell.dataset.d!, s: +cell.dataset.s! } : undefined;
  }

  private beginMove(event: BkCalendarEvent, mode: Moving["mode"], resize: boolean, grab: Moving["grab"]): Moving | undefined {
    const s = this.minutes(event.start), e = this.minutes(event.end);
    return s < e ? { event, title: event.textContent?.trim() ?? "", s, e, delta: 0, length: 0, mode, resize, grab } : undefined;
  }

  /** Whether the moved event starts in a shown day and keeps a part in the visible hours of that day. */
  private fits(m: Moving, delta: number, length: number) {
    const d0 = dayNumber(this.dayList[0]);
    const start = m.s + delta, end = m.e + delta + length;
    const day = Math.floor(start / 1440);
    return day >= d0 && day < d0 + this.dayCount && start - day * 1440 < this.to * 60 && end - day * 1440 > this.from * 60;
  }

  /** The shortest end change: the event keeps at least one slot (or its length, when it is shorter). */
  private minLength(m: Moving) {
    const length = m.e - m.s;
    return Math.min(this.slotMinutes, length) - length;
  }

  private onEventPointerDown(e: PointerEvent) {
    if (!this.movable || this.moving || this.dragger.busy) return;
    const event = this.eventOf(e.target);
    if (!event || !this.canMove(event)) return;
    this.pressed = { event, resize: !!(e.target as Element).closest?.(".resize") };
    this.dragger.press(e);
  }

  private dragStart(x: number, y: number) {
    const p = this.pressed;
    const grab = this.placeAt(x, y);
    if (!p || !grab) return;
    this.moving = this.beginMove(p.event, "pointer", p.resize, grab);
  }

  private dragMove(x: number, y: number) {
    const m = this.moving;
    const p = this.placeAt(x, y);
    if (m?.mode !== "pointer" || !p) return;
    const shift = (p.d - m.grab.d) * 1440 + (p.s - m.grab.s) * this.slotMinutes;
    if (m.resize) {
      const length = Math.max(this.minLength(m), shift);
      if (length !== m.length) this.moving = { ...m, length };
    } else if (shift !== m.delta && this.fits(m, shift, 0)) {
      this.moving = { ...m, delta: shift };
    }
  }

  private onEventKeydown(e: KeyboardEvent) {
    const m = this.moving;
    if (m?.mode === "keys") {
      this.keyStep(e, m);
      return;
    }
    if (m || !this.movable || !isPickUp(e)) return;
    const event = this.eventOf(e.target);
    if (!event || !this.canMove(event)) return;
    const moving = this.beginMove(event, "keys", false, { d: 0, s: 0 });
    if (!moving) return;
    e.preventDefault();
    this.moving = moving;
    announce(this.i18n.t("calendarMovePickedUp", { item: moving.title }), { source: this });
  }

  /** A key while an event is picked up: ←/→ the day, ↑/↓ the slot, Shift + ↑/↓ the end, Enter drops, Escape and Tab cancel. */
  private keyStep(e: KeyboardEvent, m: Moving) {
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
      // The release of Space must not click the event.
      if (e.key === " ") e.target?.addEventListener("keyup", (k) => k.preventDefault(), { once: true });
      this.finishMove(true);
      return;
    }
    const step = arrowStep(e, this.matches(":dir(rtl)"));
    if (!step) return;
    let { delta, length } = m;
    if (e.shiftKey) {
      if (!step.y) return;
      length = Math.max(this.minLength(m), length + step.y * this.slotMinutes);
    } else {
      delta += step.x * 1440 + step.y * this.slotMinutes;
    }
    if ((delta === m.delta && length === m.length) || !this.fits(m, delta, length)) return;
    this.moving = { ...m, delta, length };
    announce(this.i18n.t("calendarMoveTarget", { item: m.title, when: whenText(this.loc.locale, m.s + delta, m.e + delta + length) }), { source: this });
  }

  /** The focus leaves the event during a keyboard move: cancel. */
  private onEventFocusOut() {
    if (this.moving?.mode === "keys") this.finishMove(false);
  }

  /** Ends a move. With `commit`, a drop at another time fires `move` and, with `uncontrolled`, sets the new times. */
  private finishMove(commit: boolean) {
    const m = this.moving;
    this.pressed = undefined;
    if (!m) return;
    this.moving = undefined;
    const { event, title } = m;
    const keyboard = m.mode === "keys";
    const cancelled = () => {
      if (keyboard) announce(this.i18n.t("calendarMoveCancelled", { item: title }), { source: this });
    };
    if (!commit || (!m.delta && !m.length)) {
      cancelled();
      return;
    }
    const zone = this.timeZone;
    const detail: CalendarWeekMoveDetail = {
      event, start: shiftEventTime(event.start, m.delta, zone), end: shiftEventTime(event.end, m.delta + m.length, zone), oldStart: event.start, oldEnd: event.end,
    };
    const hadFocus = !!this.shadowRoot?.activeElement?.matches(".event");
    if (!emitDetail<CalendarWeekMoveDetail>(this, "move", detail, true)) {
      cancelled();
      return;
    }
    announce(this.i18n.t("calendarMoved", { item: title, when: whenText(this.loc.locale, m.s + m.delta, m.e + m.delta + m.length) }), { source: this });
    if (this.uncontrolled) {
      event.setAttribute("start", detail.start);
      event.setAttribute("end", detail.end);
    }
    // The blocks draw again (here or after the app sets the times): the focus goes to the block of the moved event.
    if (keyboard || hadFocus) {
      requestAnimationFrame(async () => {
        await this.updateComplete;
        const block = this.renderRoot.querySelector<HTMLElement>(`.event[data-event="${this.childEvents.indexOf(event)}"]`);
        if (block && this.shadowRoot!.activeElement !== block) block.focus(keyboard ? {} : ({ preventScroll: true, focusVisible: false } as FocusOptions));
      });
    }
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (changed.has("movable") && !this.movable && this.moving) {
      this.dragger.cancel();
      this.moving = undefined;
    }
  }

  /* ---------- rendering ---------- */

  private renderEvents(days: string[]) {
    const loc = this.loc.locale;
    const topMin = this.from * 60, total = (this.to - this.from) * 60;
    const lanes = days.map((day) => {
      const dayStart = dayNumber(day) * 1440 + topMin, dayEnd = dayNumber(day) * 1440 + this.to * 60;
      const segs = this.childEvents.flatMap((event, index) => {
        const s = this.minutes(event.start), e = this.minutes(event.end);
        if (!(s < e)) return [];
        const from = Math.max(s, dayStart), to = Math.min(e, dayEnd);
        return from < to ? [{ event, index, from: from - dayStart, to: to - dayStart, ends: to === e }] : [];
      });
      return layout(segs);
    });
    const moving = this.moving?.event;
    const instructions = this.movable ? this.i18n.t("calendarWeekMoveInstructions", { keys: pickUpKeys(this.i18n.locale) }) : "";
    return html`<div class="events" @pointerdown=${this.onEventPointerDown} @keydown=${this.onEventKeydown} @focusout=${this.onEventFocusOut}>${lanes.map((segs) => html`<div class="lane">${segs.map((s) => {
      const range = new Intl.DateTimeFormat(loc, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).formatRange(
        Date.UTC(2000, 0, 1, 0, this.minutes(s.event.start) % 1440), Date.UTC(2000, 0, 1, 0, this.minutes(s.event.end) % 1440 || 1440));
      const title = s.event.textContent?.trim() ?? "";
      const movable = this.canMove(s.event);
      return html`<button type="button" part="event" data-event=${s.index}
          class="event ${s.event.tone}${s.to - s.from < 1.5 * this.slotMinutes ? " short" : ""}${movable ? " movable" : ""}${s.event === moving ? " dragging" : ""}"
          aria-disabled=${ifDefined(s.event.disabled ? "true" : undefined)} aria-description=${ifDefined(movable ? instructions : undefined)}
          @click=${() => this.onEventClick(s.event)}
          style=${styleMap({
            insetBlockStart: `${(s.from / total) * 100}%`, blockSize: `${((s.to - s.from) / total) * 100}%`,
            insetInlineStart: `calc(${(s.lane / s.lanes) * 100}% + var(--_bk-calendar-week-ev-gap))`, inlineSize: `calc(${100 / s.lanes}% - 2 * var(--_bk-calendar-week-ev-gap))`,
          })}>
        <span class="event-title">${title}</span><span class="event-time">${range}</span>
        ${movable && s.ends ? html`<span class="resize" part="resize" aria-hidden="true"></span>` : nothing}
      </button>`;
    })}</div>`)}</div>`;
  }

  /** The preview of a move: the event at the new time, one block in each day that it covers. */
  private renderPreview(days: string[]) {
    const m = this.moving;
    if (!m) return nothing;
    const start = m.s + m.delta, end = m.e + m.delta + m.length;
    const top = this.from * 60, total = (this.to - this.from) * 60;
    const range = new Intl.DateTimeFormat(this.loc.locale, { hour: "numeric", minute: "2-digit", timeZone: "UTC" }).formatRange(
      Date.UTC(2000, 0, 1, 0, start % 1440), Date.UTC(2000, 0, 1, 0, end % 1440 || 1440));
    return html`<div class="events previews" aria-hidden="true">${days.map((day) => {
      const dayStart = dayNumber(day) * 1440 + top;
      const from = Math.max(start, dayStart), to = Math.min(end, dayStart + total);
      return html`<div class="lane">${from < to ? html`<div part="preview" class="event preview ${m.event.tone}${to - from < 1.5 * this.slotMinutes ? " short" : ""}"
          style=${styleMap({ insetBlockStart: `${((from - dayStart) / total) * 100}%`, blockSize: `${((to - from) / total) * 100}%` })}>
        <span class="event-title">${m.title}</span><span class="event-time">${range}</span>
      </div>` : nothing}</div>`;
    })}</div>`;
  }

  private renderNow(days: string[]) {
    const { date, minute } = this.clock;
    const k = days.indexOf(date);
    const top = this.from * 60, total = (this.to - this.from) * 60;
    if (k < 0 || minute < top || minute >= top + total) return nothing;
    const n = days.length;
    // The line spans today's column only.
    return html`<div class="events" aria-hidden="true"><div class="lane" style=${styleMap({ gridColumn: String(k + 1) })}>
        <div class="now" part="now" style=${styleMap({ insetBlockStart: `${((minute - top) / total) * 100}%` })} data-n=${n}></div>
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
        <div class="frame${this.moving?.mode === "pointer" ? (this.moving.resize ? " resizing" : " dragging") : ""}" style=${styleMap({ "--_bk-calendar-week-days": String(n) })}>
        <div class="grid" part="grid" role="grid" aria-labelledby="title" aria-rowcount=${slots + 1} aria-colcount=${n + 1}
            @pointerdown=${this.onPointerDown} @pointerover=${this.onPointerOver} @pointerup=${this.onPointerUp} @pointercancel=${() => (this.drag = undefined)}
            @click=${this.onCellClick}>
          <div class="row" role="row">
            <span class="head-cell" role="columnheader"><span class="sr-only">${this.i18n.t("weekView")}</span></span>
            ${days.map((day) => html`<span class="head-cell" part="day" role="columnheader" aria-current=${ifDefined(day === today ? "date" : undefined)}>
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
                      @keydown=${(e: KeyboardEvent) => this.onCellKeydown(e, d, s)} @focus=${() => this.onCellFocus(d, s)}></div>`;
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

declare global {
  interface HTMLElementTagNameMap { "bk-calendar-week": BkCalendarWeek; }
}
