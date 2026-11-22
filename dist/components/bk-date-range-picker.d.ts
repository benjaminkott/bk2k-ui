import { DateField, parseDateRange } from "../internal/date-field.js";
import { type BkCalendar } from "./bk-calendar.js";
export { parseDateRange };
/**
 * Field for a date range (a start and an end date) with a two-month range calendar in its popup.
 *
 * The sibling of `<bk-date-picker>`, like `<bk-range-slider>` is the sibling of `<bk-slider>`: the
 * same field, popup and keyboard, but two values. The box shows the range formatted with
 * `Intl.DateTimeFormat.formatRange` in the locale (`01.–07.11.2026`, `11/1/2026 – 11/7/2026`) and
 * stays typeable: two dates with a dash between them, the shortened form above, or one date for a
 * one-day range. The calendar button (or Alt+↓) opens a non-modal dialog with a
 * `<bk-calendar range>` (APG "Date Picker Dialog"): the first pick sets the start, the second the
 * end, with a preview of the range on hover and on keyboard focus; then the popup closes. Escape
 * closes it and keeps the old range.
 *
 * - **Presets**: put buttons with `data-start`/`data-end` (ISO) in the `presets` slot; they show
 *   beside the months, take part in the popup's Tab order and pick their range.
 * - **Form**: submits two entries under `name` (`name=start&name=end`, ISO `yyyy-mm-dd`), like
 *   `<bk-range-slider>`. `required` needs both dates. Validity: `valueMissing`, `badInput` (text
 *   that is not a range), `rangeUnderflow` (start before `min`), `rangeOverflow` (end after `max`).
 *   Resets to the `start-value`/`end-value` attributes; follows a disabled `<fieldset>`.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseDateRange`,
 * `dateRangeInvalid`, `dateUnderflow`, `dateOverflow`, the date format letters and the keys of
 * `<bk-calendar>`. The `--bk-date-picker-*` tokens style this element too.
 *
 * The box has the shared text field extras of `<bk-input>`: `prefix` and `suffix` (short fixed
 * text, read as part of the description), `clearable` (a clear button while the field has text;
 * not in the tab order, it empties the value and fires `input` and `change`), the `icon`
 * shorthand and the `start` and `end` slots.
 *
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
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
 * @csspart heading - The month headings (exported from `<bk-calendar>`).
 * @csspart nav - The previous/next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-date-picker-font-size - Text size inside the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-date-picker-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-date-picker-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-date-picker-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-date-picker-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-date-picker-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-date-picker-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-date-picker-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input>`.
 * @fires input - On every edit of the text, when a range is picked and when the field is cleared.
 * @fires change - When an edit is committed (blur, Enter), a range is picked or the field is cleared.
 *
 * @tag bk-date-range-picker
 */
export declare class BkDateRangePicker extends DateField {
    static properties: {
        name: {
            reflect: boolean;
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
        min: {};
        max: {};
        placeholder: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        locale: {};
        firstDayOfWeek: {
            type: NumberConstructor;
            attribute: string;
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
    };
    /** Number of months in the calendar (default 2; they wrap below each other where there is no room). */
    months: number;
    /** Returns true for days that cannot be picked in the calendar (ISO `yyyy-mm-dd` in). */
    isDateDisabled: ((iso: string) => boolean) | undefined;
    /** Initial start, restored on form reset. Defaults to the `start-value` attribute. */
    defaultStartValue: string;
    /** Initial end, restored on form reset. Defaults to the `end-value` attribute. */
    defaultEndValue: string;
    private _start;
    private _end;
    constructor();
    /** The first day as ISO `yyyy-mm-dd`, or "" (also while the text is not a valid range). */
    get startValue(): string;
    set startValue(v: string);
    /** The last day as ISO `yyyy-mm-dd`, or "". */
    get endValue(): string;
    set endValue(v: string);
    private setRange;
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get chooseText(): string;
    protected get placeholderText(): string;
    protected displayText(): string;
    protected parseText(text: string): void;
    protected formValue(): FormData | null;
    protected formState(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected prepareCalendar(cal: BkCalendar): void;
    /** The calendar completed a range (a second pick or a preset): take it over and close. */
    private onCalendarChange;
    protected renderCalendar(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-date-range-picker": BkDateRangePicker;
    }
}
//# sourceMappingURL=bk-date-range-picker.d.ts.map