import { type PropertyValues } from "lit";
import { ChoiceField } from "../internal/choice-field.js";
import type { ListboxOption } from "../internal/options.js";
import { type ListboxColumnsItem } from "./bk-listbox-columns.js";
import "./bk-icon.js";
import "./bk-listbox-columns.js";
import "./bk-listbox-item.js";
import "../icons/set/chevron-down.js";
import "#bk/i18n/parts/en/components/bk-select-cascade.js";
import "#bk/i18n/parts/de/components/bk-select-cascade.js";
/**
 * A select field for a value from a deep, regular hierarchy: country, region, city. The popup shows
 * `<bk-listbox-columns>`, one level at a time. The value is the chosen leaf.
 *
 * ```html
 * <bk-select-cascade name="location" label="Location">
 *   <bk-listbox-item value="de" label="Germany">
 *     <bk-listbox-item value="by" label="Bavaria">
 *       <bk-listbox-item value="muc" label="Munich"></bk-listbox-item>
 *     </bk-listbox-item>
 *   </bk-listbox-item>
 * </bk-select-cascade>
 * ```
 *
 * - **Data**: nested `<bk-listbox-item>` children, or the `items` property (`{ value, label, children }[]`).
 * - **Value**: `value` is the leaf. `path` lists the values from the top level to it. `pathLabels` lists the labels. The box
 *   shows the labels of the path with a slash between them ("Germany / Bavaria / Munich"), which is also the
 *   accessible value. The form receives the leaf under `name`. A branch cannot be the value.
 * - **Keyboard**: Enter, Space and Alt + ↓ open the popup. The focus moves into the columns (see
 *   `<bk-listbox-columns>`: ↑/↓ in a column, → to the next one, ← back, Enter on a leaf chooses it
 *   and closes the popup). Escape closes the popup and returns the focus to the box. Tab closes the
 *   popup and moves the focus on.
 * - **Form**: form-associated like `<bk-select>`: `name`, `required`, reset, `<label for>`, disabled fieldsets, `input`
 *   and `change`, `clearable`.
 * - **Narrow**: below 480px of the nearest size container the popup shows one column at a time with a back button.
 *
 * The box is the shared text box of `<bk-input-text>`. The popup is the overlay surface around the columns.
 *
 * i18n keys: `options`, `selectRequired`, and the keys of `<bk-listbox-columns>`.
 *
 * @keyboard Enter, Space, Alt + ↓ - Open the popup and move into the columns.
 * @keyboard ↑, ↓, →, ←, Home, End - Move in the columns (see `<bk-listbox-columns>`).
 * @keyboard Enter - On a leaf: choose it and close.
 * @keyboard Escape - Close the popup and return to the box.
 * @a11y The trigger is `role="combobox"` with `aria-haspopup="dialog"`. The focus moves into the popup. Its columns are WAI-ARIA listboxes. Escape returns the focus to the trigger.
 * @tag bk-select-cascade
 * @slot - `<bk-listbox-item>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The focusable element with role=combobox.
 * @csspart value - The path of the chosen leaf.
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart popup - The popup.
 * @csspart columns - The `<bk-listbox-columns>` in the popup.
 * @csspart hint - Hint text under the box.
 * @csspart error - Error text.
 * @cssprop --bk-select-cascade-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-cascade-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-cascade-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-cascade-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-select-cascade-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-cascade-popup-padding - Space between popup edge and columns (default --bk-space-1).
 * @cssprop --bk-select-cascade-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-listbox-columns-* - The column tokens apply to the popup, see `<bk-listbox-columns>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses a leaf or clears the field.
 * @fires {Event} change - When the user chooses a leaf or clears the field.
 */
export declare class BkSelectCascade extends ChoiceField {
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
        items: {
            attribute: boolean;
        };
        childItems: {
            state: boolean;
        };
    };
    /** The data when there are no `<bk-listbox-item>` children: `{ value, label, children }[]`. */
    items: ListboxColumnsItem[];
    private childItems;
    private flat;
    constructor();
    get defaultValue(): string;
    set defaultValue(v: string);
    /** The data: the children, else `items`. */
    get data(): ListboxColumnsItem[];
    /** The leaves as options, in order. */
    get allOptions(): ListboxOption[];
    /** The values from the top level down to the chosen leaf. */
    get path(): string[];
    /** The labels from the top level down to the chosen leaf. */
    get pathLabels(): string[];
    protected get rows(): ListboxOption[];
    protected pickRow(): void;
    protected initialSelection(): string[];
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLElement | null;
    private get columns();
    connectedCallback(): void;
    private readData;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Opens the popup. */
    showPicker(): void;
    private closeToTrigger;
    private onColumnsChange;
    private onKeydown;
    private onPopupKeydown;
    private wasOpen;
    private onBoxClick;
    private renderValue;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-select-cascade": BkSelectCascade;
    }
}
//# sourceMappingURL=bk-select-cascade.d.ts.map