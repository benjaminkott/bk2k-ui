import { type CSSResultGroup, type PropertyValues, type TemplateResult } from "lit";
import { type MessageKey } from "../i18n.js";
import { type BkCalendar } from "../components/bk-calendar.js";
import { TextField } from "./text-field.js";
import "../components/bk-calendar.js";
import "../components/bk-icon.js";
import "../icons/set/calendar.js";
import "#bk/i18n/parts/en/internal/date-field.js";
import "#bk/i18n/parts/de/internal/date-field.js";
import "#bk/i18n/parts/load/internal/date-field.js";
/** Turns digits of other scripts into ASCII digits, so typed dates parse in every locale. */
export declare function asciiDigits(text: string): string;
export declare function parseDate(text: string, locale: string): string | null;
/** The numeric month format of a locale (`11/2026`, `11.2026`, `2026/11`). */
export declare function monthFormat(locale: string): Intl.DateTimeFormat;
/** The order of month and year in the numeric month format of a locale, and the separator between them. */
export declare function monthOrder(locale: string): {
    order: ("month" | "year")[];
    separator: string;
};
/**
 * Parses a typed month leniently: ISO `yyyy-mm`, or month and year in the order of the locale with any separator
 * (`11/2026`, `11.26`, `2026/11`), or the digits alone (`112026`). Returns `yyyy-mm` or null.
 */
export declare function parseMonth(text: string, locale: string): string | null;
/**
 * Parses a typed week leniently: ISO `2026-W46`, or a week number and a year in any order and with any text around
 * them (`46/2026`, `Week 46, 2026`, `KW 46 2026`). A week number alone is a week of the current year. The year
 * has four digits. Returns `yyyy-Www` or null.
 */
export declare function parseWeek(text: string): string | null;
/** Separators between two dates: dashes with spaces, en/em dash, the Japanese wave dash, "to"/"bis". */
export declare const RANGE_SEP: RegExp;
/**
 * Parses a typed range: two dates with a range separator (`01.11.2026 – 07.11.2026`), also the
 * shortened form of `Intl.DateTimeFormat.formatRange` where one side leaves out the shared parts
 * (`01.–07.11.2026`, `01.11. – 07.12.2026`), six number groups without a separator, or one date
 * (a one-day range). The function sorts start and end. Returns `[start, end]` (ISO) or null.
 */
export declare function parseDateRange(text: string, locale: string): [string, string] | null;
/** The relative expression without spaces if `text` is one (`now - 15m` is not), else null. */
export declare function parseRelative(text: string | null | undefined): string | null;
/** True for a relative expression. */
export declare const isRelative: (v: string) => boolean;
/** A day, or a day and a minute (`yyyy-mm-ddThh:mm`), or a relative expression, as stored by a range field; "" if it is none of them. */
export declare function parseMoment(v: string | null | undefined): string;
/**
 * The moment a range value stands for. The function reads a relative expression against `now`: `now-15m`
 * (15 minutes ago), `now+1h`, `now-7d/d` (7 days ago, rounded to the start of that day). `end` rounds the
 * other way: the last millisecond of the unit (`now/d` as an end is 23:59:59.999), and a day without
 * a time is its last millisecond. Returns null for text that is no moment.
 */
export declare function resolveRelative(value: string, now?: Date, end?: boolean): Date | null;
/** One side of a typed range: a relative expression (with `relative`), a date, or a date and a time (with `time`). Returns the stored value or null. */
export declare function parseMomentText(text: string, locale: string, opts: {
    relative?: boolean;
    time?: boolean;
}): string | null;
/**
 * Parses a typed range of two moments with a range separator (`now-15m – now`, `01.11.2026 08:00 – 07.11.2026 18:00`).
 * Dates alone also take the forms of `parseDateRange`. Returns `[start, end]` or null; the function keeps the order, but
 * it sorts a range of two dates.
 */
export declare function parseMomentRange(text: string, locale: string, opts: {
    relative?: boolean;
    time?: boolean;
}): [string, string] | null;
/**
 * Shared behaviour of `bk-input-date` and `bk-input-date-range`: a typeable text field with a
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
    };
    /** Minimum date, ISO `yyyy-mm-dd`. */
    min: string | undefined;
    /** Maximum date, ISO `yyyy-mm-dd`. */
    max: string | undefined;
    /** Placeholder; defaults to the locale's pattern, for example `TT.MM.JJJJ` or `mm/dd/yyyy`. */
    placeholder: string | undefined;
    /** On a narrow screen: `auto` (default) the calendar is a bottom sheet below `--bk-sheet-below`, `never` keeps it anchored, `always` a sheet. */
    sheet: "auto" | "never" | "always";
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send`. */
    enterKeyHint: string;
    /** The user cannot change the value, but can still focus and select it. */
    readonly: boolean;
    /** BCP 47 locale for date format, names and texts. Defaults to the nearest `lang` (crossing shadow roots), else `<html lang>`. */
    locale: string | undefined;
    /** First day of the week in the calendar: 0 or 7 = Sunday, 1 = Monday, … 6 = Saturday. Defaults to the locale's week start. */
    firstDay: number | undefined;
    /** Shows the ISO week number in a first column of the calendar. */
    weekNumbers: boolean;
    /** Focuses the field when it connects. */
    autofocus: boolean;
    /** The text in the box. */
    protected text: string;
    protected expanded: boolean;
    protected readonly key: string;
    private focusPending;
    private triggerWasOpen;
    private lastLocale;
    /** The component renders the calendar from the first open on, so the close transition keeps its content. */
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
    /** Called after the user committed a value (typed text, a pick). */
    protected onCommit(): void;
    /** A click inside the popup (before its own handlers): a subclass reacts to its own controls. */
    protected onPopupClick(_e: Event): void;
    /** The parts that Tab visits in the popup, in order. */
    protected get tabStops(): HTMLElement[];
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
    protected get changeable(): boolean;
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