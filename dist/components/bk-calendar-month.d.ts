import { LitElement, type PropertyValues } from "lit";
import type { BkCalendarEvent } from "./bk-calendar-event.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
import "#bk/i18n/parts/en/components/bk-calendar-month.js";
import "#bk/i18n/parts/de/components/bk-calendar-month.js";
import "#bk/i18n/parts/load/components/bk-calendar-month.js";
export interface CalendarMonthSelectDetail {
    /** Start of the chosen days, `yyyy-mm-ddT00:00` (local time), or the start of the activated event. */
    start: string;
    /** End of the chosen days: midnight after the last day, `yyyy-mm-ddT00:00`. For an event, its end. */
    end: string;
    /** Set when the user activates an event (`start` and `end` are the values of the event). */
    event?: BkCalendarEvent;
}
export interface CalendarMonthMoveDetail {
    /** The event that the user moved. */
    event: BkCalendarEvent;
    /** The new start, in the form of the old one: a day stays a day, a time keeps its offset. */
    start: string;
    /** The new end (empty when the event has no end). The event keeps its length. */
    end: string;
    /** The start before the move. */
    oldStart: string;
    /** The end before the move. */
    oldEnd: string;
}
/**
 * A month of events: the weeks as rows, the days as cells, and the events as bars. Use it for team calendars,
 * bookings, release and holiday plans. It is content, not a container, and draws no surface. Put it in a card or a
 * panel. The week and day schedule is `<bk-calendar-week>`; the date picker is `<bk-calendar>`.
 *
 * ```html
 * <bk-calendar-month value="2026-11-01">
 *   <bk-calendar-event start="2026-11-24T09:00" end="2026-11-24T09:30">Standup</bk-calendar-event>
 *   <bk-calendar-event start="2026-11-25" end="2026-11-27" tone="success">Offsite</bk-calendar-event>
 * </bk-calendar-month>
 * ```
 *
 * - **Month**: `value` is any day of the month (ISO `yyyy-mm-dd`, default today in `time-zone`). The rows start on
 *   `first-day` (default: the week start of the locale). Days of the neighbouring months fill the first and the last row.
 *   The header shows the month with `Intl` and has previous, next and today buttons. PageUp and PageDown do the same.
 *   `change` fires when the user moves `value`. A circle marks the number of today.
 * - **Events** are `<bk-calendar-event>` children, the same as in the week view (`start`, `end`, `tone`, the text is the
 *   title). A value with a time (`yyyy-mm-ddThh:mm`) is a timed event: its bar shows the start time. A day alone
 *   (`yyyy-mm-dd`) is a whole day, and `end` is the last day. An event that covers several days is one bar over these days.
 *   It continues in the next row, with square corners where it continues.
 * - **More**: each day shows at most `max-events` rows of bars (default 3). When a day has more, the last row shows
 *   "+2 more". That button opens a popup with all events of the day.
 * - **Choosing days**: the days are an APG grid. A click, Enter or Space chooses a day. Shift + arrow keys, Shift + click or a
 *   drag with the mouse or a pen chooses several days. `select` is cancelable (`{ start, end }`, midnight to midnight). Unless the
 *   app cancels it, the days stay marked until Escape or the next choice.
 * - **Events are buttons**: a click or Enter fires `select` with the range and `event`, as in the week view. The bars are in the
 *   Tab order after the grid.
 * - **Narrow**: in a container narrower than 36rem the bars do not fit. Then each day shows a dot for each event (up to three),
 *   and a list under the grid shows the events of the focused day. A tap on a day shows its events; a second tap chooses it.
 *
 * - **Move**: with `movable` the user moves an event to other days. A mouse or a pen drags the bar; on touch, a long press
 *   starts the drag. A preview bar shows the new days, and Escape cancels. With the keyboard, Ctrl+X (⌘X on a Mac) on an
 *   event picks it up, the arrow keys choose the days, Enter, Space or Ctrl+V drops, and Escape or Tab cancels. A live region
 *   announces each step. The event keeps its length and its time of day. A `fixed` or `disabled` event does not move. The
 *   bars move only on a wide container: on a narrow one the list shows the events.
 * - **The data belongs to the app**: a drop fires a cancelable `move` with `{ event, start, end, oldStart, oldEnd }`. The app
 *   sets `start` and `end` of the event (in its data, then the markup). With `uncontrolled` (static markup) the calendar sets
 *   them itself, unless the app cancels the event. The new values keep the form of the old ones.
 *
 * To edit an event, the app handles `select` (`detail.event`) and opens its own editor.
 *
 * i18n keys: `previousMonth`, `nextMonth`, `today`, `eventsMore`, `eventsMoreLabel`, `eventCount`, `allDay`, `noEvents`,
 * `calendarMonthMoveInstructions`, `calendarMovePickedUp`, `calendarMoveTarget`, `calendarMoved`, `calendarMoveCancelled`.
 *
 * @keyboard ←, → - Move to the day before or after (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - Move to the same day a week before or after.
 * @keyboard Shift + ←, Shift + →, Shift + ↑, Shift + ↓ - Extend the chosen days.
 * @keyboard Home, End - The start or end of the week. With Ctrl: the first or last day of the month.
 * @keyboard PageUp, PageDown - The previous or next month (with Shift: year).
 * @keyboard Enter, Space - Choose the day or the days (fires `select`).
 * @keyboard Escape - Clear the chosen days, or close the popup of a day.
 * @keyboard Ctrl + X, Meta + X - On an event, with `movable`: pick up the event to move it (⌘X on a Mac).
 * @keyboard ←, → - With an event picked up: one day earlier or later (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - With an event picked up: one week earlier or later.
 * @keyboard Enter, Space, Ctrl + V - With an event picked up: drop it.
 * @keyboard Escape, Tab - With an event picked up: cancel the move.
 * @a11y WAI-ARIA APG grid: one Tab stop in the days (roving). Column headers name the weekdays. The name of a day includes its number of events, and `aria-current="date"` marks today. The events are buttons after the grid, named with their title and time, at least `--bk-target-min` high. The "+2 more" button opens a non-modal dialog that lists the events of the day. With `movable` each event that can move describes its keys (`aria-description`), and a live region announces the pick-up, each new place and the result.
 * @tag bk-calendar-month
 * @slot - `<bk-calendar-event>` elements (read as data, not rendered).
 * @csspart header - The row with the title and the buttons.
 * @csspart title - The month.
 * @csspart nav - The previous, next and today buttons.
 * @csspart grid - The grid of days.
 * @csspart weekday - A weekday heading.
 * @csspart day - A day cell.
 * @csspart number - The number of a day.
 * @csspart event - An event bar, and an event in a list.
 * @csspart more - The "+2 more" button.
 * @csspart popup - The popup with the events of one day.
 * @csspart agenda - The list of the events of the focused day on a narrow container.
 * @csspart preview - A bar that shows the new days of an event during a move.
 * @cssprop --bk-calendar-month-head-height - Height of the weekday headings (default --bk-control-sm).
 * @cssprop --bk-calendar-month-number-size - Size of the circle of a day number (default --bk-control-sm).
 * @cssprop --bk-calendar-month-day-padding - Padding inside a day (default --bk-space-1).
 * @cssprop --bk-calendar-month-event-height - Height of an event bar (default --bk-target-min).
 * @cssprop --bk-calendar-month-event-gap - Space between the rows of bars (default --bk-space-0).
 * @cssprop --bk-calendar-month-event-inset - Space between a bar and the lines of its days (default --bk-space-1).
 * @cssprop --bk-calendar-month-compact-height - Height of a day on a narrow container (default --bk-control-lg).
 * @cssprop --bk-calendar-month-line - Colour of the lines between the days (default --bk-line).
 * @cssprop --bk-calendar-month-weekday-color - Colour of the weekday headings (default --bk-text-muted).
 * @cssprop --bk-calendar-month-muted-fg - Number of a day of a neighbouring month (default --bk-text-muted).
 * @cssprop --bk-calendar-month-today-bg - Circle of today's number (default --bk-accent-solid).
 * @cssprop --bk-calendar-month-today-fg - Today's number (default --bk-on-accent).
 * @cssprop --bk-calendar-month-selected-bg - Background of the chosen days (default --bk-selected).
 * @cssprop --bk-calendar-month-title-size - Size of the month title (default --bk-text-md).
 * @cssprop --bk-calendar-month-dot-size - Size of an event dot on a narrow container (default --bk-space-1-5).
 * @cssprop --bk-calendar-month-popup-bg - Background of the popup of a day (default --bk-layer-overlay-bg).
 * @cssprop --bk-calendar-month-popup-border - Border colour of the popup (default --bk-layer-overlay-border).
 * @cssprop --bk-calendar-month-popup-radius - Corner radius of the popup (default --bk-radius-md).
 * @cssprop --bk-calendar-month-popup-shadow - Shadow of the popup (default --bk-layer-overlay-shadow).
 * @cssprop --bk-calendar-month-popup-padding - Padding of the popup (default --bk-space-2).
 * @cssprop --bk-calendar-month-preview-border - Colour of the dashed frame of the preview bar during a move (default --bk-accent-solid).
 * @cssprop --bk-calendar-month-preview-shadow - Shadow of the preview bar (default --bk-layer-raised-shadow).
 * @cssprop --bk-calendar-month-event-dragging-fg - Text colour of the bar of the moved event during the move (default --bk-text-muted).
 * @cssprop --bk-calendar-month-event-dragging-border - Colour of the dashed frame of the moved event (default --bk-line-strong).
 * @cssprop --bk-calendar-event-radius - Corner radius of an event (default --bk-radius-sm).
 * @cssprop --bk-calendar-event-padding - Inline padding inside an event (default --bk-space-1-5).
 * @cssprop --bk-calendar-event-font-size - Text size in an event (default --bk-text-xs).
 * @cssprop --bk-calendar-event-bg - Event background (default the soft colour of its tone).
 * @cssprop --bk-calendar-event-fg - Event text colour (default the text colour of its tone).
 * @cssprop --bk-calendar-event-border - Event border colour (default the solid colour of its tone).
 * @fires {CustomEvent<CalendarMonthSelectDetail>} select - The user chooses a day, several days or an event: `CustomEvent<{ start, end, event? }>`. It bubbles and is cancelable: `preventDefault()` stops the marking of the days.
 * @fires {CustomEvent<CalendarMonthMoveDetail>} move - `CustomEvent<{ event, start, end, oldStart, oldEnd }>` when the user drops an event on other days. It bubbles and is cancelable: with `uncontrolled`, cancel it to keep the event; else the app sets `start` and `end`.
 * @fires {Event} change - The user moved to another month (`value` changed).
 */
