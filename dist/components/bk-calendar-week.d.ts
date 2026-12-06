import { LitElement, type PropertyValues } from "lit";
import type { BkCalendarEvent } from "./bk-calendar-event.js";
import "./bk-button.js";
import "./bk-calendar-event.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
import "#bk/i18n/parts/en/components/bk-calendar-week.js";
import "#bk/i18n/parts/de/components/bk-calendar-week.js";
import "#bk/i18n/parts/load/components/bk-calendar-week.js";
export interface CalendarWeekSelectDetail {
    /** Start of the chosen range, `yyyy-mm-ddThh:mm` (local time). */
    start: string;
    /** End of the chosen range, `yyyy-mm-ddThh:mm`. */
    end: string;
    /** Set when the user activates an event block (`start` and `end` are the values of the event). */
    event?: BkCalendarEvent;
}
/**
 * A week (or day) schedule: days as columns, the hours as rows, events as blocks, a line for "now". Use it for
 * bookings, team calendars, shift and room plans. It is content, not a container, and draws no surface. Put it in a
 * card or a panel. The month grid is `<bk-calendar>`.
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
 * The component does not move an event by drag. The app handles `select` (`detail.event`) and opens its own editor.
 *
 * i18n keys: `weekView`, `weekPrevious`, `weekNext`, `today`.
 *
 * @keyboard ←, → - Move to the day before or after (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - Move to the slot before or after.
 * @keyboard Shift + ↑, Shift + ↓ - Extend the range inside the day.
 * @keyboard Home, End - First and last day. With Ctrl: first and last cell.
 * @keyboard Enter, Space - Choose the slot or the range (fires `select`).
 * @keyboard PageUp, PageDown - Previous and next week.
 * @keyboard Escape - Clear the range.
 * @a11y WAI-ARIA APG grid: one Tab stop in the cells (roving). Column headers name the days and row headers name the times. `aria-current="date"` marks today. Events are buttons after the grid, named with their title and time, at least `--bk-target-min` high (a short event extends into the next slot). The now line is decoration.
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
 * @cssprop --bk-calendar-week-slot-height - Height of one slot, at least 24px of target (default --bk-space-8).
 * @cssprop --bk-calendar-week-day-width - Minimum width of a day column (default 4 × --bk-space-8); the week scrolls sideways below it.
 * @cssprop --bk-calendar-week-time-width - Width of the time column (default --bk-space-16).
 * @cssprop --bk-calendar-week-head-height - Height of the day headings (default --bk-space-12).
 * @cssprop --bk-calendar-week-max-height - Height after which the grid scrolls (default none).
 * @cssprop --bk-calendar-week-line - Colour of the hour lines (default --bk-line).
 * @cssprop --bk-calendar-week-today-bg - Background of today's column (default --bk-layer-sunken-bg).
 * @cssprop --bk-calendar-week-selected-bg - Background of the chosen slots (default --bk-selected).
 * @cssprop --bk-calendar-week-now - Colour of the now line (default --bk-danger-solid).
 * @cssprop --bk-calendar-week-time-color - Colour of the time labels (default --bk-text-muted).
 * @cssprop --bk-calendar-week-title-size - Size of the range title (default --bk-text-md).
 * @cssprop --bk-calendar-event-radius - Corner radius of an event (default --bk-radius-sm).
 * @cssprop --bk-calendar-event-padding - Padding inside an event (default --bk-space-1-5).
 * @cssprop --bk-calendar-event-gap - Space between an event and the edge of its lane or the next event (default 0: the borders of the events separate them, and no strip of a slot is too small to click).
 * @cssprop --bk-calendar-event-font-size - Text size in an event (default --bk-text-xs).
 * @cssprop --bk-calendar-event-bg - Event background (default the soft colour of its tone).
 * @cssprop --bk-calendar-event-fg - Event text colour (default the text colour of its tone).
 * @cssprop --bk-calendar-event-border - Event border colour (default the solid colour of its tone).
 * @fires {CustomEvent<CalendarWeekSelectDetail>} select - The element fires `CustomEvent<{ start, end, event? }>` when the user chooses a slot, a range or an event. It bubbles and is cancelable: `preventDefault()` stops the marking of the range.
 * @fires {Event} change - The user moved to another week (`value` changed).
 */
export declare class BkCalendarWeek extends LitElement {
    static properties: {
        value: {
            noAccessor: boolean;
        };
        days: {
            type: NumberConstructor;
        };
        startHour: {
            type: NumberConstructor;
            attribute: string;
        };
        endHour: {
            type: NumberConstructor;
            attribute: string;
        };
        step: {
            type: NumberConstructor;
        };
        firstDay: {
            type: NumberConstructor;
            attribute: string;
        };
        locale: {};
        timeZone: {
            attribute: string;
        };
        childEvents: {
            state: boolean;
        };
        pos: {
            state: boolean;
        };
        sel: {
            state: boolean;
        };
        tick: {
            state: boolean;
        };
    };
    /** Number of day columns, 1 to 7 (default 7). */
    days: number;
    /** First hour of the grid, 0 to 23 (default 8). */
    startHour: number;
    /** End of the grid, after this hour (default 18; 24 runs to midnight). */
    endHour: number;
    /** Length of a slot in minutes (default 30). */
    step: number;
    /** First day of the week with `days="7"`: 0 or 7 = Sunday, 1 = Monday … Defaults to the week start of the locale. */
    firstDay: number | undefined;
    /** BCP 47 locale for names and times. Defaults to the nearest `lang`. */
    locale: string | undefined;
    /** IANA time zone (`Europe/Berlin`) of the grid: "today" and the now line use it. The grid shows events with an offset or `Z` (`2026-11-24T09:00Z`) in this zone. Events without an offset are wall-clock times and the grid does not convert them. Default: the zone of the browser. */
    timeZone: string | undefined;
    private childEvents;
    /** The slot that has the Tab stop: day column and slot row. */
    private pos;
    /** The chosen slots in one day, `from` and `to` inclusive. */
    private sel;
    /** The clock (ms), moved every minute. */
    private tick;
    private _value;
    private anchor;
    private drag?;
    private suppressClick;
    private focusPending;
    private timer?;
    private observer;
    private readonly i18n;
    constructor();
    /** Today and the minute of the day in `time-zone`. */
    private get clock();
    /** Minutes (wall clock) of an event time; one with an offset is converted to `time-zone`. */
    private minutes;
    /** A day of the shown week, ISO `yyyy-mm-dd`. Default: today. */
    get value(): string;
    set value(v: string);
    private readEvents;
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get loc();
    private get dayCount();
    private get from();
    private get to();
    private get slotMinutes();
    private get slotCount();
    /** The days of the grid, ISO. */
    private get dayList();
    /** The minute of the day at which a slot starts. */
    private slotStart;
    private move;
    private goToday;
    /** The slot that has the Tab stop: the last place of the user, otherwise the day of today in view (otherwise the first day) at the current slot (otherwise the first slot). */
    private get tabPos();
    /** The cell at a place. */
    private cellAt;
    /** Focuses the slot that has the Tab stop. */
    focus(options?: FocusOptions): void;
    protected updated(changed: PropertyValues): void;
    private rangeOf;
    private choose;
    private onCellKeydown;
    private placeOf;
    private onPointerDown;
    private onPointerOver;
    private onPointerUp;
    private onCellFocus;
    private onCellClick;
    private onEventClick;
    private renderEvents;
    private renderNow;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-calendar-week": BkCalendarWeek;
    }
}
//# sourceMappingURL=bk-calendar-week.d.ts.map