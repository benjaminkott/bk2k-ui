import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type ListboxOption } from "../internal/options.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-listbox.js";
import "../icons/set/arrow-down.js";
import "../icons/set/arrow-up.js";
import "../icons/set/chevron-left.js";
import "../icons/set/chevron-right.js";
import "../icons/set/keyboard-double-arrow-left.js";
import "../icons/set/keyboard-double-arrow-right.js";
import "#bk/i18n/parts/en/components/bk-listbox-transfer.js";
import "#bk/i18n/parts/de/components/bk-listbox-transfer.js";
/**
 * Two lists to choose many items from a large set. One list shows the available items and the other
 * list shows the chosen items. Buttons move the selected items across. Users can review the result,
 * and with `reorder` they can order it. Use it for role permissions, report columns and group
 * members.
 *
 * ```html
 * <bk-listbox-transfer name="permissions" label="Permissions" filter reorder>
 *   <option value="read" selected>Read</option>
 *   <option value="write">Write</option>
 *   <option value="billing" data-description="Invoices and plans">Billing</option>
 * </bk-listbox-transfer>
 * ```
 *
 * It is content, not a container. It draws no surface (each list has the box of a field). It
 * composes two `<bk-listbox multiple>`, so rows, selection, the keyboard and long lists work as in
 * `bk-listbox`.
 *
 * - **Options** are `<option>` children (`selected` = chosen; `data-icon`, `data-description` as in `bk-listbox`)
 *   or the `options` property with `values`.
 * - **Moving**: Select rows in a list (click, Space, Shift ranges, Ctrl+A) and use the buttons. The
 *   buttons add or remove the selection, or add or remove all (all that the filter shows). Enter
 *   and a double click on a row move that row (or the
 *   selection, when the row is in it).
 * - **`filter`**: a search field above each list shows the options that match. The buttons act only on the options that the lists show.
 * - **`reorder`**: the chosen list uses the order that the user sets (`values` is in that order;
 *   without `reorder` it is in option order). The Move up and Move down buttons below the list, and
 *   Alt + ↑/↓, move the selected rows (or the active row). The form receives one entry for each
 *   value in that order.
 * - **Announcements**: a live region announces what moved ("Billing moved to Chosen"; "3 items moved to Available") and
 *   where a row went when reordered.
 * - **Form**: form-associated: `name`, `values`, `required` (at least one chosen), reset, `<label for>`, disabled
 *   fieldsets. `input` and `change` fire when the chosen set or its order changes.
 * - **Narrow**: below 480px of the nearest size container the lists stack and the buttons turn to point down and up.
 *
 * i18n keys: `transferAvailable`, `transferChosen` (`available-label` and `chosen-label` override them), `transferAdd`,
 * `transferAddAll`, `transferRemove`, `transferRemoveAll`, `transferMoveUp`, `transferMoveDown`, `transferMoved`,
 * `transferReordered`, `listSearchPlaceholder`, `listSearchLabel`, `selectRequired`, and the keys of `<bk-listbox>`.
 *
 * @keyboard Enter - Move the active row to the other list.
 * @keyboard Alt + ↑, Alt + ↓ - Move the selected or active rows up or down in the chosen list (`reorder`).
 * @keyboard Space, Shift + ↑, Shift + ↓, Ctrl + A - Select rows (see `<bk-listbox>`).
 * @a11y Two WAI-ARIA listboxes (multi-select) in a labelled group; the buttons have names. The component announces moves and reorders in a live region. No drag is needed: buttons and keys do all actions.
 * @tag bk-listbox-transfer
 * @slot - `<option>` elements (read as data, not rendered).
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, lists and hint.
 * @csspart label - The label.
 * @csspart available - The pane of the available items (filter and list).
 * @csspart chosen - The pane of the chosen items (filter and list).
 * @csspart filter - The filter fields.
 * @csspart list - The two lists (`<bk-listbox>`).
 * @csspart actions - The column of move buttons.
 * @csspart order - The Move up and Move down buttons.
 * @csspart hint - The hint under the lists.
 * @csspart error - Error text.
 * @cssprop --bk-listbox-transfer-gap - Space between the lists and the buttons (default --bk-space-3).
 * @cssprop --bk-listbox-transfer-list-height - Height after which a list scrolls (default --bk-popup-height-sm).
 * @cssprop --bk-listbox-transfer-pane-padding - Space inside a list box (default --bk-space-1-5).
 * @cssprop --bk-listbox-* - The list and row tokens apply, see `<bk-listbox>`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error, border, radius), see `<bk-input-text>`.
 * @fires {Event} input - When the chosen set or its order changes by the user.
 * @fires {Event} change - When the chosen set or its order changes by the user.
 */
export declare class BkListboxTransfer extends FormControl {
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
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        options: {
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
        reorder: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        filter: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        availableLabel: {
            attribute: string;
        };
        chosenLabel: {
            attribute: string;
        };
        childOptions: {
            state: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        queries: {
            state: boolean;
        };
        marked: {
            state: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        announcement: {
            state: boolean;
        };
    };
    /** Options as data; used when there are no `<option>` children. */
    options: ListboxOption[];
    /** Visible label of the group. Also its accessible name. */
    label: string;
    /** Help text below the lists. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. */
    optional: boolean;
    /** Error text below the lists; also marks it invalid. */
    error: string;
    /** Text size and row height of the lists: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** The chosen list uses the order that the user sets. The Move up and Move down buttons and Alt + ↑/↓ appear. */
    reorder: boolean;
    /** A search field above each list. */
    filter: boolean;
    /** Title of the available list (default: i18n `transferAvailable`). */
    availableLabel: string;
    /** Title of the chosen list (default: i18n `transferChosen`). */
    chosenLabel: string;
    private childOptions;
    private queries;
    /** How many rows are selected in each list (they enable the buttons). */
    private marked;
    private announcement;
    /** Initial values, restored on form reset. */
    defaultValues: string[];
    private chosen;
    private observer;
    private i18n;
    constructor();
    /** All options, from children if present, else from the `options` property. */
    get allOptions(): ListboxOption[];
    /** The chosen values: in the order of the chosen list (the user's order with `reorder`, else the option order). */
    get values(): string[];
    set values(v: string[]);
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    protected formValue(): FormData | null;
    protected formState(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    focus(options?: FocusOptions): void;
    private paneLabel;
    /** The options of a list that the filter shows: the chosen ones in their order, the others in option order. */
    private shown;
    private listOf;
    /** The values selected in a list, only those it shows. */
    private selectedIn;
    /** The row that has the active descendant in a list. */
    private activeIn;
    /** What a key or a double click acts on: the selection when the row is in it, else the row. */
    private targetsFor;
    private syncMarked;
    /** Clears the selection of a list (the rows moved to the other list). */
    private clearSelection;
    private changed;
    private labelOf;
    private announceMove;
    /** Adds values to the chosen list (at the end), or removes them. */
    private move;
    /** Moves the rows one place up or down in the chosen list (`reorder`). */
    private shift;
    private onKeydown;
    private onDblClick;
    private setQuery;
    protected updated(changed: PropertyValues): void;
    private renderPane;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-listbox-transfer": BkListboxTransfer;
    }
}
//# sourceMappingURL=bk-listbox-transfer.d.ts.map