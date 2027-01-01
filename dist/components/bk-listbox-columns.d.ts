import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-icon.js";
import "./bk-listbox-item.js";
import "../icons/set/check.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/description.js";
import "../icons/set/label.js";
import "#bk/i18n/parts/en/components/bk-listbox-columns.js";
import "#bk/i18n/parts/de/components/bk-listbox-columns.js";
/** One entry of the data of `<bk-listbox-columns>`: a leaf, or a branch with `children`. */
export interface ListboxColumnsItem {
    value: string;
    label: string;
    icon?: string;
    description?: string;
    disabled?: boolean;
    children?: ListboxColumnsItem[];
}
/** Reads the `<bk-listbox-item>` children of `host` as data. */
export declare function readColumnItems(host: Element | null): ListboxColumnsItem[];
/** The values from the top down to `value` (a leaf), or [] if no entry has it. */
export declare function pathOf(items: ListboxColumnsItem[], value: string): string[];
/**
 * A hierarchy that shows one level at a time in columns to the right (Miller columns). The first
 * column lists the top level. A click or arrow on an entry with children shows the children in the
 * next column. A leaf is the value. Use it for regular, deep data such as country, region and city.
 * It is content, not a container. It draws no surface. `<bk-select-cascade>` shows it in a popup. A
 * panel or card can contain it inline.
 *
 * ```html
 * <bk-listbox-columns name="location" label="Location">
 *   <bk-listbox-item value="de" label="Germany">
 *     <bk-listbox-item value="by" label="Bavaria">
 *       <bk-listbox-item value="muc" label="Munich"></bk-listbox-item>
 *     </bk-listbox-item>
 *   </bk-listbox-item>
 * </bk-listbox-columns>
 * ```
 *
 * - **Data**: nested `<bk-listbox-item>` children (`value`, `label`, `icon`, `description`, `disabled`), or the `items`
 *   property (`{ value, label, children }[]`). An entry with children is a branch and cannot be the value.
 * - **Value**: `value` is the chosen leaf. `path` is the values from the top level down to it
 *   (read-only: set `value` to change it). The form receives the leaf under `name`. `required`
 *   needs a leaf. `input` and `change` fire when the
 *   user chooses another leaf.
 * - **Keyboard**: every column is a listbox and the focus moves between them (one Tab stop: the
 *   current column). ↑/↓ move in a column and show the children of the entry in the next one. → (←
 *   in right-to-left text) goes to the next column. ← goes back. Enter and Space open a branch or
 *   choose a leaf. Home/End go to the first and last entry. Typing a letter goes to a matching
 *   entry.
 * - **Narrow**: where the nearest size container is below 480px, one column shows at a time with a
 *   back button on top (i18n `cascadeBack`). A branch opens the next column in its place.
 *
 * i18n keys: `cascadeColumn` (name of a column: "Level 2"), `cascadeBack`, `selectRequired`.
 *
 * @keyboard ↑, ↓ - Move in the column.
 * @keyboard →, Enter, Space - On a branch: open the next column.
 * @keyboard ← - Go back to the previous column.
 * @keyboard Enter, Space - On a leaf: choose it.
 * @keyboard Home, End - First and last entry of the column.
 * @keyboard Any letter - Go to the next entry that starts with the typed text.
 * @a11y Each column is a WAI-ARIA listbox with `aria-activedescendant`. The entries on the open path are selected. The name of a column is the label and its level.
 * @tag bk-listbox-columns
 * @slot - `<bk-listbox-item>` elements (read as data, not rendered).
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, columns and hint.
 * @csspart label - The label.
 * @csspart columns - The row of columns.
 * @csspart column - One column (role=listbox).
 * @csspart option - Each entry (role=option). It has the value of the option in `data-value`.
 * @csspart back - The back button of the narrow layout.
 * @csspart description - The second line of an entry.
 * @csspart hint - The hint under the columns.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-columns-column-width - Width of a column (default 3 × --bk-space-16).
 * @cssprop --bk-listbox-columns-max-height - Height after which a column scrolls (default --bk-popup-height-sm).
 * @cssprop --bk-listbox-columns-divider - Colour of the line between the columns (default --bk-line).
 * @cssprop --bk-listbox-columns-path-bg - Background of the entries on the open path (default --bk-selected).
 * @cssprop --bk-listbox-columns-chevron-color - Colour of the arrow of a branch (default --bk-text-faint).
 * @cssprop --bk-listbox-option-* - The entries are listbox rows: the `<bk-listbox>` option tokens apply (height, padding, radius, font size, hover and pressed colours, selected text colour).
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another leaf.
 * @fires {Event} change - When the user chooses another leaf.
 */
export declare class BkListboxColumns extends FormControl {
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
        value: {
            noAccessor: boolean;
        };
        items: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        hint: {};
        error: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        childItems: {
            state: boolean;
        };
        nav: {
            state: boolean;
        };
        col: {
            state: boolean;
        };
        hasFocus: {
            state: boolean;
        };
    };
    /** The data when there are no `<bk-listbox-item>` children. */
    items: ListboxColumnsItem[];
    /** Visible label. Also the accessible name. */
    label: string;
    /** Help text below the columns. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. */
    optional: boolean;
    /** Error text below the columns; also marks it invalid. */
    error: string;
    /** Text size and entry height: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    private childItems;
    /** The entry on the open path in each column, from the first column on. */
    private nav;
    /** The current column. It has the Tab stop and the focus. The narrow layout shows it. */
    private col;
    private hasFocus;
    /** Initial value, restored on form reset. */
    defaultValue: string;
    private _value;
    private readonly key;
    private observer;
    private typeahead;
    private i18n;
    private focusPending;
    constructor();
    /** The chosen leaf, or "". */
    get value(): string;
    set value(v: string);
    /** The data: the children, else `items`. */
    get data(): ListboxColumnsItem[];
    /** The values from the top level down to the chosen leaf ([] without a value). */
    get path(): string[];
    /** The labels from the top level down to the chosen leaf. */
    get pathLabels(): string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the current column. */
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Shows the path of the chosen leaf (the open entries and the last column), as when the list is new. */
    showPath(): void;
    /** The lists of the columns: the top level, then the children of each entry on the path that has some. */
    private lists;
    private firstEnabled;
    /** The entry the column highlights: the one on the path, else (with focus) the first enabled one. */
    private activeOf;
    private rowId;
    /** Puts `item` on the path at `level`. The deeper columns change to match. */
    private setNav;
    private goTo;
    /** Opens a branch: the next column becomes current; its entry is the one on the chosen path, else the first. */
    private enter;
    /** Chooses a leaf: it becomes the value, the path is the open path. */
    private choose;
    private activate;
    private onRowClick;
    /** The focus goes to another column: that column takes over, so nothing renders between the two. */
    private onBlur;
    private onFocus;
    private onKeydown;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private renderColumn;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-listbox-columns": BkListboxColumns;
    }
}
//# sourceMappingURL=bk-listbox-columns.d.ts.map