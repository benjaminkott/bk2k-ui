import { type PropertyValues } from "lit";
import { ChoiceField } from "../internal/choice-field.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-icon.js";
import "../icons/set/chevron-down.js";
import "#bk/i18n/parts/en/components/bk-select.js";
import "#bk/i18n/parts/de/components/bk-select.js";
export type { LoadMoreDetail } from "../internal/virtual.js";
export type { HighlightDetail } from "../internal/choice-field.js";
/** One option: `value`, `label`, optional `disabled`, `icon`, `description` (second line) and `group`. */
export type SelectOption = ListboxOption;
export type { OptionTemplate } from "../internal/options.js";
/** Draws the chosen option in the closed box of `bk-select`: `(option) => html\`…\``. */
export type SelectValueTemplate = (option: SelectOption) => unknown;
/**
 * A select with a fully styled dropdown, in every browser.
 *
 * The element behaves like a native `<select>`. It is form-associated (`name`, `required`, reset,
 * disabled fieldsets, `<label for>`), fires native-style `input` and `change` events, and has the
 * keyboard model of the WAI-ARIA "select-only combobox" pattern. Enter/Space/Alt+↓ open the list.
 * ↑/↓/Home/End/PageUp/PageDown move. Typing moves to a matching option. Enter/Space/Tab choose.
 * Alt+↑ chooses and closes. Esc closes. While the list is closed, ↑/↓ open it, and typing opens it
 * with the matching option highlighted. The value changes only when the user chooses (Enter, Space,
 * Tab or a click), as in the APG pattern.
 *
 * Options are plain `<option>`/`<optgroup>` children (composable, works from any template
 * language) or through the `options` property. `data-icon` on an `<option>` adds an icon (also in the closed field, for each chosen option of a `multiple` select),
 * `data-description` a second line of muted text (`description` in the data). The list opens in the top layer, so it is never
 * clipped by dialogs or cards.
 *
 * A value that no option has does not count, as on a native select. `value` is `""`, the form
 * receives nothing and the box shows the placeholder. The field stores the value that the app set,
 * so the option is chosen when an option with that value is added later (options that load after
 * the value).
 *
 * `multiple` allows several values, like `<select multiple>` in a dropdown. The list is
 * multi-selectable. Enter, Space and a click toggle an option and the list stays open. Tab and Esc
 * close it. The box shows the chosen labels as one list ("Viewer, Editor"; `Intl.ListFormat`). The
 * form receives one entry for each value, and `values` contains them. For removable tags or search,
 * use `<bk-combobox multiple>`. `select-all` adds a "Select all" row on top of the list. Its check
 * shows whether all, some (a dash, `aria-checked="mixed"`) or none of the enabled options are
 * chosen. The row chooses all or none.
 *
 * Custom rows: `renderOption` draws the label part of each row, `(option, label) => html\`…\``, as in `<bk-listbox>`.
 * The row still has its role, id, marks and keys. Typing matches the `label` text. The box shows the label text.
 * `renderValue` draws the chosen option in the closed box, `(option) => html\`…\``: for example the chosen font in its
 * own face. It is a separate template because a row can have more than one line, and the box has one. Its text is part
 * of the name of the box, so keep the label in it. With `multiple`, the box still shows the list of labels.
 *
 * `open` shows whether the list is open. Set it to open or close the list from code, as on `<details>`. The select
 * fires `toggle` (a `ToggleEvent`, no bubbling) after the list opened or closed.
 *
 * **Live preview**: `highlight` fires when another option is highlighted (pointer, keys, typing), with its value, and once
 * with `undefined` when the list closes or no option is highlighted. The app shows `detail.value ?? el.value`. The
 * chosen option, highlighted when the list opens, fires nothing. When the list opens on another option (nothing is chosen),
 * that option fires. After a choice the order is `highlight` (`undefined`), `input`, `change`, `toggle`, and `value` is
 * already the new one in the first of them. With `multiple`, the list stays open after a choice and the highlight stays.
 * The rows that are no option ("Select all") count as no option.
 *
 * Long lists: above 100 options the list renders only the rows in view; the keyboard can move to
 * every option. When the end of the list becomes visible, the select fires a cancelable `loadmore`
 * (`{ count }`). Set `loading` while you append options (a skeleton row at the end, `aria-busy`).
 * Cancel the event when there is nothing more.
 *
 * The box is the shared text box of `<bk-input-text>`: the `icon` attribute and the `start` slot,
 * `prefix` and `suffix` (short fixed text next to the value), the `end` slot and `clearable`.
 * A trigger (role=combobox) covers the box, so a click anywhere opens the list. The clear button is
 * next to the trigger. It shows while a value is chosen, is not in the tab order, empties the value
 * (with `multiple`: all values) and fires `input` and `change`.
 *
 * Below the width `--bk-sheet-below` (default 40rem) the list opens as a bottom sheet over a scrim, like `<bk-popover>`. `sheet="never"` keeps the list anchored. `sheet="always"` makes it a sheet at every width.
 *
 * `collapse` reduces the box to its icon and chevron when the nearest size container is narrow. It
 * works like `<bk-button collapse>` (below 640px; `"sm"`: 480px, `"lg"`: 960px). Use it for a sort
 * or view menu in a toolbar that has too little room. The chosen option stays the accessible value
 * and becomes the
 * tooltip. It needs an icon (`icon` or the `start` slot).
 *
 * The popup is the overlay surface (layer `overlay` tokens) around the same option rows as the
 * inline `<bk-listbox>` (shared template and styles, `--bk-listbox-option-*` tokens apply too).
 * The rows are in the shadow root of the select because the combobox has the DOM focus and
 * `aria-activedescendant` points at the rows. ARIA id references cannot point into a nested shadow
 * root.
 *
 * @keyboard Enter, Space, Alt + ↓ - Open the list.
 * @keyboard ↑, ↓, Home, End, PageUp, PageDown - Move the active option.
 * @keyboard Any letter - Jump to the next option that starts with the typed text (opens the list while closed).
 * @keyboard Enter, Space, Tab - Choose the active option (`multiple`: Enter and Space toggle it).
 * @keyboard Alt + ↑ - Choose and close.
 * @keyboard Escape - Close the list without a change.
 * @a11y WAI-ARIA APG select-only combobox: the trigger is `role="combobox"`, the list a `role="listbox"`, and `aria-activedescendant` marks the active option. The focus stays on the trigger.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @tag bk-select
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box. It contains the trigger, the clear button, the `end` slot and the chevron.
 * @csspart trigger - The focusable element with role=combobox. It covers the whole box, except the clear button and the `end` slot. (Before, the `box` part had this role.)
 * @csspart value - The selected option's text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart listbox - The dropdown list.
 * @csspart option - Each option (role=option). It has the value of the option in `data-value`.
 * @csspart group - Each group heading.
 * @csspart hint - Hint text under the box.
 * @csspart description - The `data-description` line of an option.
 * @csspart check - The check mark at the end of an option.
 * @csspart loading - The skeleton row at the end while `loading`.
 * @csspart error - Error text.
 * @cssprop --bk-select-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-select-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-popup-padding - Space between popup edge and options (default --bk-space-1).
 * @cssprop --bk-select-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-select-loadmore-distance - How near the end the list fires `loadmore` (default --bk-space-16).
 * @cssprop --bk-select-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The options are listbox rows: the `<bk-listbox>` option tokens apply (height, padding, radius, font size, hover, pressed and selected colours, icon and hint colour; the selected background defaults to transparent here).
 * @cssprop --bk-select-list-icon-gap - Space between the icon and the label of a chosen option in the closed field of a `multiple` select (default --bk-space-1).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @cssprop --bk-field-label-width - Width of the label column with `label-position="start"` (default --bk-measure-min). A long label wraps.
 * @cssprop --bk-field-label-gap - Gap between the label column and the control with `label-position="start"` (default --bk-space-3).
 * @fires {Event} input - When the user chooses a different option, and when the field is cleared.
 * @fires {Event} change - When the user chooses a different option, and when the field is cleared.
 * @fires {CustomEvent<LoadMoreDetail>} loadmore - `CustomEvent<{ count }>` when the end of the list becomes visible. Cancelable. Cancel it when there is nothing more to load.
 * @fires {CustomEvent<HighlightDetail>} highlight - `CustomEvent<{ value }>` when another option is highlighted in the open list, and once with `value: undefined` when no option is highlighted any more or the list closes. It fires before the `input` and `change` of a choice and before `toggle`. Bubbles, composed.
 * @fires {ToggleEvent} toggle - A `ToggleEvent` (`oldState`/`newState`) after the list opened or closed. Does not bubble.
 */
