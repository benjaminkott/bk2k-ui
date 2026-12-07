import { DateField, parseWeek } from "../internal/date-field.js";
import "#bk/i18n/parts/en/components/bk-input-week.js";
import "#bk/i18n/parts/de/components/bk-input-week.js";
import "#bk/i18n/parts/load/components/bk-input-week.js";
export { parseWeek };
/**
 * Week field with a styled calendar in its popup, in every browser. The sibling of `<bk-input-date>` for
 * `<input type="week">`: a sprint, a shift plan, a time sheet.
 *
 * ```html
 * <bk-input-week label="Sprint" name="sprint" value="2026-W46" week-numbers></bk-input-week>
 * ```
 *
 * - **Value**: `value`, `min` and `max` are ISO 8601 weeks in the format of `<input type="week">`: `2026-W46`. A week
 *   starts on Monday, and the week 1 contains the first Thursday of the year. The form submits that format.
 * - **Text**: the box shows the week in the language of the field ("Week 46, 2026", "KW 46/2026"). The user can type a
 *   week number and a year in any order (`46 2026`, `2026-W46`). A week number alone is a week of the current year.
 * - **Popup**: the calendar button (or Alt+↓) opens a `<bk-calendar selection="week">` in a modal dialog. Its rows start on
 *   Monday, and a pick of any day selects the whole week. Then the popup closes. Escape closes it and keeps the old
 *   week. `week-numbers` shows the number of each row.
 * - **Form**: form-associated (`name`, `required`, reset, disabled fieldsets, `<label for>`). Validity reports
 *   `valueMissing`, `rangeUnderflow`, `rangeOverflow` and `badInput` (text that is not a week; `value` is then empty).
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix`, `suffix`, `clearable`, the `icon`
 * shorthand and the `start` and `end` slots. The `--bk-input-date-*` tokens style this element too.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseWeek`, `weekOfYear`, `weekInvalid`, `weekUnderflow`,
 * `weekOverflow`, `dateFormatWeek`, `dateFormatYear`, `valueRequired` and the keys of `<bk-calendar>`.
 *
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the calendar button.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control. It replaces the `hint` text. The control uses it as its description.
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
 * @csspart nav - The previous and next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each day cell, also month and year cells in those views (exported from `<bk-calendar>`).
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-date-font-size - Text size inside the box (default from `size`).
 * @cssprop --bk-input-date-trigger-color - Calendar button icon colour (default --bk-text-muted).
 * @cssprop --bk-input-date-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-date-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-date-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-input-date-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-date-popup-padding - Popup inner padding (default --bk-space-3).
 * @cssprop --bk-input-date-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-calendar-* - The calendar tokens apply to the calendar in the popup, see `<bk-calendar>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, when a week is picked and when the field is cleared.
 * @fires {Event} change - When an edit is committed (blur, Enter), a week is picked or the field is cleared.
 * @keyboard Alt + ↓ - In the text: open the calendar.
 * @keyboard ←, → - In the calendar: the previous or next day (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - In the calendar: the week before or after.
 * @keyboard Home, End - In the calendar: Monday or Sunday of the week.
 * @keyboard PageUp, PageDown - In the calendar: the previous or next month (with Shift: year).
 * @keyboard Enter, Space - In the calendar: pick the week of the focused day.
 * @keyboard Escape - Close the calendar and return to the text.
 * @a11y WAI-ARIA APG date picker dialog: the calendar button opens a modal dialog with a `grid` of days. The name of each day includes its week. The text stays typeable; the expected format is in the description.
 * @tag bk-input-week
 */
export declare class BkInputWeek extends DateField {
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
        value: {
            noAccessor: boolean;
        };
    };
    /** Minimum week, `yyyy-Www`. */
    min: string | undefined;
    /** Maximum week, `yyyy-Www`. */
    max: string | undefined;
    /** Initial value, restored on form reset. The default is the `value` attribute. */
    defaultValue: string;
    private _value;
    /** The week as `yyyy-Www` (`2026-W46`), or "" (also while the text is not a valid week). */
    get value(): string;
    set value(v: string);
    /** The Monday of the week as a Date at UTC midnight (like the native week input), or null. */
    get valueAsDate(): Date | null;
    set valueAsDate(date: Date | null);
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    /** The week in the language of the field ("Week 46, 2026"). */
    private formatWeek;
    protected get chooseText(): string;
    protected get placeholderText(): string;
    protected displayText(): string;
    protected parseText(text: string): void;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** The pick of the calendar: the field sets the value, so it takes the pick and closes. */
    private onCalendarSelect;
    protected renderCalendar(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-week": BkInputWeek;
    }
}
//# sourceMappingURL=bk-input-week.d.ts.map