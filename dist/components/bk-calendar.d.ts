import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/grid.js";
export type DatePart = "day" | "month" | "year";
export type CalendarView = "days" | "months" | "years";
export declare const toIso: (y: number, m: number, d: number) => string;
export declare const daysIn: (y: number, m: number) => number;
export declare function dateParts(iso: string): {
    y: number;
    m: number;
    d: number;
};
/** A valid ISO date string (years 1–9999) or null. */
export declare function validIso(s: string | null | undefined): string | null;
/** The ISO date as a Date at UTC midnight. */
export declare function utc(iso: string): Date;
export declare function fromUtc(date: Date): string;
export declare function addDays(iso: string, n: number): string;
/** Adds months, keeping the day where possible (Jan 31 + 1 month = Feb 28/29). */
export declare function addMonths(iso: string, n: number): string;
/** The ISO 8601 week number (1–53) of a day: the week that holds its Thursday (weeks start on Monday). */
export declare function isoWeek(iso: string): number;
/** Today in the local time zone, ISO. */
export declare function todayIso(): string;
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
/** Formats, numeric field order and week start of a locale (cached). */
export declare function dateLocaleData(tag: string): DateLocaleData;
/** What `dayInfo` returns for a day: a tone (the colour of the mark) and a label (read with the day, listed in the legend). */
export interface CalendarDayInfo {
    tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
    label: string;
}
export interface CalendarSelectDetail {
    /** The picked day, ISO `yyyy-mm-dd`. */
    value: string;
    /** Multiple mode: all picked days after this pick, ISO, sorted. */
    values?: string[];
    /** Range mode: the start of the range after this pick. */
    start?: string;
    /** Range mode: the end of the range after this pick ("" while the calendar waits for the end). */
    end?: string;
}
/**
 * An inline month calendar to pick a date or a range.
 *
 * It has month and year grids (WAI-ARIA APG grid keyboard model). Content, not a container: no
 * surface of its own, so it sits in a `<bk-surface>`, a card or a side panel; `<bk-input-date>` and
 * `<bk-input-date-range>` show it in their popup.
 *
 * ```html
 * <bk-calendar value="2026-11-12" min="2026-11-01"></bk-calendar>
 * <bk-calendar range months="2" start-value="2026-11-12" end-value="2026-11-19"></bk-calendar>
 * ```
 *
 * - **Keyboard** in the grid: ←/→ ±1 day, ↑/↓ ±1 week, Home/End start/end of the week,
 *   PageUp/PageDown ±1 month, Shift+PageUp/PageDown ±1 year, Enter/Space pick. One cell is the
 *   Tab stop (roving tabindex). The heading button switches to a month grid and a 12-year grid
 *   (the same keys move there; Enter goes back down a level).
 * - **Dates** are ISO `yyyy-mm-dd`: `value`, `min`, `max` (days outside are disabled and the
 *   keyboard stays inside). `isDateDisabled` disables single days (weekends, holidays); the
 *   keyboard still reaches them, but they cannot be picked. Month and weekday names come from
 *   `Intl` in `locale` (default: the nearest `lang`), the week starts by locale unless
 *   `first-day` is set. The calendar marks today.
 * - **Picking** a day fires a cancelable `select` (`detail.value`, also when it is the selected day
 *   again); unless cancelled, `value` becomes that day and `change` fires if it changed.
 * - **Range** (`range`): the first pick sets `startValue`, the second `endValue` (a day before the
 *   start swaps them); the next pick starts a new range. While the end is open, the days between
 *   the start and the hovered or focused day show a preview. All days of the range have
 *   `aria-selected="true"`. The start and the end say so in their names, and a live region
 *   announces each step. `select` carries `detail.start`/`detail.end`; `change` fires when a range
 *   is complete. `value` is not used in range mode.
 * - **Multiple days** (`selection="multiple"`): a pick toggles the day in `values` (an array of ISO dates; in
 *   HTML a comma separated list). All picked days have `aria-selected="true"` and the grid is
 *   `aria-multiselectable`. `select` carries `detail.values` (the days after the pick); `change` fires
 *   when the set changed. `range` wins over `selection`; `value` is not used.
 * - **Week numbers** (`week-numbers`): a first column with the ISO 8601 week number of each row
 *   (the week that holds its Thursday). Each number is a row header named "Week 47". Not a click target.
 * - **Months** (`months="2"`): shows that many months side by side; they wrap below each other
 *   where there is no room. Then the headings are text (no month/year grids) and the previous/next
 *   buttons move by one month.
 * - **Day marks** (`dayInfo`): a function `(iso) => { tone, label } | undefined` for holidays, bookings
 *   or load. A marked day shows a dot in the tone; the label is part of the name of the day ("Thursday,
 *   24 December 2026, Holiday"), so colour is never the only signal. `legend` adds a list under the
 *   months with one entry (dot and label) for each mark in view. The legend is not a Tab stop. Marks do not
 *   disable a day: use `isDateDisabled` for that. Call `requestUpdate()` after the data behind `dayInfo` changes.
 * - **Swipe**: a horizontal drag with a finger or a pen changes the page (a month, or a year in the
 *   month grid): left shows the next one, right the previous one (reversed in right-to-left text). A
 *   vertical scroll is not blocked. The new page slides in, but not with reduced motion.
 * - **Presets** (slot `presets`): any buttons beside the months. A click on an element with
 *   `data-start` and `data-end` (range mode) or `data-value` (single mode) picks that range or
 *   day, with the same `select` and `change` events as a pick in the grid.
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
 * @csspart presets - The column that holds the presets slot.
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
 * @fires {CustomEvent<CalendarSelectDetail>} select - A day (or a preset) was picked; `detail.value` (ISO), in range mode also `detail.start`/`detail.end`. Bubbles; cancelable: `preventDefault()` keeps the selection.
 * @fires {Event} change - The selection changed by a pick: `value`, or in range mode a complete range.
 * @keyboard ←, → - The previous or next day; the arrows follow the writing direction.
 * @keyboard ↑, ↓ - The same day a week before or after.
 * @keyboard Home, End - The start or end of the week.
 * @keyboard PageUp, PageDown - The previous or next month (with Shift: year).
 * @keyboard Enter, Space - Pick the focused day.
 * @a11y WAI-ARIA APG date grid: the days are a `grid` with one day in the tab order. The buttons for the previous and next month are native buttons, and a live region says the month that shows.
 */
