import { type PropertyValues } from "lit";
import { ChoiceField } from "../internal/choice-field.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-input-search.js";
import "#bk/i18n/parts/de/components/bk-input-search.js";
/** A word the user can search by: `status:open`. */
export interface SearchQualifier {
    /** The word before the colon, no spaces. */
    key: string;
    /** What it means ("Invoice number"), shown next to the key in the suggestions. */
    label?: string;
    /** Values to suggest after the colon. A string is its own label. */
    values?: (string | {
        value: string;
        label?: string;
    })[];
    /** The kind of value. `boolean` suggests `true` and `false`. */
    type?: "text" | "number" | "date" | "boolean";
}
/** One filter of the query. */
export interface SearchClause {
    key: string;
    value: string;
    /** The filter excludes the matches (`-status:open`). */
    negated: boolean;
}
/** Detail of the `search` event. */
export interface SearchDetail {
    /** The whole query as a string, like `value`. */
    query: string;
    /** The filters, in the order of the tokens. */
    clauses: SearchClause[];
    /** The free text that is no filter. */
    text: string;
}
/** A function that returns values for a qualifier. The field calls it (debounced) while the user types after the colon. */
export type SearchSuggest = (key: string, query: string, signal: AbortSignal) => Promise<(string | {
    value: string;
    label?: string;
})[]>;
/** The query text of one filter. */
export declare function clauseText(c: SearchClause): string;
/**
 * A search field with query syntax: `status:open owner:"Alex Rivera" invoice`. Typed filters turn
 * into removable tokens. The list suggests the qualifiers and their values. The field announces the
 * filters that it found. It replaces the string parsing that apps do by hand.
 *
 * ```html
 * <bk-input-search name="q" label="Search" .qualifiers=${[
 *   { key: "status", label: "Status", values: ["open", "closed"] },
 *   { key: "owner", label: "Owner" },
 * ]}></bk-input-search>
 * ```
 *
 * - **Value**: the query as a string, tokens first, then the free text (`status:open invoice`). Set `value`
 *   with such a string to fill the field. The field is form-associated and submits `value` like a native search input.
 * - **Tokens**: a word `key:value` of a known qualifier becomes a token when the user types a space, presses Enter
 *   or leaves the field, or chooses a suggestion. Put a value with spaces in quotes (`owner:"Alex
 *   Rivera"`). A `-` before the key excludes the matches (`-status:closed`). A word with an unknown
 *   key stays text.
 * - **Suggestions** (combobox, list autocomplete): the word that ends at the caret is a qualifier
 *   name, so the list offers the qualifiers. After the colon, the list offers the values (`values`
 *   of the qualifier, and `suggest` for values from a server). ↓ opens the list with all
 *   qualifiers.
 * - **Search**: Enter without a highlighted suggestion fires a cancelable `search` with `{ query, clauses, text }`.
 *   If nobody cancels it, a form around the field submits. `input` and `change` fire as in
 *   `bk-input-text`. `change` also fires when the user adds or removes a token.
 * - **Backspace** in an empty field turns the last token back into text that the user can edit.
 * - The field announces the number of filters (i18n `searchFilters`).
 *
 * **A search as the start page.** The field takes its size from tokens: `size="lg"` with `--bk-field-height-lg`,
 * `--bk-field-padding-lg`, `--bk-field-radius`, `--bk-field-icon-size` and `--bk-input-search-font-size`. `results` names
 * the results by their `id`: ↓ in the field moves the focus to the first result, and ↑ in the first row of the results
 * moves it back. Results are the radios of a `<bk-radio-group>`, links (a `<bk-card href>`, a `<bk-item href>`, an `<a>`),
 * the rows of a selectable `<bk-item-group>` and elements with `tabindex="0"`. Between links and rows the arrow keys
 * move as in a grid. The results are in the same document or shadow root as the field.
 *
 * While the suggestions show, ↓ moves in them. With `results`, Alt + ↓ opens the suggestions.
 *
 * i18n keys: `searchFilters`, `removeItem`, `clear`, `searchQualifiers`, `searchSuggestions`, `valueRequired`.
 * `clear-label` overrides the text for one instance.
 *
 * @keyboard ↓, ↑ - Open the suggestions and move down or up.
 * @keyboard ↓ - With `results`, while no suggestions show: move the focus to the first result.
 * @keyboard ↑ - In the first row of the results: move the focus back to the field.
 * @keyboard Alt + ↓ - Open the suggestions, also with `results`.
 * @keyboard Enter - Choose the highlighted suggestion. Without a highlighted suggestion, make tokens and search.
 * @keyboard Escape - Close the suggestions.
 * @keyboard Backspace - In an empty field, turn the last token into text.
 * @a11y WAI-ARIA APG combobox with list autocomplete. The focus stays in the text field. `aria-activedescendant` marks the suggestion. Tokens are chips with a remove button. A live region announces the number of filters.
 * @slot start - Leading content inside the box. The field shows a magnifier unless it has an `icon` (`icon=""` shows none).
 * @slot end - Trailing content inside the box.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart token - Each filter token (a `<bk-chip>`).
 * @csspart input - The text `<input>` (role=combobox).
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart popup - The suggestions popup surface.
 * @csspart listbox - The list inside the popup.
 * @csspart option - Each suggestion.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-search-token-gap - Space between the tokens and the text (default --bk-space-1).
 * @cssprop --bk-input-search-font-size - Text size in the box (default from `size`).
 * @cssprop --bk-input-search-input-min-width - Narrowest text field next to the tokens before it wraps (default 6ch).
 * @cssprop --bk-input-search-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-input-search-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-input-search-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-input-search-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-input-search-popup-padding - Space between popup edge and rows (default --bk-space-1).
 * @cssprop --bk-input-search-popup-offset - Gap between box and popup (default --bk-space-1).
 * @cssprop --bk-input-search-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The suggestions are listbox rows: the `<bk-listbox>` option tokens apply.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of the text, and when a token is removed or the field is cleared.
 * @fires {Event} change - When the user commits: Enter, leaving the field, adding or removing a token, or clearing.
 * @fires {CustomEvent<SearchDetail>} search - `CustomEvent<SearchDetail>`. Cancelable. Cancel it to stop a form from submitting.
 * @tag bk-input-search
 */
