import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
/**
 * A group of checkboxes that is one form field: the user chooses any number of a few visible
 * options, and the group submits one `name` with a value for each checked box (like native
 * checkboxes that share a name).
 *
 * ```html
 * <bk-checkbox-group name="topics" label="Topics" hint="Choose up to three." max="3">
 *   <bk-checkbox value="design" checked>Design</bk-checkbox>
 *   <bk-checkbox value="code">Code</bk-checkbox>
 *   <bk-checkbox value="ops">Operations</bk-checkbox>
 * </bk-checkbox-group>
 * ```
 *
 * The host is a role="group" named by `label` (or an outer `<label for>`, or `aria-label`). Each
 * `<bk-checkbox>` child stays a normal checkbox in the Tab order (the WAI-ARIA checkbox pattern),
 * but submits nothing itself: its own `name` and `required` are ignored. The group takes the
 * events: a click on a box fires `input` and `change` on the group, and `value` is the list of
 * checked values in document order.
 *
 * `variant="card"` shows every box as a choice card (bordered box, the check at the end, the box's
 * `hint` as its description, `start` and `end` slots), the same as the cards of a radio group;
 * use it for a few weighty options. A single `<bk-checkbox variant="card">` can opt in on its own.
 *
 * `readonly` keeps the checked boxes at full strength but takes no change (a given answer).
 *
 * Form-associated: `name`, `required` (at least one), `min`/`max` (number of checked boxes),
 * reset, disabled fieldsets, `<label for>` and state restore work as on a native control.
 *
 * @slot - `<bk-checkbox>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The box that lays out the checkboxes.
 * @csspart hint - The hint text.
 * @csspart error - The validation message.
 * @cssprop --bk-checkbox-group-gap - Space between checkboxes stacked vertically (default --bk-space-2).
 * @cssprop --bk-checkbox-group-gap-inline - Space between checkboxes side by side (default --bk-space-4).
 * @cssprop --bk-checkbox-* - Look of each checkbox, see `<bk-checkbox>`.
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input>`.
 * @fires input - When the user checks or unchecks a box.
 * @fires change - When the user checks or unchecks a box.
 *
 * @tag bk-checkbox-group
 */
export declare class BkCheckboxGroup extends FormControl {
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
            attribute: boolean;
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
        };
        size: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Values of the checked boxes, in document order. */
    value: string[];
    /** `card` shows every box as a choice card, like `<bk-radio-group variant="card">`. */
    variant: "default" | "card" | undefined;
    /** Shows the checked boxes at full strength but takes no change: an answer that is given (`aria-readonly`). */
    readonly: boolean;
    /** Visible label above the checkboxes. */
    label: string;
    /** Help text below the checkboxes. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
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
    /** Initial value, restored on form reset. Defaults to the boxes with a `checked` attribute. */
    defaultValue: string[];
    private boxes;
    private initialized;
    private observer;
    constructor();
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
    /** Focuses the first enabled checkbox. */
    focus(options?: FocusOptions): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** A box changed: take its state, then fire the group's own events instead of the box's. */
    private onBoxEvent;
    private onClick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-checkbox-group": BkCheckboxGroup;
    }
}
//# sourceMappingURL=bk-checkbox-group.d.ts.map