export declare class BkCalendar extends LitElement {
    static properties: {
        value: {
            noAccessor: boolean;
        };
        startValue: {
            attribute: string;
            noAccessor: boolean;
        };
        endValue: {
            attribute: string;
            noAccessor: boolean;
        };
        range: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        months: {
            type: NumberConstructor;
        };
        min: {};
        max: {};
        isDateDisabled: {
            attribute: boolean;
        };
        dayInfo: {
            attribute: boolean;
        };
        legend: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        locale: {};
        firstDay: {
            type: NumberConstructor;
            attribute: string;
        };
        weekNumbers: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        selection: {
            reflect: boolean;
            useDefault: boolean;
        };
        values: {
            converter: {
                fromAttribute: (v: string | null) => string[];
            };
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        view: {
            state: boolean;
        };
        focusDate: {
            state: boolean;
        };
        pageStart: {
            state: boolean;
        };
        previewDate: {
            state: boolean;
        };
        announcement: {
            state: boolean;
        };
        slide: {
            state: boolean;
        };
    };
    /** Picks a range (start and end) instead of one day. */
    range: boolean;
    /** Number of months shown side by side (default 1). */
    months: number;
    /** Minimum date, ISO `yyyy-mm-dd`. */
    min: string | undefined;
    /** Maximum date, ISO `yyyy-mm-dd`. */
    max: string | undefined;
    /** Returns true for days that cannot be picked (ISO `yyyy-mm-dd` in). */
    isDateDisabled: ((iso: string) => boolean) | undefined;
    /** Marks days: returns a tone and a label for a day (ISO `yyyy-mm-dd` in), or nothing. The label joins the name of the day. */
    dayInfo: ((iso: string) => CalendarDayInfo | undefined) | undefined;
    /** Lists the marks in view (dot and label) under the months. */
    legend: boolean;
    /** BCP 47 locale for names and texts. Defaults to the nearest `lang` (crossing shadow roots), else `<html lang>`. */
    locale: string | undefined;
    /** First day of the week: 0 or 7 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the locale's week start. */
    firstDay: number | undefined;
    /** Shows the ISO week number in a first column. */
    weekNumbers: boolean;
    /** `single` (default) or `multiple`: picks toggle days in `values`. */
    selection: "single" | "multiple";
    /** Multiple mode: the picked days, ISO `yyyy-mm-dd`, sorted. Invalid and double entries drop out. */
    values: string[];
    /** Cell size: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Shows the calendar without letting anyone pick or navigate. */
    disabled: boolean;
    private view;
    /** The day that has (or gets) keyboard focus; the visible months always contain it. */
    private focusDate;
    /** The first day of the first visible month ("" = the month of focusDate). */
    private pageStart;
    /** Range mode with an open end: the hovered or focused day the preview runs to. */
    private previewDate;
    /** Text of the live region for range steps. */
    private announcement;
    /** Direction of the slide after a page change ("" at rest). */
    private slide;
    private _value;
    private _start;
    private _end;
    /** The marks in the months of the last render, by legend key (tone and label). */
    private marks;
    /** A finger or pen drag in progress: where it began. */
    private swipe?;
    private focusPending;
    private focusForced;
    private focusOptions?;
    private readonly i18n;
    private readonly slots;
    constructor();
    /** The selected day as ISO `yyyy-mm-dd`, or "". The calendar ignores invalid dates, like a native date input. */
    get value(): string;
    set value(v: string);
    /** Range mode: the first day of the range, ISO `yyyy-mm-dd`, or "". */
    get startValue(): string;
    set startValue(v: string);
    /** Range mode: the last day of the range, ISO `yyyy-mm-dd`, or "" while the end is open. */
    get endValue(): string;
    set endValue(v: string);
    static styles: import("lit").CSSResult[];
    /** Shows the month of the selection (else today) in the day view, as on opening a fresh calendar. */
    reset(): void;
    /** Focuses the Tab-stop cell (the selected day, else today, kept within min/max). */
    focus(options?: FocusOptions): void;
    /** The focusable parts in Tab order (presets, header buttons, then the grid's Tab stop), for hosts that keep Tab inside. */
    get tabStops(): HTMLElement[];
    private get monthCount();
    /** Multiple days mode (`range` wins). */
    private get multiple();
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private get loc();
    /** Translates a catalog key in `locale` when set, else in the inherited language. */
    private tr;
    private get weekStart();
    private inRange;
    /** In min/max and not refused by isDateDisabled. */
    private selectable;
    private clamp;
    private moveFocus;
    /** True while a range has a start and waits for its end. */
    private get pending();
    private pick;
    /** Range mode: fires select, then sets the range, announces it and fires change once it is complete. */
    private applyRange;
    private onPresetClick;
    /** Shifts the visible page: a month, a year or twelve years depending on the view. */
    private page;
    private onHeadingClick;
    private onCellActivate;
    private onGridClick;
    private onPointerOver;
    private onSwipeStart;
    private onSwipeEnd;
    private onPointerLeave;
    private onGridKeydown;
    private cellKey;
    private yearPageStart;
    private renderCell;
    /** The range to draw: [low, high, preview?], or [] without a start. */
    private band;
    private renderDays;
    private monthInRange;
    private renderMonths;
    private renderYears;
    /** One month (or the month/year grid): its header and its grid. */
    private renderPage;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-calendar": BkCalendar;
    }
}
//# sourceMappingURL=bk-calendar.d.ts.map