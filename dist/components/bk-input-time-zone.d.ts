import { type PropertyValues } from "lit";
import { BkCombobox } from "./bk-combobox.js";
/**
 * A time zone picker: a combobox with the zones of the browser (`Intl.supportedValuesOf("timeZone")`).
 *
 * ```html
 * <bk-input-time-zone name="tz" label="Time zone" value="Europe/Berlin"></bk-input-time-zone>
 * ```
 *
 * It is a `<bk-combobox>` (same keyboard model, box, clear button and tokens) with a list of zones
 * that the app does not have to ship and that is always current. The value is an IANA name
 * (`Europe/Berlin`) that
 * `Intl.DateTimeFormat` accepts. Without `value` the field starts with the zone of the browser.
 * Each option shows the name. At its end it shows the offset and the current time in that zone
 * (`UTC+1 · 14:05`). The field formats them with `Intl` in the locale of the field (`locale`, else
 * the page language). The filter matches a zone by its
 * name, by its city (`new york` matches `America/New_York`), by the long zone name of the locale
 * (`central european`) and by its offset (`+5:30`, `utc+1`). The times refresh when the list opens.
 *
 * The field sets `options` and `search` of the combobox. The other combobox properties work as on `<bk-combobox>`.
 *
 * @cssprop --bk-input-time-zone-offset-color - Colour of the offset and the time at the end of an option (default --bk-text-muted).
 * @cssprop --bk-combobox-* - The combobox tokens apply (box, popup, match mark).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @tag bk-input-time-zone
 * @keyboard ↓, ↑ - Open the list and move down or up.
 * @keyboard Alt + ↓, Alt + ↑ - Open the list without a move, or close it.
 * @keyboard PageUp, PageDown - Jump in the list.
 * @keyboard Enter - Choose the active time zone.
 * @keyboard Escape - Close the list, then clear the text.
 * @a11y A `<bk-combobox>` (WAI-ARIA APG combobox with list autocomplete). Each option announces the zone and its offset from UTC.
 */
export declare class BkInputTimeZone extends BkCombobox {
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
        value: {
            noAccessor: boolean;
        };
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        options: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        placeholder: {};
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        renderOption: {
            attribute: boolean;
        };
        expanded: {
            state: boolean;
        };
        activeIndex: {
            state: boolean;
        };
        childOptions: {
            state: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        type: {
            reflect: boolean;
            useDefault: boolean;
        };
        layout: {
            reflect: boolean;
            useDefault: boolean;
        };
        allowCustom: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        autoselect: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        max: {
            type: NumberConstructor;
        };
        enterKeyHint: {
            attribute: string;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        search: {
            attribute: boolean;
        };
        filter: {
            attribute: boolean;
        };
        debounce: {
            type: NumberConstructor;
        };
        emptyText: {
            attribute: string;
        };
        addLabel: {
            attribute: string;
        };
        separators: {};
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        query: {
            state: boolean;
        };
        results: {
            state: boolean;
        };
        text: {
            state: boolean;
        };
        searching: {
            state: boolean;
        };
        locale: {};
    };
    /** Language for the offsets, the times and the long names (default: the page language). */
    locale: string;
    private built;
    constructor();
    static styles: import("lit").CSSResultGroup[];
    /** The options for the locale and the current minute. */
    private buildOptions;
    protected willUpdate(changed: PropertyValues): void;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-time-zone": BkInputTimeZone;
    }
}
//# sourceMappingURL=bk-input-time-zone.d.ts.map