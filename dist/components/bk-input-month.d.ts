import { DateField, parseMonth } from "../internal/date-field.js";
import "#bk/i18n/parts/en/components/bk-input-month.js";
import "#bk/i18n/parts/de/components/bk-input-month.js";
import "#bk/i18n/parts/load/components/bk-input-month.js";
export { parseMonth };
/**
 * Month field with a styled month grid in its popup, in every browser. The sibling of `<bk-input-date>` for
 * `<input type="month">`: a billing period, a report month, the expiry of a card.
 *
 * ```html
 * <bk-input-month label="Report month" name="month" value="2026-11" min="2026-01"></bk-input-month>
 * ```
 *
 * - **Value**: `value`, `min` and `max` are months in the format of `<input type="month">`: `yyyy-mm`. The form
 *   submits that format.
 * - **Text**: the user can type the month in the numeric format of the locale (`11/2026` in English, `11.2026` in German,
 *   `2026/11` in Japanese). ISO `2026-11` always works.
 * - **Popup**: the calendar button (or Alt+↓) opens a `<bk-calendar selection="month">` in a modal dialog: a grid of
 *   the twelve months. The heading switches to a grid of years. A pick sets the month and closes the popup. Escape
 *   closes it and keeps the old month.
 * - **Form**: form-associated (`name`, `required`, reset, disabled fieldsets, `<label for>`). Validity reports
 *   `valueMissing`, `rangeUnderflow`, `rangeOverflow` and `badInput` (text that is not a month; `value` is then empty).
 *
 * The box has the shared text field extras of `<bk-input-text>`: `prefix`, `suffix`, `clearable`, the `icon`
 * shorthand and the `start` and `end` slots. The `--bk-input-date-*` tokens style this element too.
 *
 * Texts (i18n, in `locale` when set, else the nearest `lang`): `chooseMonth`, `monthInvalid`, `monthUnderflow`,
 * `monthOverflow`, `dateFormatMonth`, `dateFormatYear`, `valueRequired` and the keys of `<bk-calendar>`.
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
 * @csspart heading - The year button in the calendar header (exported from `<bk-calendar>`).
 * @csspart nav - The previous and next buttons (exported from `<bk-calendar>`).
 * @csspart day - Each month and year cell (exported from `<bk-calendar>`).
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
 * @fires {Event} input - On every edit of the text, when a month is picked and when the field is cleared.
 * @fires {Event} change - When an edit is committed (blur, Enter), a month is picked or the field is cleared.
 * @keyboard Alt + ↓ - In the text: open the month grid.
 * @keyboard ←, → - In the month grid: the previous or next month (mirrored in right-to-left text).
 * @keyboard ↑, ↓ - In the month grid: three months before or after.
 * @keyboard Home, End - In the month grid: the start or end of the row.
 * @keyboard PageUp, PageDown - In the month grid: the previous or next year.
 * @keyboard Enter, Space - In the month grid: pick the month.
 * @keyboard Escape - Close the popup and return to the text.
 * @a11y WAI-ARIA APG date picker dialog: the calendar button opens a modal dialog with a `grid` of months. The text stays typeable; the expected format is in the description.
 * @tag bk-input-month
 */
export declare class BkInputMonth extends DateField {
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
    /** Minimum month, `yyyy-mm`. */
    min: string | undefined;
    /** Maximum month, `yyyy-mm`. */
    max: string | undefined;
    /** Initial value, restored on form reset. The default is the `value` attribute. */
    defaultValue: string;
    private _value;
    /** The month as `yyyy-mm`, or "" (also while the text is not a valid month). */
    get value(): string;
    set value(v: string);
    /** The first day of the month as a Date at UTC midnight (like the native month input), or null. */
    get valueAsDate(): Date | null;
    set valueAsDate(date: Date | null);
    connectedCallback(): void;
    static styles: import("lit").CSSResultGroup[];
    /** The month in the numeric format of the locale (`11/2026`). */
    private formatMonth;
    /** The first and the last day of the limits, for the calendar. */
    private get dayMin();
    private get dayMax();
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
        "bk-input-month": BkInputMonth;
    }
}
//# sourceMappingURL=bk-input-month.d.ts.map