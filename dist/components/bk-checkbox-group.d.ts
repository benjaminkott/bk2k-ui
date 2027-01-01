import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "#bk/i18n/parts/en/components/bk-checkbox-group.js";
import "#bk/i18n/parts/de/components/bk-checkbox-group.js";
/**
 * A group of checkboxes that is one form field: the user chooses any number of a few visible
 * options.
 *
 * The group submits one `name` with a value for each checked box (like native checkboxes that
 * share a name).
 *
 * ```html
 * <bk-checkbox-group name="topics" label="Topics" description="Choose up to three." max="3">
 *   <bk-checkbox value="design" checked>Design</bk-checkbox>
 *   <bk-checkbox value="code">Code</bk-checkbox>
 *   <bk-checkbox value="ops">Operations</bk-checkbox>
 * </bk-checkbox-group>
 * ```
 *
 * The host has role="group". `label` names it (or an outer `<label for>`, or `aria-label`). Each
 * `<bk-checkbox>` child is a normal checkbox in the Tab order (the WAI-ARIA checkbox pattern),
 * but it submits nothing itself: it ignores its own `name` and `required`. The group handles the
 * events: a click on a box fires `input` and `change` on the group. `value` is the list of
 * checked values in document order.
 *
 * `variant="card"` shows every box as a choice card (a bordered box with the check at the end, the `hint`
 * of the box as its description, and `start` and `end` slots). The cards are the same as the cards of a
 * radio group. Use it for a few important options. A single `<bk-checkbox variant="card">` can also use it on its own.
 *
 * A picture in the `media` slot of the boxes makes a choice of pictures. With `orientation="horizontal"` these cards are a grid: columns
 * of the same width, also when a row is not full. In this grid ↑ and ↓ move by a row.
 *
 * `readonly` shows the checked boxes at full strength but accepts no change (an answer that is already given).
 *
 * `select-all` adds a "Select all" box above the boxes (`select-all-label` sets its text). It is checked
 * when all enabled boxes are checked, and mixed when some are checked. A click checks all boxes or none.
 * The group fires `input` and `change` once. In a vertical group the boxes are indented below it.
 *
 * Form-associated: `name`, `required` (at least one), `min`/`max` (number of checked boxes),
 * reset, disabled fieldsets, `<label for>` and state restore work as on a native control.
 *
 * @slot - `<bk-checkbox>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The element that arranges the checkboxes.
 * @csspart select-all - The "Select all" `<bk-checkbox>` of `select-all`.
 * @csspart hint - The hint text.
 * @csspart error - The validation message.
 * @cssprop --bk-checkbox-group-gap - Space between checkboxes stacked vertically (default --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-checkbox-group-gap-inline - Space between checkboxes side by side (default --bk-space-4; cards: --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-checkbox-group-card-min-width - The smallest width of a column in a grid of cards with pictures (default --bk-width-xs).
 * @cssprop --bk-checkbox-group-indent - Indent of the boxes below "Select all" in a vertical group (default --bk-space-6).
 * @cssprop --bk-checkbox-* - Look of each checkbox, see `<bk-checkbox>`.
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user checks or unchecks a box.
 * @fires {Event} change - When the user checks or unchecks a box.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-checkbox-group
 * @keyboard Tab - Move to the next box. Each box is a stop in the tab order.
 * @keyboard ←, →, ↑, ↓ - In a grid of cards with pictures: move the focus to the box beside, above or below. The boxes keep their state.
 * @keyboard Space - Check or uncheck the focused box.
 * @a11y WAI-ARIA APG checkbox: the host is a `group`. Name it with `label`, an outer `<label for>` or `aria-label`. The description and the error message describe the group. The box of `select-all` is mixed when some boxes are checked.
 */
export declare class BkCheckboxGroup extends FormControl {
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
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        hint: {};
        error: {};
        min: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selectAll: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        selectAllLabel: {
            attribute: string;
        };
    };
    /** Values of the checked boxes, in document order. */
    value: string[];
    /** `card` shows every box as a choice card, like `<bk-radio-group variant="card">`. */
    variant: "default" | "card" | undefined;
    /** Shows the checked boxes at full strength but accepts no change: an answer that the user already gave (`aria-readonly`). */
    readonly: boolean;
    /** Visible label above the checkboxes. */
    label: string;
    /** Help text below the checkboxes. */
    hint: string;
    /** Marks the field as one that can stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Error text below the checkboxes; also marks the group invalid. */
    error: string;
    /** Fewest checked boxes for a valid group. Unset: no lower limit (`required` means at least one). */
    min: number | undefined;
    /** Most checked boxes for a valid group. Unset: no upper limit. */
    max: number | undefined;
    /** `vertical` (default) stacks the checkboxes; `horizontal` puts them in a row that wraps. */
    orientation: "vertical" | "horizontal";
    /** `sm`, `md` (default) or `lg`: size of every checkbox and of the label. */
    size: "sm" | "md" | "lg";
    /** A "Select all" box above the boxes: checked, mixed or unchecked; it checks all or none. */
    selectAll: boolean;
    /** Text of the "Select all" box (default: i18n `selectAll`). */
    selectAllLabel: string;
    /** Initial value, restored on form reset. The default is the boxes that have a `checked` attribute. */
    defaultValue: string[];
    private boxes;
    /** A box has a picture (the state `media`). */
    private pictures;
    private initialized;
    private observer;
    private i18n;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** All, some or none of the enabled boxes are checked (the state of "Select all"). */
    private get allState();
    /** The user changes "Select all": check all enabled boxes, or none. Disabled boxes keep their state. */
    private onAll;
    protected get control(): HTMLElement | null;
    protected formValue(): FormData | null;
    protected formState(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the first enabled checkbox. */
    focus(options?: FocusOptions): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** A box changes: the group takes its state, then fires its own events instead of the events of the box. */
    private onBoxEvent;
    /** The arrow keys move the focus in a grid of pictures. Each box stays a stop in the tab order. */
    private onKeydown;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
    private renderAll;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-checkbox-group": BkCheckboxGroup;
    }
}
//# sourceMappingURL=bk-checkbox-group.d.ts.map