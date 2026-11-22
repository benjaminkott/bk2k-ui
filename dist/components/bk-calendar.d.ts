import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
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
    weekdayLong: Intl.DateTimeFormat;
    full: Intl.DateTimeFormat;
    long: Intl.DateTimeFormat;
    firstDay: number;
}
/** Formats, numeric field order and week start of a locale (cached). */
export declare function dateLocaleData(tag: string): DateLocaleData;
export interface CalendarSelectDetail {
    /** The picked day, ISO `yyyy-mm-dd`. */
    value: string;
    /** Range mode: the start of the range after this pick. */
    start?: string;
    /** Range mode: the end of the range after this pick ("" while the calendar waits for the end). */
    end?: string;
}
/**
 * An inline month calendar with month and year grids (WAI-ARIA APG grid keyboard model). Content,
 * not a container: no surface of its own, so it sits in a `<bk-surface>`, a card or a side panel;
 * `<bk-date-picker>` and `<bk-date-range-picker>` show it in their popup.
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
 *   `first-day-of-week` is set. Today is marked.
 * - **Picking** a day fires a cancelable `select` (`detail.value`, also when it is the selected day
 *   again); unless cancelled, `value` becomes that day and `change` fires if it changed.
 * - **Range** (`range`): the first pick sets `startValue`, the second `endValue` (a day before the
 *   start swaps them); the next pick starts a new range. While the end is open, the days between
 *   the start and the hovered or focused day show a preview. All days of the range have
 *   `aria-selected="true"`; the start and the end say so in their names, and a live region
 *   announces each step. `select` carries `detail.start`/`detail.end`; `change` fires when a range
 *   is complete. `value` is not used in range mode.
 * - **Months** (`months="2"`): shows that many months side by side; they wrap below each other
 *   where there is no room. Then the headings are text (no month/year grids) and the previous/next
 *   buttons move by one month.
 * - **Presets** (slot `presets`): any buttons beside the months. A click on an element with
 *   `data-start` and `data-end` (range mode) or `data-value` (single mode) picks that range or
 *   day, with the same `select` and `change` events as a pick in the grid.
 *
 * i18n keys: `previousMonth`, `nextMonth`, `previousYear`, `nextYear`, `previousYears`,
 * `nextYears`, `selectMonthYear`, `rangeStartDate`, `rangeEndDate`, `rangeStartChosen`,
 * `rangeChosen` (in `locale` when set, else the inherited language).
 *
 * @tag bk-calendar
 * @slot presets - Preset buttons beside the months (`data-start`/`data-end` or `data-value`).
 * @csspart header - The row with the heading and the previous/next buttons (one per month).
 * @csspart heading - The month/year button in the header (the month name with `months` > 1).
 * @csspart nav - The previous/next buttons.
 * @csspart grid - The grid (days, months or years); one per month.
 * @csspart day - Each day cell (also month and year cells in those views).
 * @csspart presets - The column that holds the presets slot.
 * @cssprop --bk-calendar-fg - Text colour (default --bk-text).
 * @cssprop --bk-calendar-heading-size - Month/year heading size (default --bk-text-md).
 * @cssprop --bk-calendar-header-gap - Space between the header and the grid (default --bk-space-2).
 * @cssprop --bk-calendar-month-gap - Space between the months and between presets and months (default --bk-space-components).
 * @cssprop --bk-calendar-presets-gap - Space between the preset buttons (default --bk-space-1).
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
 * @cssprop --bk-calendar-disabled-opacity - Opacity of out-of-range cells (default --bk-disabled-opacity).
 * @fires select - A day (or a preset) was picked; `detail.value` (ISO), in range mode also `detail.start`/`detail.end`. Bubbles; cancelable: `preventDefault()` keeps the selection.
 * @fires change - The selection changed by a pick: `value`, or in range mode a complete range.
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
        locale: {};
        firstDayOfWeek: {
            type: NumberConstructor;
            attribute: string;
        };
        size: {
            reflect: boolean;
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
    /** BCP 47 locale for names and texts. Defaults to the nearest `lang` (crossing shadow roots), else `<html lang>`. */
    locale: string | undefined;
    /** 0 or 7 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the locale's week start. */
    firstDayOfWeek: number | undefined;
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
    private _value;
    private _start;
    private _end;
    private focusPending;
    private focusForced;
    private focusOptions?;
    private readonly i18n;
    private readonly slots;
    constructor();
    /** The selected day as ISO `yyyy-mm-dd`, or "". Invalid dates are ignored, like a native date input. */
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