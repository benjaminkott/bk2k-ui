import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { BkChip } from "./bk-chip.js";
import "./bk-button.js";
import "#bk/i18n/parts/en/components/bk-chip-group.js";
import "#bk/i18n/parts/de/components/bk-chip-group.js";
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
 * - **Keyboard**: Tab enters the group at the chosen chip (otherwise the chip used last, otherwise the first) and leaves
 *   the group. ←/→ (and ↑/↓) move between the chips. Home/End move to the first and last chip.
 *   Backspace or Delete on a `removable` chip fires the `remove` event of that chip. The app removes the chip then,
 *   and the focus moves to the next chip. On a `removed` chip the same keys fire `restore`. Without `selection` and without a removable chip the
 *   chips are not focusable. They are a list (`role="list"`).
 * - **Filter chips**: `selection="multiple"` makes every chip a toggle button (`aria-pressed`, the
 *   group a `role="toolbar"`). `selection="single"` makes the group a listbox and every chip an
 *   option (`aria-selected`). Space, Enter or a click chooses. The value of a chip is its `value`
 *   attribute, otherwise its text. A chosen chip is `selected` (see `bk-chip`: `--bk-chip-selected-*`). Do not add
 *   a remove button to filter chips: a button inside an option or a toggle button is not allowed.
 * - **Forms**: with `selection` the group is a form field: `name`, `value` (single) or `values`
 *   (multiple, one entry per value), `required` (at least one), reset, disabled fieldsets and
 *   `<label for>`. It fires `input` and `change` when the user changes the choice.
 *
 * Name the group with `label` (or an outer `<label for>`, or `aria-label`). It is a layout without a
 * surface. The chips wrap like a `<bk-cluster>`.
 *
 * With `nowrap` the chips stay in one row, and the row scrolls sideways (a swipe on a touch screen, no visible scroll bar). It fades out on
 * a side that hides chips. The chosen chip and the chip with the focus scroll into the view. Use it on a narrow screen.
 *
 * **Max**: with `max`, a group of more than `max` chips shows the first `max` chips and a button "+N more". The button
 * expands the group to all chips and becomes "Show less". The group never hides a single chip. With `max` + 1 chips it
 * shows all of them, because the button would replace exactly one chip. The button is a stop in the tab order
 * after the chips. The focus stays on the button when it expands or collapses the group. The keyboard cannot reach hidden chips.
 *
 * i18n keys: `selectRequired` (the message for a missing choice), `chipGroupMore` (plural message with `{count}`;
 * `more-label` overrides it), `chipGroupLess` (`less-label` overrides it).
 *
 * @slot - `<bk-chip>` elements.
 * @csspart base - The row that lays out the chips.
 * @csspart more - The button that expands and collapses a group with `max`.
 * @cssprop --bk-chip-group-gap - Space between the chips (default --bk-space-cluster).
 * @cssprop --bk-chip-group-border - Border of a filter chip at rest (default --bk-line).
 * @cssprop --bk-chip-group-hover-border - Border of a filter chip under the pointer (default --bk-line-hover).
 * @cssprop --bk-chip-group-pressed-bg - Background of a filter chip while pressed (default --bk-pressed).
 * @cssprop --bk-chip-group-fade-size - With `nowrap`: width of the fade on a side that hides chips (default --bk-space-8).
 * @fires {Event} input - With `selection`: when the user changes the choice.
 * @fires {Event} change - With `selection`: when the user changes the choice.
 *
 * @tag bk-chip-group
 * @keyboard Tab - Enter the group at the chosen chip (otherwise the chip used last, otherwise the first), and leave it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next chip. ← and → follow the writing direction.
 * @keyboard Home, End - Move to the first or last chip.
 * @keyboard Space, Enter - With `selection`: choose the focused chip.
 * @keyboard Backspace, Delete - Remove a removable chip. The focus moves to the next chip. On a `removed` chip they restore it (`restore`), and the focus stays.
 * @a11y With a removable chip or `selection` the group is one stop in the tab order. `selection="single"` makes it a `listbox` and each chip an `option` with `aria-selected`; `selection="multiple"` makes it a `toolbar` of toggle buttons (`aria-pressed`). Without both, the group is a `list` and the chips are not focusable.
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
        nowrap: {
            type: BooleanConstructor;
            reflect: boolean;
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
    /** Chips that the user chooses: `single` (one, a listbox) or `multiple` (any number, toggle buttons). Unset: tags. */
    selection: "single" | "multiple" | undefined;
    /** Accessible name of the group. */
    label: string;
    /** Keeps the chips in one row that scrolls sideways. */
    nowrap: boolean;
    /** Number of chips to show before a "+N more" button. 0 (default) shows all chips. */
    max: number;
    /** Text of the "+N more" button; replaces the i18n message `chipGroupMore`. */
    moreLabel: string | undefined;
    /** Text of the "Show less" button; replaces the i18n message `chipGroupLess`. */
    lessLabel: string | undefined;
    private expanded;
    /** How many chips the button hides now (0: none hidden), and whether the button is visible. */
    private hiddenCount;
    private toggleable;
    /** Initial values, restored on form reset. */
    defaultValues: string[];
    private selected;
    private initialized;
    /** The chip that has the Tab stop. */
    private active;
    /** The position of a removed chip. The focus moves to the chip that takes its position. */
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
    /** The chip that has the Tab stop (the validation message attaches to it). */
    protected get control(): BkChip | null;
    protected formValue(): string | FormData | null;
    protected formState(value: string | File | FormData | null): string | undefined;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the chip that has the Tab stop. */
    focus(options?: FocusOptions): void;
    /** The value of a chip: its `value` attribute, else its text. */
    private valueOf;
    /** The chips can have focus: they are filter chips, or the user can remove one of them. */
    private get focusable();
    protected willUpdate(changed: PropertyValues): void;
    /** Hides the chips behind `max`. A group of `max` + 1 chips shows all chips, because the button would replace one chip. */
    private applyMax;
    protected updated(changed: PropertyValues): void;
    /** The chip that `revealChosen()` showed last: a later update does not scroll back to it. */
    private revealed;
    /** `nowrap`: a new choice scrolls into the view. */
    private revealChosen;
    private children$;
    /** Sets the role and the state of each chip, and keeps one Tab stop. */
    private syncChips;
    private onChildren;
    private chipOf;
    /** Chooses a chip (`single`) or toggles it (`multiple`). Fires `input` and `change`. */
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