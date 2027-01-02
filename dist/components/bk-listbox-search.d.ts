import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-listbox.js";
import "#bk/i18n/parts/en/components/bk-listbox-search.js";
import "#bk/i18n/parts/de/components/bk-listbox-search.js";
/**
 * A long list from which the user chooses several values. It has a search field, a count, and Reset
 * and Apply buttons. It is the content of a filter panel. It has no surface. It can go inline or in
 * a `<bk-popover>`.
 *
 * ```html
 * <bk-popover>
 *   <bk-button slot="trigger" icon-end="chevron-down">Labels</bk-button>
 *   <bk-listbox-search label="Labels">
 *     <option value="bug">Bug</option>
 *     <option value="docs">Docs</option>
 *   </bk-listbox-search>
 * </bk-popover>
 * ```
 *
 * It composes a `<bk-input-text type="search">`, a multiple
 * `<bk-listbox>` and two buttons. Options are `<option>`/`<optgroup>` children or the `options` property
 * (see `<bk-listbox>`).
 *
 * - **Search**: typing filters the options with the match of `<bk-combobox>`. The match ignores
 *   accent and case by the rules of the locale, and every typed word must match. The component
 *   announces the number of matches.
 * - **Keyboard**: the focus starts in the search field (`focus()`). ↓ moves into the list. ↑ on the
 *   first option goes back to the field. The list has the keyboard of `<bk-listbox>`. Escape in the
 *   field clears it. A second Escape closes a popover around it.
 * - **Values**: `values` contains all chosen values, also those that the search hides. `input` fires on each
 *   change. `change` fires on Apply and on Reset, so a filter changes the page once. Reset clears `values`.
 * - **Selected options**: `pin-selected` lists the chosen options first.
 * - **Form**: it is a form field like `<bk-listbox>`. With `name` the field submits each chosen
 *   value under that name (also the values that the search hides). `required` needs one chosen
 *   value. A form reset returns to the first `values`. `disabled` (also of a fieldset) turns the
 *   search and the list off.
 *
 * i18n keys: `selectRequired` (the required message), `listSearchPlaceholder`, `listSearchLabel`, `listSearchResults`, `listSearchNone`,
 * `listSearchReset`, `listSearchApply`, `selectedCount`. `placeholder`, `reset-label` and `apply-label` override them.
 *
 * @keyboard ↓ - From the field into the list.
 * @keyboard ↑ - From the first option back to the field.
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @csspart search - The search field.
 * @csspart listbox - The list.
 * @csspart footer - The row with the count, Reset and Apply.
 * @csspart count - The "n selected" text.
 * @cssprop --bk-listbox-search-gap - Space between search, list and footer (default --bk-space-2).
 * @cssprop --bk-listbox-search-max-height - Height after which the list scrolls (default --bk-popup-height-md).
 * @cssprop --bk-listbox-search-count-fg - Colour of the count (default --bk-text-muted).
 * @cssprop --bk-listbox-* - List tokens, see `<bk-listbox>`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires {Event} input - On each change of the selection. `values` has the new values.
 * @fires {Event} change - On Apply and on Reset.
 *
 * @tag bk-listbox-search
 */
export declare class BkListboxSearch extends FormControl {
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
        label: {};
        options: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        values: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        pinSelected: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        placeholder: {};
        resetLabel: {
            attribute: string;
        };
        applyLabel: {
            attribute: string;
        };
        query: {
            state: boolean;
        };
        childOptions: {
            state: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
    };
    /** Name of the list and of the search field (default: i18n `listSearchLabel`). Also its accessible name. */
    label: string;
    /** Options as data; used when there are no `<option>` children. */
    options: ListboxOption[];
    /** The values of the chosen options, also those that the search hides. */
    values: string[];
    /** Text size and option height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** The list shows the chosen options first. */
    pinSelected: boolean;
    /** Placeholder of the search field (default: i18n `listSearchPlaceholder`). */
    placeholder: string;
    /** Text of the Reset button (default: i18n `listSearchReset`). */
    resetLabel: string;
    /** Text of the Apply button (default: i18n `listSearchApply`). */
    applyLabel: string;
    private query;
    private childOptions;
    private i18n;
    /** The first `values`, restored on form reset. */
    private defaultValues;
    private matched;
    private shown;
    private lastAnnounced;
    constructor();
    /** All options, from the children if present, else from `options`. */
    get allOptions(): ListboxOption[];
    /** Focuses the search field. */
    focus(options?: FocusOptions): void;
    protected get control(): HTMLElement | null;
    protected formValue(): FormData | null;
    protected formState(): string | undefined;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private readChildren;
    private onSearch;
    /** The list reports the chosen options among the shown options. The hidden chosen options stay chosen. */
    private onList;
    private setValues;
    private reset;
    private apply;
    /** ↓ in the field moves into the list; ↑ on the first option moves back. */
    private onSearchKey;
    private onListKey;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-listbox-search": BkListboxSearch;
    }
}
//# sourceMappingURL=bk-listbox-search.d.ts.map