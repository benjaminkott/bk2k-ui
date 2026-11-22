import { type PropertyValues, type TemplateResult } from "lit";
import { type ListboxOption } from "./options.js";
import { TextField } from "./text-field.js";
/**
 * Styles of a choice field: the text field styles, popup surface and motion, option rows. `prefix`
 * names the public tokens: `--bk-<prefix>-chevron-color` and `--bk-<prefix>-popup-*`.
 */
export declare function choiceFieldStyles(prefix: string): import("lit").CSSResultGroup[];
export declare abstract class ChoiceField extends TextField {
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
    };
    /** Options as data; used when there are no `<option>` children. */
    options: ListboxOption[];
    /** Text shown while nothing is chosen. */
    placeholder: string | undefined;
    /** Keeps several values; read them from `values`. */
    multiple: boolean;
    protected expanded: boolean;
    /** Index in `rows` of the highlighted option (the active descendant), -1 for none. */
    protected activeIndex: number;
    protected childOptions: ListboxOption[];
    /** Initial values, restored on form reset. */
    defaultValues: string[];
    protected selection: string[];
    /** Id prefix of the rows: `${key}-opt-${i}`; the list is `${key}-list`. */
    protected readonly key: string;
    private observer;
    private stopAnchor?;
    constructor();
    /** The value (with `multiple`: the first value), or "". */
    get value(): string;
    set value(v: string);
    /** All values, in the order the user chose them. */
    get values(): string[];
    set values(v: string[]);
    /** All options, from children if present, else from the `options` property. */
    get allOptions(): ListboxOption[];
    /** A value is chosen: the clear button of `clearable` shows. */
    protected get filled(): boolean;
    /** Empties all values (the clear button of `clearable`). */
    protected emptyValue(): void | false;
    /** The options in list order; `activeIndex` and the row ids count in it. */
    protected abstract get rows(): ListboxOption[];
    /** Click or Enter on row `i` (an enabled row). */
    protected abstract pickRow(i: number): void;
    /** The values to start with when none is set: the `selected` options (single: the first one). */
    protected initialSelection(): string[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected formValue(): string | FormData | null;
    protected formState(value: string | File | FormData | null): string | undefined;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    /** The message of a missing required value. */
    protected get requiredMessage(): string;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    focus(options?: FocusOptions): void;
    blur(): void;
    /**
     * Whether value `v` is chosen. Like a native select, the empty value chooses an option with
     * `value=""` (a "Default" or "None" choice).
     */
    protected isChosen(v: string): boolean;
    /** The label of value `v` (the value itself if no option has it). */
    protected labelOf(v: string): string;
    /** Sets the selection; fires `input` and `change` when it changed. */
    protected commit(next: string[]): void;
    /** `multiple`: adds `v` to the values or removes it. */
    protected toggleValue(v: string): void;
    protected get popup(): HTMLElement | null;
    /** Whether the popup shows: while `expanded` (the combobox also needs something to show). */
    protected get popupShown(): boolean;
    /** Id of the active row for `aria-activedescendant`, while the list shows. */
    protected get activeId(): string | undefined;
    protected close(): void;
    protected updated(changed: PropertyValues): void;
    /** Shows the popup under the box (flipping above when there is no room), at least as wide as the box. */
    private openPopup;
    private stopAnchoring;
    /** `toggle` of the popup: a light dismiss (outside click) closes a `popover="auto"` without us. */
    protected onPopupToggle: (e: ToggleEvent) => void;
    /** `focusout` of the field: true when focus left the field (not to the popup or a slotted child). */
    protected focusLeft(e: FocusEvent): boolean;
    /**
     * The list keys while the list is open: ↓/↑ move (from no highlight: to the first/last option),
     * PageDown/PageUp jump 10, Home/End go to the ends when `homeEnd` is set. Disabled options are
     * skipped. Returns true when it handled the key.
     */
    protected listKey(e: KeyboardEvent, homeEnd: boolean): boolean;
    /** Escape on an open list: closes it and keeps the key from a surrounding dialog. */
    protected escape(e: KeyboardEvent): boolean;
    private onRowClick;
    /** The option rows of `rows`, grouped; a click picks, the pointer moves the highlight. */
    protected renderRows(label?: (o: ListboxOption) => unknown): TemplateResult;
}
//# sourceMappingURL=choice-field.d.ts.map