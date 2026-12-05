import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { BkChip } from "./bk-chip.js";
import "./bk-button.js";
/**
 * A set of `<bk-chip>`s that is one Tab stop: tags to remove, or filter chips to choose.
 *
 * ```html
 * <bk-chip-group label="Tags">
 *   <bk-chip removable>design</bk-chip>
 *   <bk-chip removable>tokens</bk-chip>
 * </bk-chip-group>
 * ```
 *
 * - **Keyboard**: Tab enters at the chosen chip (else the one used last, else the first) and leaves
 *   the group; ←/→ (and ↑/↓) move between the chips, Home/End go to the first and last.
 *   Backspace or Delete on a `removable` chip fires that chip's `remove`; remove the chip then,
 *   and the focus moves to the next chip. Without `selection` and without a removable chip the
 *   chips are not focusable: they are a list (`role="list"`).
 * - **Filter chips**: `selection="multiple"` makes every chip a toggle button (`aria-pressed`, the
 *   group a `role="toolbar"`); `selection="single"` makes the group a listbox and every chip an
 *   option (`aria-selected`). Space, Enter or a click chooses. The value of a chip is its `value`
 *   attribute, else its text. A chosen chip is `selected` (see `bk-chip`: `--bk-chip-selected-*`). Give filter chips
 *   no remove button: a button inside an option or a toggle button is not allowed.
 * - **Forms**: with `selection` the group is a form field: `name`, `value` (single) or `values`
 *   (multiple, one entry per value), `required` (at least one), reset, disabled fieldsets and
 *   `<label for>`. It fires `input` and `change` when the user changes the choice.
 *
 * Name the group with `label` (or an outer `<label for>`, or `aria-label`). A layout without a
 * surface: the chips wrap like a `<bk-cluster>`.
 *
 * **Max**: with `max`, a group of more than `max` chips shows the first `max` chips and a button "+N more". The button
 * expands the group to all chips and becomes "Show less". The group never hides a single chip: with `max` + 1 chips it
 * shows all of them, because the button would take the place of exactly one chip. The button is a stop in the tab order
 * after the chips; the focus stays on it when it expands or collapses. Hidden chips are not reachable by keyboard.
 *
 * i18n keys: `selectRequired` (the message of a missing choice), `chipGroupMore` (plural message with `{count}`;
 * `more-label` overrides it), `chipGroupLess` (`less-label` overrides it).
 *
 * @slot - `<bk-chip>` elements.
 * @csspart base - The row that lays out the chips.
 * @csspart more - The button that expands and collapses a group with `max`.
 * @cssprop --bk-chip-group-gap - Space between the chips (default --bk-space-cluster).
 * @cssprop --bk-chip-group-border - Border of a filter chip at rest (default --bk-line).
 * @cssprop --bk-chip-group-hover-border - Border of a filter chip under the pointer (default --bk-line-hover).
 * @cssprop --bk-chip-group-pressed-bg - Background of a filter chip while pressed (default --bk-pressed).
 * @fires {Event} input - With `selection`: when the user changes the choice.
 * @fires {Event} change - With `selection`: when the user changes the choice.
 *
 * @tag bk-chip-group
 * @keyboard Tab - Enter the group at the chosen chip (else the chip used last, else the first), and leave it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next chip; ← and → follow the writing direction.
 * @keyboard Home, End - Move to the first or last chip.
 * @keyboard Space, Enter - With `selection`: choose the focused chip.
 * @keyboard Backspace, Delete - Remove a removable chip; the focus moves to the next chip.
 * @a11y With a removable chip or `selection` the group is one stop in the tab order. `selection="single"` makes it a `listbox` and each chip an `option` with `aria-selected`; `selection="multiple"` makes it a `toolbar` of toggle buttons (`aria-pressed`). Without both the group is a `list` and the chips are not focusable.
 */
export declare class BkChipGroup extends FormControl {
    static shadowRootOptions: ShadowRootInit;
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
        selection: {
            reflect: boolean;
        };
        label: {};
        value: {
            noAccessor: boolean;
        };
        values: {
            attribute: boolean;
            noAccessor: boolean;
        };
        max: {
            type: NumberConstructor;
        };
        moreLabel: {
            attribute: string;
        };
        lessLabel: {
            attribute: string;
        };
        expanded: {
            state: boolean;
        };
    };
    /** Chips the user chooses: `single` (one, a listbox) or `multiple` (any, toggle buttons). Unset: tags. */
    selection: "single" | "multiple" | undefined;
    /** Accessible name of the group. */
    label: string;
    /** Number of chips to show before a "+N more" button. 0 (default) shows all chips. */
    max: number;
    /** Text of the "+N more" button; replaces the i18n message `chipGroupMore`. */
    moreLabel: string | undefined;
    /** Text of the "Show less" button; replaces the i18n message `chipGroupLess`. */
    lessLabel: string | undefined;
    private expanded;
    /** How many chips the button hides now (0: none hidden), and whether the button shows at all. */
    private hiddenCount;
    private toggleable;
    /** Initial values, restored on form reset. */
    defaultValues: string[];
    private selected;
    private initialized;
    /** The chip with the Tab stop. */
    private active;
    /** Where a removed chip stood: the focus goes to the chip in its place. */
    private removedAt;
    private i18n;
    private observer;
    constructor();
    /** The chosen value (with `multiple`: the first one), or "". */
    get value(): string;
    set value(v: string);
    /** All chosen values, in chip order. */
    get values(): string[];
    set values(v: string[]);
    /** The chips that show: all of them, or the first `max` of a collapsed group. */
    private get shown();
    /** The chips of the group, in order. */
    get chips(): BkChip[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** The chip with the Tab stop (it anchors the validation message). */
    protected get control(): BkChip | null;
    protected formValue(): string | FormData | null;
    protected formState(value: string | File | FormData | null): string | undefined;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the chip with the Tab stop. */
    focus(options?: FocusOptions): void;
    /** The value of a chip: its `value` attribute, else its text. */
    private valueOf;
    /** The chips take focus: they are filter chips, or one of them can be removed. */
    private get focusable();
    protected willUpdate(changed: PropertyValues): void;
    /** Hides the chips behind `max`. A group of `max` + 1 chips shows all: the button would replace one chip. */
    private applyMax;
    protected updated(changed: PropertyValues): void;
    /** Gives each chip its role and state, and keeps one Tab stop. */
    private syncChips;
    private onChildren;
    private chipOf;
    /** Chooses a chip (`single`) or flips it (`multiple`); fires `input` and `change`. */
    private choose;
    private onFocusIn;
    private onClick;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chip-group": BkChipGroup;
    }
}
//# sourceMappingURL=bk-chip-group.d.ts.map