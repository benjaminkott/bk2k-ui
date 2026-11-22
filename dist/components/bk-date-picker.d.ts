import { DateField, parseDate } from "../internal/date-field.js";
export { parseDate };
/**
 * Date field with a styled calendar popup, in every browser.
 *
 * Looks like `<bk-input>`: the text stays typeable in the locale's numeric format (`01.11.2026` in
 * German, `11/01/2026` in US English; ISO `2026-11-01` always works). The calendar button opens a
 * non-modal dialog following the WAI-ARIA APG "Date Picker Dialog" pattern. The picker is the
 * behaviour (field, popup, focus, Esc, Tab kept inside); the calendar in it is a `<bk-calendar>`,
 * which can also be used inline and brings the grid keyboard: ←/→ ±1 day, ↑/↓ ±1 week, Home/End
 * start/end of week, PageUp/PageDown ±1 month, Shift+PageUp/PageDown ±1 year, Enter/Space pick.
 * The heading switches to month and year grids. Alt+↓ in the text opens the calendar too. Month
 * and weekday names come from `Intl`, so every locale works.
 *
 * Behaves like `<input type="date">`: `value`, `min`, `max` are ISO `yyyy-mm-dd`; form-associated
 * (`name`, `required`, reset, disabled fieldsets, `<label for>`); validity reports `valueMissing`,
 * `rangeUnderflow`, `rangeOverflow` and `badInput` (text that is not a date; `value` is then empty).
 * The calendar lives in the top layer, so dialogs and cards never clip it. For a start and an end
 * date use `<bk-date-range-picker>`; for a date and a time put a `<bk-time-field>` next to it.
 *
 * Texts come from the i18n catalog (src/i18n.ts, overridable with registerTranslations()) in the
 * nearest `lang`, or in `locale` when set: `chooseDate`, `dateUnderflow`, `dateOverflow`,
 * `dateInvalid`, `dateFormatDay`, `dateFormatMonth`, `dateFormatYear`, plus the keys of
 * `<bk-calendar>`. The `valueMissing` message is the browser's own, as on native inputs.
 *
 * The box has the shared text field extras of `<bk-input>`: `prefix` and `suffix` (short fixed
 * text, read as part of the description), `clearable` (a clear button while the field has text;
 * not in the tab order, it empties the value and fires `input` and `change`), the `icon`
 * shorthand and the `start` and `end` slots.
 *
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The native text `<input>`.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart trigger - The calendar button.
 * @csspart calendar - The popup dialog (the overlay surface).
 * @csspart heading - The month/year button in the calendar header (exported from `<bk-calendar>`).
 * @csspart nav - The previous/next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell, also month and year cells in those views (exported from `<bk-calendar>`).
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
 * @fires input - On every edit of the text, when a date is picked and when the field is cleared.
 * @fires change - When an edit is committed (blur, Enter), a date is picked or the field is cleared.
 *
 * @tag bk-date-picker
 */
export declare class BkDatePicker extends DateField {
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
        value: {
            noAccessor: boolean;
        };
    };
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private _value;
    /** The date as ISO `yyyy-mm-dd`, or "" (also while the text is not a valid date). */
    get value(): string;
    set value(v: string);
    /** The value as a Date at UTC midnight (like the native date input), or null. */
    get valueAsDate(): Date | null;
    set valueAsDate(date: Date | null);
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    protected get chooseText(): string;
    protected displayText(): string;
    protected parseText(text: string): void;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** The calendar's pick: the picker owns the value, so it takes over and closes. */
    private onCalendarSelect;
    protected renderCalendar(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-date-picker": BkDatePicker;
    }
}
//# sourceMappingURL=bk-date-picker.d.ts.map