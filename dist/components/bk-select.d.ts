import { ChoiceField } from "../internal/choice-field.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-icon.js";
/** One option: `value`, `label`, optional `disabled`, `icon`, `hint` (second line) and `group`. */
export type SelectOption = ListboxOption;
/**
 * A select with a fully styled dropdown, in every browser.
 *
 * Behaves like a native `<select>`: form-associated (`name`, `required`, reset, disabled fieldsets,
 * `<label for>`), native-style `input` and `change` events, and the keyboard model of the WAI-ARIA
 * "select-only combobox" pattern: Enter/Space/Alt+↓ open, ↑/↓/Home/End/PageUp/PageDown move,
 * typing jumps to a matching option, Enter/Space/Tab pick, Alt+↑ picks and closes, Esc closes.
 * While closed, ↑/↓ open the list (as on macOS) and typing selects directly (as on Windows).
 *
 * Options come as plain `<option>`/`<optgroup>` children (composable, works from any template
 * language) or through the `options` property. `data-icon` on an `<option>` adds an icon,
 * `data-hint` a second line of muted text. The list opens in the top layer, so it is never
 * clipped by dialogs or cards.
 *
 * `multiple` keeps several values, like `<select multiple>` in a dropdown: the list is
 * multi-selectable, Enter, Space and a click toggle an option and the list stays open; Tab and Esc
 * close it. The box shows the chosen labels as one list ("Viewer, Editor"; `Intl.ListFormat`),
 * the form gets one entry per value, and `values` holds them. For removable tags or search, use
 * `<bk-combobox multiple>`.
 *
 * The box is the shared text box of `<bk-input>`: the `icon` attribute and the `start` slot,
 * `prefix` and `suffix` (short fixed text next to the value), the `end` slot and `clearable`.
 * A trigger (role=combobox) covers the box, so a click anywhere opens the list. The clear button
 * sits next to the trigger: it shows while a value is chosen, is not in the tab order, empties
 * the value (with `multiple`: all values) and fires `input` and `change`.
 *
 * `collapse` folds the box to its icon and chevron when the nearest size container is narrow, like
 * `<bk-button collapse>` (below 640px; `"sm"`: 480px, `"lg"`: 960px): for a sort or view menu in
 * a toolbar that runs out of room. The chosen option stays the accessible value and becomes the
 * tooltip. It needs an icon (`icon` or the `start` slot).
 *
 * The popup is the overlay surface (layer `overlay` tokens) around the same option rows as the
 * inline `<bk-listbox>` (shared template and styles, `--bk-listbox-option-*` tokens apply too).
 * The rows live in the select's own shadow root because the combobox keeps DOM focus and points
 * `aria-activedescendant` at them, and ARIA id references can't reach into a nested shadow root.
 *
 * @tag bk-select
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, e.g. a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box. It holds the trigger, the clear button, the `end` slot and the chevron.
 * @csspart trigger - The focusable element with role=combobox. It covers the whole box, except the clear button and the `end` slot. (Before, the `box` part had this role.)
 * @csspart value - The selected option's text.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart listbox - The dropdown list.
 * @csspart option - Each option.
 * @csspart group - Each group heading.
 * @csspart hint - Hint text under the box, and the `data-hint` line of each option.
 * @csspart error - Error text.
 * @cssprop --bk-select-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-popup-radius - Popup corner radius (default --bk-radius-md).
 * @cssprop --bk-select-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-popup-padding - Space between popup edge and options (default --bk-space-1).
 * @cssprop --bk-select-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-select-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-listbox-option-* - The options are listbox rows: the `<bk-listbox>` option tokens apply (height, padding, radius, font size, hover, pressed and selected colours, icon and hint colour; the selected background defaults to transparent here).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input>`.
 * @fires input - When the user picks a different option, and when the field is cleared.
 * @fires change - When the user picks a different option, and when the field is cleared.
 */
export declare class BkSelect extends ChoiceField {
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
        value: {
            noAccessor: boolean;
        };
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        options: {
            attribute: boolean;
        };
        placeholder: {};
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        expanded: {
            state: boolean;
        };
        activeIndex: {
            state: boolean;
        };
        childOptions: {
            state: boolean;
        };
        collapse: {
            reflect: boolean;
        };
    };
    /** Fold to icon and chevron when the nearest size container is narrow: `""`/`md` (640px), `sm` (480px), `lg` (960px). */
    collapse: "" | "sm" | "md" | "lg" | null | undefined;
    private typeahead;
    /** Initial value, restored on form reset (with `multiple`: the first of `defaultValues`). */
    get defaultValue(): string;
    set defaultValue(v: string);
    protected get rows(): ListboxOption[];
    /** The selected option (with `multiple`: the first one), if any. */
    get selectedOption(): ListboxOption | undefined;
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
    private renderValue;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-select": BkSelect;
    }
}
//# sourceMappingURL=bk-select.d.ts.map