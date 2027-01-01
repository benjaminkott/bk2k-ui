import { type PropertyValues, type TemplateResult } from "lit";
import { type ListboxOption, type OptionTemplate } from "./options.js";
import { TextField } from "./text-field.js";
import { VirtualController } from "./virtual.js";
import "#bk/i18n/parts/en/internal/choice-field.js";
import "#bk/i18n/parts/de/internal/choice-field.js";
/** Detail of the `highlight` event: the value of the highlighted option, `undefined` when no option is highlighted any more. */
export interface HighlightDetail {
    value: string | undefined;
}
/**
 * Styles of a choice field: the text field styles, popup surface and motion, option rows. `prefix`
 * names the public tokens: `--bk-<prefix>-chevron-color` and `--bk-<prefix>-popup-*`.
 */
export declare function choiceFieldStyles(prefix: string): import("lit").CSSResultGroup[];
export declare abstract class ChoiceField extends TextField {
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
    };
    /** Options as data; used when there are no `<option>` children. */
    options: ListboxOption[];
    /** Text shown while nothing is chosen. */
    placeholder: string | undefined;
    /** Keeps several values; read them from `values`. */
    multiple: boolean;
    /** Options are on the way: a loading row in the list, `aria-busy`. */
    loading: boolean;
    /** Draws the label part of each option row, for example each font in its own face: `(option, label) => html\`…\``. See `OptionTemplate`. */
    renderOption: OptionTemplate | undefined;
    protected expanded: boolean;
    /** Index in `rows` of the highlighted option (the active descendant), -1 for none. */
    protected activeIndex: number;
    protected childOptions: ListboxOption[];
    /** Initial values, restored on form reset. */
    defaultValues: string[];
    /** The content of a label: the app's `renderOption`, or none (the label text). */
    protected get optionLabel(): ((o: ListboxOption) => unknown) | undefined;
    /** The values that the app or the user set, also a value that no option has (yet). */
    private requested;
    /** Id prefix of the rows: `${key}-opt-${i}`; the list is `${key}-list`. */
    protected readonly key: string;
    private observer;
    private stopAnchor?;
    protected virtual: VirtualController;
    /** The rows of a virtual list (`optionRows`), set in `willUpdate`. */
    private rowLayout;
    /** The value of the last `highlight` event. */
    private toldHighlight;
    constructor();
    /** The chosen values: the requested values that count (`knownValues()`). */
    protected get selection(): string[];
    protected set selection(v: string[]);
    /** The values of `list` that count as chosen. Default: all of them (a combobox takes free text). bk-select keeps the values of its options. */
    protected knownValues(list: string[]): string[];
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
    /** The highlighted option while the list shows. None for a row that is no option of the list ("Select all"). */
    protected get highlighted(): ListboxOption | undefined;
    /**
     * Fires `highlight` when the value differs from the last one. The highlight that starts on the chosen value (the list
     * opens there) fires nothing: the app shows this value already.
     */
    private tellHighlight;
    protected willUpdate(changed: PropertyValues): void;
    /** Sets the rows of a virtual list; `reveal` moves its window to the active row. Subclasses that change `rows` in `willUpdate` call it again. */
    protected frameRows(reveal: boolean): void;
    protected updated(changed: PropertyValues): void;
    /** Shows the popup under the box (flipping above when there is no room), at least as wide as the box. */
    private openPopup;
    /** Sheet mode of the popup on a narrow screen (`auto`, `never`, `always`). `never` unless a subclass offers it. */
    protected get popupSheet(): string | undefined;
    private stopAnchoring;
    /** `toggle` of the popup: a light dismiss (outside click) closes a `popover="auto"` without us. */
    protected onPopupToggle: (e: ToggleEvent) => void;
    /** After the popup opened or closed. A field with a public `open` fires `toggle` here (bk-select, bk-combobox). */
    protected popupToggled(_open: boolean): void;
    /** `focusout` of the field: true when focus left the field (not to the popup or a slotted child). */
    protected focusLeft(e: FocusEvent): boolean;
    /**
     * The list keys while the list is open: ↓/↑ move (from no highlight: to the first/last option),
     * PageDown/PageUp jump 10, Home/End go to the ends when `homeEnd` is set. The list skips disabled
     * options. Returns true when it handled the key.
     */
    protected listKey(e: KeyboardEvent, homeEnd: boolean): boolean;
    /** Escape on an open list: closes it and keeps the key from a surrounding dialog. */
    protected escape(e: KeyboardEvent): boolean;
    private onRowClick;
    /** State of the "Select all" row, if `rows` has one: all, some or none of the enabled options are chosen. */
    protected get allState(): "true" | "mixed" | "false";
    /** Chooses all enabled options, or none when all are chosen (the "Select all" row). */
    protected toggleAll(): void;
    /**
     * The option rows of `rows`, grouped; a click picks, the pointer moves the highlight. Ends with the loading row and the
     * load-more sentinel. `label` gives the content of a label; without it the rows show `renderOption`, else the label text.
     */
    /** The rows show a check column. A field that never shows a selection in its list returns false. */
    protected get rowCheck(): boolean;
    protected renderRows(label?: ((o: ListboxOption) => unknown) | undefined, loadingRow?: boolean): TemplateResult;
}
//# sourceMappingURL=choice-field.d.ts.map