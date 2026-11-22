import { type CSSResultGroup, type PropertyValues, type TemplateResult } from "lit";
import { type MessageKey } from "../i18n.js";
import { type BkCalendar } from "../components/bk-calendar.js";
import { TextField } from "./text-field.js";
import "../components/bk-calendar.js";
import "../components/bk-icon.js";
/** Turns digits of other scripts into ASCII digits, so typed dates parse in every locale. */
export declare function asciiDigits(text: string): string;
export declare function parseDate(text: string, locale: string): string | null;
/**
 * Parses a typed range: two dates with a range separator (`01.11.2026 – 07.11.2026`), also the
 * shortened form of `Intl.DateTimeFormat.formatRange` where one side leaves out the shared parts
 * (`01.–07.11.2026`, `01.11. – 07.12.2026`), six number groups without a separator, or one date
 * (a one-day range). Start and end are sorted. Returns `[start, end]` (ISO) or null.
 */
export declare function parseDateRange(text: string, locale: string): [string, string] | null;
/**
 * Shared behaviour of `bk-date-picker` and `bk-date-range-picker`: a typeable text field with a
 * calendar button that opens a non-modal dialog with a `bk-calendar` (WAI-ARIA APG "Date Picker
 * Dialog": focus moves into the calendar, Tab stays inside, Escape and a pick return focus to the
 * text). The box has the shared text field extras (TextField): `prefix`, `suffix`, `clearable`,
 * the `start` and `end` slots. Subclasses own the value: parsing, formatting, form value,
 * validity and the calendar.
 */
export declare abstract class DateField extends TextField {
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
    };
    /** Minimum date, ISO `yyyy-mm-dd`. */
    min: string | undefined;
    /** Maximum date, ISO `yyyy-mm-dd`. */
    max: string | undefined;
    /** Placeholder; defaults to the locale's pattern, e.g. `TT.MM.JJJJ` or `mm/dd/yyyy`. */
    placeholder: string | undefined;
    readonly: boolean;
    /** BCP 47 locale for date format, names and texts. Defaults to the nearest `lang` (crossing shadow roots), else `<html lang>`. */
    locale: string | undefined;
    /** 0 or 7 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the locale's week start. */
    firstDayOfWeek: number | undefined;
    autofocus: boolean;
    /** The text in the box. */
    protected text: string;
    protected expanded: boolean;
    protected readonly key: string;
    private focusPending;
    private triggerWasOpen;
    private lastLocale;
    /** The calendar is rendered from the first open on, so the close transition keeps its content. */
    private opened;
    private stopAnchor?;
    constructor();
    /** The value formatted for the box, "" without a value. */
    protected abstract displayText(): string;
    /** Takes typed text: sets the value(s) it parses to (or none). */
    protected abstract parseText(text: string): void;
    /** The calendar of the popup. Called from the first open on. */
    protected abstract renderCalendar(): TemplateResult;
    /** Name of the calendar button and the popup (i18n). */
    protected abstract get chooseText(): string;
    /** Called before the calendar takes focus on open: hand it the current value. */
    protected prepareCalendar(_cal: BkCalendar): void;
    connectedCallback(): void;
    static styles: CSSResultGroup;
    protected get control(): HTMLInputElement | null;
    protected get loc(): import("../index.js").DateLocaleData;
    /** Translates a catalog key in `locale` when set, else in the inherited language. */
    protected tr(key: MessageKey, params?: Record<string, string | number>): string;
    protected format(iso: string): string;
    /** A day in the long format of the locale, for messages. */
    protected longDate(iso: string): string;
    protected get pattern(): string;
    protected get placeholderText(): string;
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Selects the text, like the native input. */
    select(): void;
    /** Opens the calendar (like the native `showPicker()`). */
    showPicker(): void;
    /** Closes the calendar. */
    hidePicker(): void;
    protected get calendar(): BkCalendar | null;
    /** Also waits for the calendar, so `await picker.updateComplete` sees its focus and page. */
    protected getUpdateComplete(): Promise<boolean>;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private get popup();
    /** Shows the calendar under the box, flipping above (or to the other edge) when there is no room. */
    private openPopup;
    disconnectedCallback(): void;
    protected get filled(): boolean;
    protected get editable(): boolean;
    protected emptyValue(): void;
    private onInput;
    private onChange;
    private onInputKeydown;
    private onTriggerPointerdown;
    private onTriggerClick;
    private onToggle;
    protected close(focusInput?: boolean): void;
    /** A pick changed the value: show it, fire input and change. */
    protected committed(changed: boolean): void;
    private onPopupKeydown;
    render(): TemplateResult<1>;
}
//# sourceMappingURL=date-field.d.ts.map