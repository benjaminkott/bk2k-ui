import { DateField, parseDateRange, parseRelative, resolveRelative } from "../internal/date-field.js";
import { type BkCalendar } from "./bk-calendar.js";
import "./bk-button.js";
import "./bk-input-time.js";
import "#bk/i18n/parts/en/components/bk-input-date-range.js";
import "#bk/i18n/parts/de/components/bk-input-date-range.js";
import "#bk/i18n/parts/load/components/bk-input-date-range.js";
export { parseDateRange, parseRelative, resolveRelative };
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
export declare class BkInputDateRange extends DateField {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        validationText: {
            state: boolean;
        };
        externalLabel: {
            state: boolean;
        };
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        hint: {};
        error: {};
        icon: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        prefixText: {
            attribute: string;
        };
        suffixText: {
            attribute: string;
        };
        clearable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        min: {};
        max: {};
        placeholder: {};
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
        enterKeyHint: {
            attribute: string;
        };
        readonly: {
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
        autofocus: {
            type: BooleanConstructor;
        };
        text: {
            state: boolean;
        };
        expanded: {
            state: boolean;
        };
        startValue: {
            attribute: string;
            noAccessor: boolean;
        };
        endValue: {
            attribute: string;
            noAccessor: boolean;
        };
        months: {
            type: NumberConstructor;
        };
        isDateDisabled: {
            attribute: boolean;
        };
        relative: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        timeZone: {
            attribute: string;
        };
        time: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        recentKey: {
            attribute: string;
        };
    };
    /** Also accepts relative moments (`now-15m`, `now/d`); the field keeps the text. */
    relative: boolean;
    /** IANA time zone (`Europe/Berlin`) in which relative moments and `resolve()` read "now": `now/d` is midnight there. Default: the browser's zone. */
    timeZone: string | undefined;
    /** Values have a time (`yyyy-mm-ddThh:mm`); the popup has time fields. */
    time: boolean;
    /** Stores the last committed ranges in the app state (entry `date-range:<recent-key>`) and lists them in the popup. */
    recentKey: string | undefined;
    /** Number of months in the calendar (default 2; they wrap below each other where there is no room). */
    months: number;
    /** Returns true for days that cannot be picked in the calendar (the argument is an ISO `yyyy-mm-dd` date). */
    isDateDisabled: ((iso: string) => boolean) | undefined;
    /** Initial start, restored on form reset. The default is the `start-value` attribute. */
    defaultStartValue: string;
    /** Initial end, restored on form reset. The default is the `end-value` attribute. */
    defaultEndValue: string;
    private _start;
    private _end;
    /** Times of the time fields, `HH:MM`. */
    private startTime;
    private endTime;
    private recent;
    constructor();
    /**
     * The first moment, or "" (also while the text is not a valid range): an ISO day `yyyy-mm-dd`, with `time` a day
     * and a time `yyyy-mm-ddThh:mm`, with `relative` also an expression such as `now-15m`.
     */
    get startValue(): string;
    set startValue(v: string);
    /** The last moment, in the same forms as `startValue`, or "". */
    get endValue(): string;
    set endValue(v: string);
    private setRange;
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get chooseText(): string;
    protected get placeholderText(): string;
    /** One moment for the box: a relative expression as typed, a day in the locale's format, with a time after it. */
    private formatMoment;
    protected displayText(): string;
    protected parseText(text: string): void;
    /** The moments of the range as dates, read against `now` (default: the clock). Null while the range is incomplete. */
    resolve(now?: Date): {
        start: Date;
        end: Date;
    } | null;
    /** The day of a moment, ISO, for the calendar ("" while there is none). */
    private dayOf;
    protected formValue(): FormData | null;
    protected formState(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected prepareCalendar(cal: BkCalendar): void;
    /** Joins a day and the time of a time field. */
    private stamp;
    /** The calendar completes a range (a second pick or a preset): the picker takes it over and closes (with `time`: it stays open for the times). */
    private onCalendarChange;
    /** A time field changed: the range keeps its days and uses the new time. */
    private onTimeChange;
    /** A preset with a relative range, or a recent entry. */
    protected onPopupClick(e: Event): void;
    /** The user committed a complete range: remember it. */
    protected onCommit(): void;
    protected get tabStops(): HTMLElement[];
    private renderRecent;
    protected renderCalendar(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-date-range": BkInputDateRange;
    }
}
//# sourceMappingURL=bk-input-date-range.d.ts.map