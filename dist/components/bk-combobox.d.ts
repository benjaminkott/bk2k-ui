import { type PropertyValues } from "lit";
import { ChoiceField } from "../internal/choice-field.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/add.js";
import "../icons/set/chevron-down.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-combobox.js";
import "#bk/i18n/parts/de/components/bk-combobox.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
export type { HighlightDetail } from "../internal/choice-field.js";
export { matchRanges } from "../internal/options.js";
/** One option: the same shape as a `<bk-select>` option (`value`, `label`, `disabled`, `icon`, `description`, `group`). */
export type ComboboxOption = ListboxOption;
export type { OptionTemplate } from "../internal/options.js";
/** Async option provider: called with the query (debounced) and a signal that aborts outdated calls. */
export type ComboboxSearch = (query: string, signal: AbortSignal) => Promise<ComboboxOption[]>;
/** Custom match: return true when `option` matches the typed `query`. */
export type ComboboxFilter = (option: ComboboxOption, query: string) => boolean;
/** `detail` of the `add` event: the free text that becomes a value. */
export type ComboboxAddDetail = {
    value: string;
};
/** A row of the list: an option, or the "Add …" row of `allow-custom` (`custom`). */
type Row = ComboboxOption & {
    custom?: boolean;
};
/**
 * A text field with a list of suggestions to pick from. Typing filters the options.
 *
 * WAI-ARIA APG "Combobox" with a listbox popup, list autocomplete. The combobox marks the matched text.
 *
 * ```html
 * <bk-combobox label="City" name="city" placeholder="Search…">
 *   <option value="ber">Berlin</option>
 *   <option value="zrh">Zürich</option>
 * </bk-combobox>
 * ```
 *
 * - **Options** are `<option>`/`<optgroup>` children (the combobox reads them as data; `data-icon` and `data-description`
 *   work as in `<bk-select>`; `data-avatar` sets the picture of a person: an address, or empty for the initials) or the `options` property.
 *   The built-in match ignores case and accents by the rules of the locale (`Intl.Collator` with `sensitivity: "base"`,
 *   `usage: "search"`: "zurich" finds "Zürich", but in Swedish "a" does not find "å"). It needs every typed word. `filter` replaces it.
 * - **Async**: set `search` to `async (query, signal) => options`. It runs debounced (`debounce`
 *   ms) when the query changes and when the list opens. Its result replaces the options. The combobox aborts outdated
 *   calls. The list is busy (`aria-busy`) from the keystroke until the search for the newest query ends, and it shows
 *   the empty row only for a query that a search answered. The spinner row waits for `--bk-loading-delay` and stays at
 *   least `--bk-loading-min`. In search mode, `options` and `<option>` children give the labels of the current value
 *   (for example a value from the server), but the list shows only the results. Apps that load options themselves set
 *   `loading` and `options`.
 * - **Custom rows**: `renderOption` draws the label part of each row, `(option, label) => html\`…\``, as in
 *   `<bk-listbox>`. `label` is the label with the matched text marked. The row keeps its role, id, marks and keys.
 *   The filter matches the `label` text, and the field shows the label text. The "Add" row of `allow-custom` keeps its text.
 * - **Open state**: `open` is true while the list shows. Set it to open or close the list from code, as on `<details>`.
 *   The combobox fires `toggle` (a `ToggleEvent`, no bubbling) after the list opens or closes.
 * - **Long lists and load more**: with more than 100 rows, the combobox renders only the rows in view. When the end of the
 *   list comes into view, the combobox fires a cancelable `loadmore` event (`{ count }`). Set `loading`
 *   while you append options. With options in the list, `loading` shows a skeleton row at the end.
 * - **Free text**: with `allow-custom` the typed text becomes the value when it matches no option
 *   (on Enter or when the field loses focus). A text that is the label or the value of an option picks that option.
 *   While the text matches no option exactly, the list ends with an "Add “text”" row that commits it (`add-label`
 *   overrides the text, and `{query}` is the typed text). Without `allow-custom`, the combobox discards text that
 *   matches no option on blur. No suggestion is highlighted while the user types, so Enter adds the typed text.
 *   `autoselect` highlights the first suggestion instead, so Enter and Tab pick it, as an address field that
 *   completes names does. Enter adds the typed text when no suggestion matches it.
 * - **Validation of free text**: before free text becomes a value, the combobox fires a cancelable `add` event
 *   (`detail.value`). Cancel it to refuse the text, for example an address that is not valid. The text then stays in
 *   the field, also when the field loses focus, and the value does not change. Set `error` to tell the user why.
 * - **Multiple**: `multiple` allows several values. They show as removable `<bk-chip>` tags before
 *   the text; the list stays open and marks chosen options. `max` limits the count. With
 *   `allow-custom` it is a tag input: Enter or a comma adds the typed text as a tag. A pasted
 *   list (parts with a comma, a semicolon or a line break between them) creates one tag for each
 *   part; without `allow-custom` only the parts that name an option. The parts that the app refuses stay in the field.
 *   `separators` sets the characters that end a value when the user types them and that split a pasted list, for
 *   example `separators=", ;"` for a list of addresses. A space in it stands for any white space. A pasted list also
 *   splits at line breaks and tabs.
 * - **Keyboard** (focus stays in the field, `aria-activedescendant` marks the option): ↓ opens
 *   and moves down, ↑ opens and moves up, Alt+↓ opens without moving, Alt+↑ closes, PageUp and
 *   PageDown jump, Enter picks, Tab picks the highlighted option and moves the focus on, Esc closes and then clears,
 *   Home/End move the caret, Backspace in an empty field removes the last tag. Esc on an open list closes only the
 *   list: a surrounding `<bk-dialog>` stays open.
 * - **Live preview**: `highlight` fires when another option is highlighted (pointer, keys, typing), with its value, and once
 *   with `undefined` when the list closes or no option is highlighted. The app shows `detail.value ?? el.value`. The
 *   chosen option, highlighted when the list opens, fires nothing. When the list opens on another option (nothing is chosen),
 *   that option fires. After a choice the order is `highlight` (`undefined`), `input`, `change`, `toggle`, and `value` is
 *   already the new one in the first of them. With `multiple`, the list stays open after a choice and the highlight stays.
 *   The rows that are no option (the "Add …" row of `allow-custom`) count as no option.
 * - **Forms**: form-associated like a native control: `name`, `value` (with `multiple`: `values`,
 *   one entry per value), `required`, reset, disabled fieldsets, `<label for>`. Fires `input` and
 *   `change` when the value changes (not on every keystroke; the typed text is `query`).
 * - **Search**: `type="search"` makes the field look like a search field, for example in the header of
 *   `<bk-shell-app>`. It shows a magnifier at the start (unless it has its own `icon`; `icon=""` shows none), no
 *   chevron, and a clear button while it has text (as `clearable`). The phone keyboard labels Enter "search". The role
 *   stays `combobox`. Without `multiple`, the rows have no check column: a search finds and goes to an option, so the
 *   meta text ends at the edge of the row.
 * - **Grid**: `layout="grid"` shows the options as tiles, the icon above the label. Use it when the user chooses by the
 *   picture, for example an icon for an entry. Typing filters the tiles, and the arrow keys move in both directions. The
 *   box shows the icon of the choice. A grid renders all its options: for more than a few hundred, use the list.
 * - **Box**: the shared text box of `<bk-input-text>`: the `icon` attribute and the `start` slot,
 *   `prefix` and `suffix` (with tags, the prefix comes before the tags), the `end` slot and
 *   `clearable`. The clear button shows while there is text or a chosen value. It is not in the
 *   tab order; it empties the value, the text and the tags, and fires `input` and `change` when
 *   the value changed.
 *
 * i18n keys: `comboboxLoading`, `comboboxNoResults`, `comboboxResults`, `comboboxSelected`,
 * `comboboxAdd`, `clear`, `removeItem`, `options`, `selectRequired`, `valueRequired`.
 * `clear-label`, `empty-text` and `add-label` override these texts per instance.
 *
 * @keyboard ↓, ↑ - Open the list and move down or up.
 * @keyboard Alt + ↓, Alt + ↑ - Open the list without moving the highlight; close the list.
 * @keyboard ←, → - With `layout="grid"` and an active tile: move in the row. Else the keys move the caret.
 * @keyboard PageUp, PageDown - Jump in the list.
 * @keyboard Enter - Pick the active option (or add the typed text with `allow-custom`).
 * @keyboard Tab - Pick the active option of the open list (with `multiple`: add it when it is not chosen), then move the focus on.
 * @keyboard Comma - With `multiple` and `allow-custom`: add the typed text as a tag. `separators` sets other keys.
 * @keyboard Escape - Close the list, then clear the text.
 * @keyboard Backspace - In an empty field, remove the last tag (`multiple`).
 * @a11y WAI-ARIA APG combobox with list autocomplete. Focus stays in the text field; `aria-activedescendant` marks the option. A live region announces the number of results.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-combobox
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron (for example a `<bk-kbd>` hint).
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart input - The text `<input>` (role=combobox).
 * @csspart tag - Each chosen value with `multiple` (a `<bk-chip>`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable` (before: `clear`).
 * @csspart chevron - The dropdown icon (not with `type="search"`).
 * @csspart popup - The popup surface.
 * @csspart listbox - The list inside the popup.
 * @csspart option - Each option (role=option). It has the value of the option in `data-value`.
 * @csspart group - Each group heading.
 * @csspart status - The loading and empty rows.
 * @csspart hint - Hint text under the box.
 * @csspart description - The `data-description` line of an option.
 * @csspart check - The check mark at the end of an option (none with `type="search"` without `multiple`).
 * @csspart loading - The skeleton row at the end while `loading` (with options in the list).
 * @csspart error - Error text.
 * @cssprop --bk-combobox-font-size - Text size in the box (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-combobox-tag-gap - Space between the tags and the text (default --bk-space-1).
 * @cssprop --bk-combobox-tags-padding - Padding of the box with tags above, below and before the first chip (default the inset of a button in a field: --bk-field-button-inset, else --bk-space-0 / --bk-space-1 / --bk-space-1-5 by size).
 * @cssprop --bk-combobox-input-min-width - Narrowest text field next to the tags before it wraps (default --bk-target-min).
 * @cssprop --bk-combobox-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-combobox-match-color - Colour of the matched text in the options (default --bk-accent-text).
 * @cssprop --bk-combobox-match-weight - Weight of the matched text (default --bk-weight-semibold).
 * @cssprop --bk-combobox-status-color - Text colour of the loading and empty rows (default --bk-text-muted).
 * @cssprop --bk-combobox-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-combobox-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-combobox-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-combobox-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-combobox-popup-padding - Space between popup edge and options (default --bk-space-1).
 * @cssprop --bk-combobox-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-combobox-loadmore-distance - How near the end the list fires `loadmore` (default --bk-space-16).
 * @cssprop --bk-combobox-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-combobox-grid-width - With `layout="grid"`: width of the popup (default --bk-popup-width-md, at least the width of the box).
 * @cssprop --bk-combobox-grid-gap - With `layout="grid"`: space between the tiles (default --bk-space-1).
 * @cssprop --bk-combobox-tile-width - With `layout="grid"`: the smallest width of a tile (default 0.75 of --bk-width-2xs). The columns share the width of the popup.
 * @cssprop --bk-combobox-tile-icon-size - With `layout="grid"`: size of the icon of a tile (default --bk-icon-lg).
 * @cssprop --bk-listbox-option-* - The options are listbox rows: the `<bk-listbox>` option tokens apply (the selected background defaults to transparent here).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`. The clear button reads `--bk-field-button-*` (they replace `--bk-combobox-clear-color` and `--bk-combobox-clear-hover-bg`).
 * @fires {Event} input - When the value changes by the user (pick, tag added or removed, cleared).
 * @fires {Event} change - When the value changes by the user.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the list comes into view. Cancelable: cancel it when there is nothing more to load.
 * @fires {CustomEvent<ComboboxAddDetail>} add - Before free text of `allow-custom` becomes a value (Enter, a separator, a paste, the "Add" row, blur). `detail.value` is the text. Cancelable: cancel it to refuse the text; the text stays in the field. It bubbles and is composed.
 * @fires {CustomEvent<HighlightDetail>} highlight - `CustomEvent<{ value }>` when another option is highlighted in the open list, and once with `value: undefined` when no option is highlighted any more or the list closes. It fires before the `input` and `change` of a choice and before `toggle`. Bubbles, composed.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) after the list opens or closes. Does not bubble.
 */