export declare class BkCalendarMonth extends LitElement {
    static properties: {
        value: {
            noAccessor: boolean;
        };
        maxEvents: {
            type: NumberConstructor;
            attribute: string;
        };
        firstDay: {
            type: NumberConstructor;
            attribute: string;
        };
        locale: {};
        timeZone: {
            attribute: string;
        };
        movable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        uncontrolled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        childEvents: {
            state: boolean;
        };
        moving: {
            state: boolean;
        };
        focusDay: {
            state: boolean;
        };
        sel: {
            state: boolean;
        };
        moreDay: {
            state: boolean;
        };
        tick: {
            state: boolean;
        };
    };
    /** Rows of event bars in a day (default 3). A day with more events shows "+N more" in the last row. */
    maxEvents: number;
    /** First day of the week: 0 or 7 = Sunday, 1 = Monday … Defaults to the week start of the locale. */
    firstDay: number | undefined;
    /** BCP 47 locale for names and times. Defaults to the nearest `lang`. */
    locale: string | undefined;
    /** IANA time zone (`Europe/Berlin`) of the month: "today" uses it, and the month shows events with an offset or `Z` in it. Default: the zone of the browser. */
    timeZone: string | undefined;
    /** The user can move events to other days (drag, or Ctrl+X and the arrow keys). */
    movable: boolean;
    /** For static markup: after a `move` that the app does not cancel, the calendar sets `start` and `end` of the event. */
    uncontrolled: boolean;
    private childEvents;
    /** The event that the user moves, and the days of the move. */
    private moving;
    /** The day that has the Tab stop ("" = `value`). */
    private focusDay;
    /** The chosen days, `from` and `to` inclusive (ISO). */
    private sel;
    /** The day whose popup is open ("" = closed). */
    private moreDay;
    /** The clock (ms), moved every minute. */
    private tick;
    private _value;
    private anchor;
    private drag?;
    private suppressClick;
    /** The Tab stop before a pointer press moved the focus. */
    private tabBeforePress;
    private focusPending;
    private popupPending;
    private returnFocus;
    private stopAnchor?;
    private timer?;
    private observer;
    private readonly i18n;
    /** The event under a press, until the drag starts. */
    private pressed?;
    private readonly dragger;
    constructor();
    /** Today in `time-zone`. */
    private get today();
    /** A day of the shown month, ISO `yyyy-mm-dd`. Default: today. */
    get value(): string;
    set value(v: string);
    private readEvents;
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get loc();
    private get weekStart();
    private get rows();
    /** The days of the grid, ISO: whole weeks from the week of the first day to the week of the last day. */
    private get dayList();
    /** The day that has the Tab stop: the last place of the user, else `value`. */
    private get tabDay();
    /** The events with their minutes and days; events that do not parse are left out. */
    private get events();
    /** The bars of each week row, the bars that fit and the number of hidden events of each day. */
    private layout;
    /** The time of an event for a bar: the start time of a timed event that starts on this day, else nothing. */
    private startTime;
    /** The time of an event in a list ("09:00–09:30", "All day"). */
    private timeText;
    /**
     * The accessible name of an event. It starts with the visible text (WCAG 2.5.3), then names the days and the time.
     * `shown` is the visible time of a bar; a row of the list (`list`) shows the title and the time.
     */
    private eventLabel;
    /** Moves `value` and fires change. */
    private show;
    private move;
    private goToday;
    /** Focuses the day that has the Tab stop. */
    focus(options?: FocusOptions): void;
    protected updated(changed: PropertyValues): void;
    private choose;
    /** Moves the Tab stop to a day; a day outside the grid shows its month. */
    private moveTo;
    private onKeydown;
    private dayOf;
    private onPointerDown;
    private onPointerOver;
    private onPointerUp;
    /** True while the container is narrow: the list of the focused day shows instead of the bars. */
    private get compact();
    private onClick;
    private onDayFocus;
    private onEventClick;
    /** Whether the user can move an event: `movable`, and the event is not `fixed` or `disabled`. */
    private canMove;
    /** The event of a bar. */
    private eventOf;
    /** The day (day number) under a point, or NaN. A layout read: only during a drag. */
    private dayAt;
    /** The days of a move, limited so that the event keeps at least one day in the grid. */
    private clampDays;
    /** The event after a move by `days`. */
    private shifted;
    /** The days and the time of an event, for the announcements of a move. */
    private whenText;
    private onBarPointerDown;
    private dragStart;
    private dragMove;
    private onBarKeydown;
    /** A key while an event is picked up: the arrow keys choose the days, Enter drops, Escape and Tab cancel. */
    private keyStep;
    /** The focus leaves the event during a keyboard move: cancel. */
    private onBarFocusOut;
    /** Ends a move. With `commit`, a drop on other days fires `move` and, with `uncontrolled`, sets the new times. */
    private finishMove;
    protected willUpdate(changed: PropertyValues): void;
    private get popup();
    private onMoreClick;
    private openPopup;
    /** Before the popup closes: the focus goes back to the button that opened it, if the focus is in the popup. */
    private onPopupBeforeToggle;
    private onPopupToggle;
    private renderItems;
    private renderBars;
    /** The preview of a move: the bars of the event at the new days, in the lanes that it gets there. */
    private renderPreview;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-calendar-month": BkCalendarMonth;
    }
}
//# sourceMappingURL=bk-calendar-month.d.ts.map