export declare class BkInputSearch extends ChoiceField {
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
        loading: {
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
        qualifiers: {
            attribute: boolean;
        };
        enterKeyHint: {
            attribute: string;
        };
        suggest: {
            attribute: boolean;
        };
        resultsId: {
            attribute: string;
        };
        tokens: {
            state: boolean;
        };
        text: {
            state: boolean;
        };
        results: {
            state: boolean;
        };
    };
    /** Label of the Enter key on a phone keyboard (default `search`), like the native `enterkeyhint`. */
    enterKeyHint: string;
    /** The words the user can search by, see `SearchQualifier`. */
    qualifiers: SearchQualifier[];
    /** Async values after the colon, see `SearchSuggest`. */
    suggest: SearchSuggest | undefined;
    /** The `id` of the element with the results of a search: ↓ moves the focus from the field to the first result, ↑ in the first row moves it back. */
    resultsId: string | undefined;
    private tokens;
    /** Content of the text field. */
    private text;
    /** Values from `suggest` for the current word. */
    private results;
    /** Initial value, restored on form reset. */
    defaultValue: string;
    private visible;
    private committed;
    private timer?;
    private controller?;
    private asked;
    private resultsKeys;
    constructor();
    static styles: import("lit").CSSResultGroup[];
    /** The query: the tokens, then the free text. */
    get value(): string;
    set value(v: string);
    /** The qualifier with this key, ignoring case. */
    private qualifier;
    /** The filter that a word means, or undefined (unknown key, no value yet). */
    private asClause;
    /** A query string as tokens and free text. */
    private parse;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected get filled(): boolean;
    protected emptyValue(): void;
    protected get leadIcon(): string;
    protected get control(): HTMLInputElement | null;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected get rows(): ListboxOption[];
    protected get popupShown(): boolean;
    /** A suggestion is a part of the query, not a value of the field: no `highlight` event. */
    protected get highlighted(): undefined;
    /** The word at the end of the text: the one the user is typing. */
    private get word();
    private static normalize;
    /** The rows for the current word: qualifiers, or the values of the qualifier before the colon. */
    private computeRows;
    /** With `qualifiers`, the field renders with its chips. */
    protected renderParts(): Promise<void> | undefined;
    protected willUpdate(changed: PropertyValues): void;
    /** Asks `suggest` for the values of the word after the colon. */
    private scheduleSuggest;
    /** Click or Enter on a row: a qualifier completes the word to `key:`, a value makes the token. */
    protected pickRow(i: number): void;
    private addTokens;
    /** Turns the finished words of the text into tokens. Returns true when it made one. */
    private extractTokens;
    private removeToken;
    /** Fires `change` when the query differs from the last commit. */
    protected commit(): void;
    private runSearch;
    private onInput;
    private open;
    private onKeydown;
    private onFocusOut;
    private onBoxClick;
    private onTokenRemove;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-search": BkInputSearch;
    }
}
//# sourceMappingURL=bk-input-search.d.ts.map