export declare class BkCombobox extends ChoiceField {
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
    };
    /** Shows the value, but the user cannot change it. */
    readonly: boolean;
    /** `text` (default) or `search`: the look of a search field (a magnifier, no chevron, a clear button). The role stays `combobox`. */
    type: "text" | "search";
    /** `list` (default): one option in each row. `grid`: tiles with the icon above the label, for a choice by the picture. */
    layout: "list" | "grid";
    /**
     * Whether the list shows. Set it to open or close the list, as on `<details>`. The list shows only when it has
     * something to show (options, the loading row or the empty row), so `open` can stay false after you set it.
     */
    open: boolean;
    /** Typed text that matches no option becomes the value (with `multiple`: a tag). */
    allowCustom: boolean;
    /**
     * With `allow-custom`: while the user types, the first suggestion is highlighted, so Enter and Tab pick it. The
     * "Add" row and Enter on a text that no suggestion matches still add the typed text. Without `allow-custom` the first
     * match is always highlighted.
     */
    autoselect: boolean;
    /** With `multiple`: the most values the user can choose. */
    max: number | undefined;
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send`. */
    enterKeyHint: string;
    /** Shows the loading row in the list. The combobox sets it while `search` runs; apps that load options themselves set it too. */
    loading: boolean;
    /** Async option provider, see the class description. */
    search: ComboboxSearch | undefined;
    /** Custom match instead of the built-in one. */
    filter: ComboboxFilter | undefined;
    /** Delay in ms before `search` runs (default 150). */
    debounce: number;
    /** Text of the empty row (default: i18n `comboboxNoResults`). */
    emptyText: string;
    /** Text of the `allow-custom` row that adds the typed text; `{query}` stands for it (default: i18n `comboboxAdd`, "Add “{query}”"). */
    addLabel: string;
    /**
     * With `multiple`: the characters that end a value when the user types them (with `allow-custom`), and that split a
     * pasted list. A space stands for any white space. Default: a typed comma; a pasted list splits at commas and
     * semicolons. A pasted list also splits at line breaks and tabs.
     */
    separators: string | undefined;
    /** The typed text that filters the options. */
    query: string;
    private results;
    /** Content of the text field. */
    private text;
    /** A search is scheduled or runs: from the keystroke until the search for the newest query ends. */
    private searching;
    /** The query of the last search that ended (undefined before the first one). */
    private searched?;
    /** The label that the field put in the text. Other text is typed text, and new options do not replace it. */
    private shownLabel;
    /** The spinner row: it waits for `--bk-loading-delay` and stays at least `--bk-loading-min`. */
    private loader;
    private split;
    /** Options that pass the filter, in list order (indexes of `activeIndex`). */
    private visible;
    /** Labels of values that the user chose earlier, also when the option list has changed since then (async results). */
    private labelCache;
    /** The options that match the query, kept while query and options stay the same. */
    private matched?;
    private timer?;
    private controller?;
    constructor();
    private get tiled();
    /** A search combobox shows a magnifier and a grid the icon of the choice, unless the field has its own `icon`; `icon=""` shows none. */
    protected get leadIcon(): string | undefined;
    /** In a grid the user chooses by the picture: the box shows the icon of the chosen option. */
    private get chosenIcon();
    /** A search combobox always has the clear button. */
    protected get hasClear(): boolean;
    protected get rowCheck(): boolean;
    /** All options: the `search` results if a provider is set, else the children, else `options`. In search mode, the children and `options` give only labels (`labelOf`). */
    get allOptions(): ComboboxOption[];
    protected get rows(): Row[];
    disconnectedCallback(): void;
    /** The list waits for options: a search is scheduled or runs, or the app set `loading`. */
    private get busy();
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLInputElement | null;
    protected resetValue(): void;
    /** Puts the label of the value in the text field. */
    private showLabel;
    protected get changeable(): boolean;
    /** There is typed text or a chosen value: the clear button of `clearable` shows. */
    protected get filled(): boolean;
    /** Empties the value, the text and the tags. Returns false when no value was chosen (the combobox removed only text). */
    protected emptyValue(): false | undefined;
    protected get requiredMessage(): string;
    /** Opens the list. */
    showPicker(): void;
    /** Opens the list; `move` 1 highlights the chosen or first option, -1 the last, 0 the chosen one only. */
    private openList;
    /** The label of value `v`. In search mode, the children and `options` give the label of a value that no result has. */
    protected labelOf(v: string): string;
    private remember;
    private get maxed();
    /**
     * Options that match the query. When `max` is reached, the options that are not chosen are disabled. With
     * `allow-custom`, when no option label equals the typed text, the combobox adds the "Add …" row at the end.
     */
    private computeVisible;
    /**
     * The option whose label equals `text` (case and accents ignored, by the rules of the locale). With `allow-custom`,
     * also the option whose value equals `text`: the free text would give the value of the option anyway.
     */
    private resolve;
    /** With `multiple`, the field renders with its chips. */
    protected renderParts(): Promise<void> | undefined;
    protected willUpdate(changed: PropertyValues): void;
    protected popupToggled(open: boolean): void;
    private scheduleSearch;
    private runSearch;
    /** Picks the visible option `i`: single sets it and closes, multiple toggles it and stays open. */
    protected pickRow(i: number): void;
    /**
     * Adds the typed text as tags (`multiple`): each part between typed separators that names an option, or free text
     * with `allow-custom`. Returns the parts that did not become a tag: `refused` (the app cancelled `add`), `kept`
     * (refused, or no option and no `allow-custom`, or `max` reached), in their order.
     */
    private addTyped;
    /** Adds `parts` as tags, as `addTyped()` describes. Fires `input` and `change` once when the values changed. */
    private addParts;
    /**
     * The value that a text gives as a tag: the option with that label, else the text with `allow-custom`. Free text
     * that is not in `taken` yet fires a cancelable `add`: null when the app cancelled it, undefined when nothing matches.
     */
    private tagFor;
    /** Asks the app to accept free text as a value: a cancelable `add`. False when the app cancelled it. */
    private allowAdd;
    /** A pasted list becomes one tag for each part. The parts that the app refused stay in the field. A text without a separator pastes as text. */
    private onPaste;
    /** Single: the typed text becomes the value (an option with that label, free text, or nothing). */
    private commitText;
    private removeValue;
    /**
     * The row to highlight after the user typed: the first match, unless the typed text may become a value
     * (`allow-custom` without `autoselect`). With `autoselect` the first suggestion, never the "Add" row.
     */
    private typedHighlight;
    private onInput;
    private onKeydown;
    /** Moves to the tile above or below: the nearest enabled one in the next row that has one. Reads the layout only on the key press. */
    private moveRow;
    /** The tiles of a grid differ in height and stand side by side: a grid renders all its options. */
    protected frameRows(reveal: boolean): void;
    private onFocusOut;
    private onBoxClick;
    private onTagRemove;
    /**
     * The empty row shows: no option matches the query, and the answer is complete. With `search`, a search for this
     * query has ended. Before that, the list is busy and shows no empty row.
     */
    private get noResults();
    /** Something to show: options, the spinner row, or the empty row. */
    private get hasContent();
    protected get popupShown(): boolean;
    /** The "Add …" row is typed text, not an option. */
    protected get highlighted(): ListboxOption | undefined;
    /** The label with the matched text marked, in the app's `renderOption` when it has one. The "Add" row keeps its text. */
    private rowLabel;
    private markLabel;
    private renderTags;
    private get announcement();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-combobox": BkCombobox;
    }
}
//# sourceMappingURL=bk-combobox.d.ts.map