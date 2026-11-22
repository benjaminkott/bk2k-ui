import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-icon.js";
export { edgeOption, optionStyles, readOptions, renderOptions, stepOption, type ListboxOption, type OptionRenderContext } from "../internal/options.js";
/**
 * An inline list to pick one or several options from (WAI-ARIA APG "Listbox"). Content, not a
 * container: it draws no surface, so put it in a `<bk-surface>`, a card or a panel. `<bk-select>`
 * shows the same option rows in its popup.
 *
 * ```html
 * <bk-listbox label="Role" name="role" value="viewer">
 *   <option value="viewer" data-icon="visibility" data-hint="Can open and read">Viewer</option>
 *   <option value="editor" data-hint="Can change content">Editor</option>
 *   <optgroup label="Admin"><option value="owner" disabled>Owner</option></optgroup>
 * </bk-listbox>
 * ```
 *
 * - **Options** are `<option>`/`<optgroup>` children (read as data) or the `options` property.
 *   `data-icon` adds an icon, `data-hint` a second line; disabled options are skipped.
 *   `data-meta` puts quiet text at the end of the row (where an item lives), `data-badge` a short
 *   tag (the kind of an item), `data-status` a status dot in that tone before the label. The dot
 *   only adds colour: say the status in the label or hint too.
 * - **Keyboard** (focus stays on the list, `aria-activedescendant` marks the option): ↑/↓ move,
 *   Home/End and PageUp/PageDown jump, typing jumps to a matching option, Space/Enter select.
 *   With `multiple`: Space/Enter toggle, Shift+↑/↓/Home/End/PageUp/PageDown select the range
 *   from the last toggled option (Ctrl/⌘ adds it to the selection), Ctrl/⌘+A selects all
 *   (again: none). Mouse: click selects (toggles with `multiple`), Shift+click selects a range.
 * - **Forms**: form-associated like a native `<select size>`: `name`, `value` (or `values` with
 *   `multiple`, submitted as one entry per value), `required`, reset, disabled fieldsets,
 *   `<label for>`. Fires `input` and `change` when the user changes the selection.
 *
 * i18n keys: `options` (list name without label), `selectRequired` (valueMissing message).
 *
 * @tag bk-listbox
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @csspart field - Wrapper of label, list and hint.
 * @csspart label - The label.
 * @csspart listbox - The list (role=listbox).
 * @csspart option - Each option.
 * @csspart group - Each group heading.
 * @csspart hint - The hint under the list, and the `data-hint` line of each option.
 * @csspart meta - The `data-meta` text at the end of an option.
 * @csspart badge - The `data-badge` tag of an option.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-max-height - Height after which the list scrolls (default none).
 * @cssprop --bk-listbox-row-pad - Block padding of the options (default from `density`: --bk-row-pad-*).
 * @cssprop --bk-listbox-option-height - Minimum option height (default from `size`: --bk-control-sm, --bk-row-height, --bk-control-lg).
 * @cssprop --bk-listbox-option-padding-inline - Inline padding of the options (default --bk-row-pad-inline).
 * @cssprop --bk-listbox-option-gap - Gap between icon, text and check (default --bk-row-gap).
 * @cssprop --bk-listbox-option-spacing - Space between options (default --bk-row-spacing).
 * @cssprop --bk-listbox-option-radius - Option corner radius (default --bk-row-radius).
 * @cssprop --bk-listbox-option-font-size - Option text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-listbox-option-icon-color - Option icon colour (default --bk-text-muted).
 * @cssprop --bk-listbox-option-hint-color - Colour of the `data-hint` line (default --bk-text-muted).
 * @cssprop --bk-listbox-option-meta-color - Colour of the `data-meta` text (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-fg - Text colour of the `data-badge` tag (default --bk-text-muted).
 * @cssprop --bk-listbox-option-badge-bg - Background of the `data-badge` tag (default --bk-neutral-soft).
 * @cssprop --bk-listbox-option-status-size - Size of the `data-status` dot (default --bk-space-2).
 * @cssprop --bk-listbox-option-hover-bg - Hovered and keyboard-highlighted option background (default --bk-hover).
 * @cssprop --bk-listbox-option-pressed-bg - Option background while pressed (default --bk-pressed).
 * @cssprop --bk-listbox-option-selected-bg - Selected option background (default --bk-selected).
 * @cssprop --bk-listbox-option-selected-fg - Selected option text and check colour (default --bk-accent-text).
 * @cssprop --bk-listbox-group-color - Group heading colour (default --bk-group-label-color, else --bk-text-muted).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input>`.
 * @fires input - When the user changes the selection.
 * @fires change - When the user changes the selection.
 */
export declare class BkListbox extends FormControl {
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
        value: {
            noAccessor: boolean;
        };
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        multiple: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        options: {
            attribute: boolean;
        };
        label: {};
        hint: {};
        error: {};
        size: {
            reflect: boolean;
        };
        density: {
            reflect: boolean;
        };
        childOptions: {
            state: boolean;
        };
        activeIndex: {
            state: boolean;
        };
        hasFocus: {
            state: boolean;
        };
    };
    /** Allows selecting several options; read them from `values`. */
    multiple: boolean;
    /** Options as data; used when there are no `<option>` children. */
    options: ListboxOption[];
    label: string;
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Error text below the list; also marks it invalid. */
    error: string;
    /** Text size and option height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Block padding of the options: `compact`, `default` or `comfortable`. */
    density: "compact" | "default" | "comfortable";
    private childOptions;
    private activeIndex;
    private hasFocus;
    /** Initial selection, restored on form reset. */
    defaultValues: string[];
    private selection;
    /** Where Shift ranges start: the option toggled last. */
    private anchor;
    private readonly key;
    private observer;
    private typeahead;
    private i18n;
    constructor();
    /** The selected value (the first one with `multiple`), or "". */
    get value(): string;
    set value(v: string);
    /** All selected values, in option order. */
    get values(): string[];
    set values(v: string[]);
    /** All options, from children if present, else from the `options` property. */
    get allOptions(): ListboxOption[];
    /** Index of the (first) selected option, -1 if none. */
    get selectedIndex(): number;
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    protected formValue(): string | FormData | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    focus(options?: FocusOptions): void;
    blur(): void;
    protected updated(changed: PropertyValues): void;
    private isSelected;
    private commit;
    private choose;
    private toggle;
    /** Selects the enabled options between the anchor and `to`; `add` keeps the current selection. */
    private selectRange;
    private pick;
    private onFocus;
    private onKeydown;
    private findTyped;
    private onLabelClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-listbox": BkListbox;
    }
}
//# sourceMappingURL=bk-listbox.d.ts.map