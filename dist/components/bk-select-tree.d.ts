import { type PropertyValues } from "lit";
import { ChoiceField } from "../internal/choice-field.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-icon.js";
import "./bk-tree.js";
import "./bk-tree-item.js";
import "../icons/set/chevron-down.js";
import "../icons/set/search.js";
import "#bk/i18n/parts/en/components/bk-select-tree.js";
import "#bk/i18n/parts/de/components/bk-select-tree.js";
/**
 * A select field whose popup shows a tree, for a value from a hierarchy: a category, an org unit,
 * a target folder.
 *
 * The data is the markup of `<bk-tree>`: nested `<bk-tree-item>` children with `value`, `label`, `icon`,
 * `disabled` and `expanded`. The component reads them as data and does not show them. The popup renders a real `<bk-tree>` with the
 * same rows (no copy of its code), so the keyboard and the look are those of `bk-tree`.
 *
 * ```html
 * <bk-select-tree name="category" label="Category">
 *   <bk-tree-item value="clothing" label="Clothing">
 *     <bk-tree-item value="shoes" label="Shoes"></bk-tree-item>
 *   </bk-tree-item>
 * </bk-select-tree>
 * ```
 *
 * - **Single**: any node can be the value, a branch too (a folder to move to). A click, Enter or
 *   Space on a node chooses it and closes the popup. The chevron opens a branch without choosing
 *   it.
 * - **`multiple`**: every row has a check box. Checking a branch checks all its enabled leaves. A
 *   branch with some leaves checked shows a dash (`aria-checked="mixed"`), as in `<bk-tree
 *   selection="multiple">`. The value is the list of the checked leaves (`values`, one form entry
 *   each). The box names a branch instead of its leaves when all of them are checked.
 *   The popup stays open.
 * - **`search`**: a text field above the tree filters the rows by label. The branches of a match
 *   are open, and the tree still shows the parents of a match. Arrow down moves the focus to the
 *   tree.
 * - **Keyboard**: Enter, Space and Alt + ↓ open the popup. The focus moves into it (the search
 *   field, else the tree, at the selected node). In the tree: ↑/↓ move. → opens a branch. ← closes
 *   it or goes to the parent (mirrored in right-to-left text). Home/End and typing a letter also
 *   move the focus. Escape closes the popup and returns the focus to the box. Tab closes the popup
 *   and moves the focus on.
 * - **Form**: form-associated like `<bk-select>`: `name`, `required`, reset, `<label for>`, disabled fieldsets,
 *   `input` and `change` events, `clearable`. The branches the user opened stay open while the field is in the document.
 *
 * The box is the shared text box of `<bk-input-text>`. The popup is the overlay surface around the tree
 * (the tree draws no surface itself). The `--bk-tree-*` tokens style the rows.
 *
 * i18n keys: `options` (name of the tree without a label), `selectRequired`, `listSearchLabel`,
 * `listSearchPlaceholder` and `listSearchNone` for `search`.
 *
 * @keyboard Enter, Space, Alt + ↓ - Open the popup and move into it.
 * @keyboard ↑, ↓, →, ←, Home, End - Move in the tree (see `<bk-tree>`).
 * @keyboard Enter, Space - Choose the node (`multiple`: check or uncheck it).
 * @keyboard Escape - Close the popup and return to the box.
 * @keyboard Tab - Close the popup and move the focus on.
 * @a11y The trigger is `role="combobox"` with `aria-haspopup="tree"`. Focus moves into the popup, which contains a WAI-ARIA tree view. Escape returns the focus to the trigger.
 * @tag bk-select-tree
 * @slot - `<bk-tree-item>` elements (read as data, not rendered).
 * @slot start - Leading content inside the box, for example a `<bk-icon>`.
 * @slot end - Trailing content inside the box, before the chevron.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The `<label>`.
 * @csspart box - The bordered box.
 * @csspart trigger - The focusable element with role=combobox.
 * @csspart value - The text of the chosen node(s).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart chevron - The dropdown icon.
 * @csspart popup - The popup.
 * @csspart search - The search field of `search`.
 * @csspart tree - The `<bk-tree>` in the popup.
 * @csspart empty - The "No options found" text of `search`.
 * @csspart hint - Hint text under the box.
 * @csspart error - Error text.
 * @cssprop --bk-select-tree-chevron-color - Chevron colour (default --bk-text-muted).
 * @cssprop --bk-select-tree-popup-bg - Popup background (default --bk-layer-overlay-bg).
 * @cssprop --bk-select-tree-popup-border - Popup border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-select-tree-popup-radius - Popup corner radius (default --bk-row-radius + the padding + the border: concentric with the rows).
 * @cssprop --bk-select-tree-popup-shadow - Popup shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-select-tree-popup-padding - Space between popup edge and rows (default --bk-space-1).
 * @cssprop --bk-select-tree-popup-offset - Gap between box and popup, read on open (default --bk-space-1).
 * @cssprop --bk-select-tree-popup-max-height - Popup max height (default --bk-popup-height-sm, at most half the viewport).
 * @cssprop --bk-select-tree-search-gap - Space between the search field and the tree (default --bk-space-1).
 * @cssprop --bk-select-tree-empty-color - Colour of the empty text (default --bk-text-muted).
 * @cssprop --bk-tree-* - The tree tokens apply to the rows of the popup, see `<bk-tree>`.
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses a node, checks or unchecks one, or clears the field.
 * @fires {Event} change - When the user chooses a node, checks or unchecks one, or clears the field.
 */
export declare class BkSelectTree extends ChoiceField {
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
        search: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        query: {
            state: boolean;
        };
    };
    /** A search field above the tree filters the rows by label. */
    search: boolean;
    private query;
    /** The data, read from the children. */
    private nodes;
    private flat;
    /** The branches that are open (by value). They stay open when the popup closes. The search opens all matches. */
    private open;
    constructor();
    get defaultValue(): string;
    set defaultValue(v: string);
    /** Every node as an option (label and value), in tree order. */
    get allOptions(): ListboxOption[];
    protected get rows(): ListboxOption[];
    protected pickRow(): void;
    /** The `selected` nodes of the markup: with `multiple` their leaves, else the first one. */
    protected initialSelection(): string[];
    static styles: import("lit").CSSResultGroup[];
    protected get control(): HTMLElement | null;
    private get tree();
    connectedCallback(): void;
    private readNodes;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Opens the popup. */
    showPicker(): void;
    private closeToTrigger;
    /** The nodes the box names: a branch whose leaves are all chosen represents them. */
    private chosenLabels;
    private onSelect;
    /** The user opened or closed a branch: remember it (the event does not bubble, so the capture phase receives it). */
    private onToggle;
    private onKeydown;
    private onPopupKeydown;
    /** Whether the popup was open when the pointer went down: the press light-dismisses it before the click. */
    private wasOpen;
    private onBoxClick;
    private visible;
    private renderNode;
    private renderValue;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-select-tree": BkSelectTree;
    }
}
//# sourceMappingURL=bk-select-tree.d.ts.map