export declare class BkSelect extends ChoiceField {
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
        collapse: {
            reflect: boolean;
        };
        sheet: {
            reflect: boolean;
            useDefault: boolean;
        };
        selectAll: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        selectAllLabel: {
            attribute: string;
        };
        fit: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        renderValue: {
            attribute: boolean;
        };
    };
    /** Fold to icon and chevron when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
    collapse: "" | "sm" | "md" | "lg" | null | undefined;
    /** On a narrow screen: `auto` (default): the list is a bottom sheet below `--bk-sheet-below`. `never`: the list stays anchored. `always`: the list is a sheet. */
    sheet: "auto" | "never" | "always";
    /** With `multiple`: a "Select all" row on top of the list that chooses all or none of the enabled options. */
    selectAll: boolean;
    /** Text of the "Select all" row (default: i18n `selectAll`). */
    selectAllLabel: string;
    /** The box is as wide as its longest option: no option is cut, also in a table cell or a row of controls. */
    fit: boolean;
    /** Whether the list is open. Set it to open or close the list, as on `<details>`. */
    open: boolean;
    /** Draws the chosen option in the closed box, for example a font in its own face. Unset: the label text. Not used with `multiple`. */
    renderValue: SelectValueTemplate | undefined;
    private typeahead;
    private known?;
    private rowCache?;
    constructor();
    protected willUpdate(changed: PropertyValues): void;
    protected popupToggled(open: boolean): void;
    /**
     * Like a native select, a value that no option has does not count: `value`, the form value and
     * the box are empty. The field stores the value that the app set. When an option with that value
     * is added (options that load later), the option is chosen.
     */
    protected knownValues(list: string[]): string[];
    /** Initial value, restored on form reset (with `multiple`: the first of `defaultValues`). */
    get defaultValue(): string;
    set defaultValue(v: string);
    /** The options in list order, after the "Select all" row (with `select-all` and `multiple`). */
    protected get popupSheet(): "always" | "auto" | "never";
    protected get rows(): ListboxOption[];
    /** The selected option (with `multiple`: the first one), if any. */
    get selectedOption(): ListboxOption | undefined;
    /** Index in `rows` of the selected option (-1 if none). */
    private rowOfValue;
    /** Index of the selected option (-1 if none), like HTMLSelectElement.selectedIndex. */
    get selectedIndex(): number;
    /** Like a native select: the `selected` option, else the first enabled one (none with a placeholder or `multiple`). */
    protected initialSelection(): string[];
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLElement | null;
    /** Opens the list. */
    showPicker(): void;
    /** Single: sets the value of row `i`; `multiple`: toggles it. */
    private choose;
    protected pickRow(i: number): void;
    /** Typeahead: repeated first letters cycle, longer strings match prefixes. */
    private findTyped;
    private onKeydown;
    private onBoxClick;
    private renderBoxValue;
    private renderShown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-select": BkSelect;
    }
}
//# sourceMappingURL=bk-select.d.ts.map