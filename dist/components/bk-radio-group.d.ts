import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { BkRadio } from "./bk-radio.js";
/**
 * A group of radio buttons: the user chooses exactly one of a few visible options.
 *
 * ```html
 * <bk-radio-group name="plan" label="Plan" value="team">
 *   <bk-radio value="solo" description="One person, all features.">Solo</bk-radio>
 *   <bk-radio value="team" description="Up to 20 people.">Team</bk-radio>
 *   <bk-radio value="org" disabled>Organization</bk-radio>
 * </bk-radio-group>
 * ```
 *
 * Behaves like a group of native radio buttons (the WAI-ARIA radio group pattern): the host is the
 * role="radiogroup", each `<bk-radio>` a role="radio". Tab enters at the checked radio (or the
 * first enabled one), the arrow keys move and select (wrapping, skipping disabled radios), Space
 * selects. Form-associated: `name`, `value`, `required`, reset, disabled fieldsets, `<label for>`
 * and state restore work as on a native control; fires native-style `input` and `change`.
 *
 * Name it with `label` (visible), an outer `<label for>`, or `aria-label`. The initial value comes
 * from `value`, else from a `<bk-radio checked>`.
 *
 * `readonly` keeps the choice at full strength but takes no new one (a given answer); the arrow
 * keys still move the focus to read the options.
 *
 * `variant="card"` shows every radio as a choice card (bordered box, optional icon in the radio's
 * `start` slot, description); use it for a few weighty options such as access levels, plans or
 * colour swatches. A single `<bk-radio variant="card">` can also opt in on its own.
 *
 * @slot - `<bk-radio>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The box that lays out the radios.
 * @csspart hint - The hint text.
 * @csspart error - The validation message.
 * @cssprop --bk-radio-group-gap - Space between radios stacked vertically (default --bk-space-1; cards: --bk-space-2).
 * @cssprop --bk-radio-group-gap-inline - Space between radios side by side (default --bk-space-4; cards: --bk-space-2).
 * @cssprop --bk-radio-* - Look of each radio, see `<bk-radio>`.
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another radio.
 * @fires {Event} change - When the user chooses another radio.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control takes it as its description.
 * @tag bk-radio-group
 * @keyboard Tab - Enter the group at the checked radio (or at the first one), and leave it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next radio and check it (wrapping, skipping disabled ones). ← and → follow the writing direction.
 * @keyboard Space - Check the focused radio.
 * @a11y WAI-ARIA APG radio group: the host is a `radiogroup`, each `<bk-radio>` a `radio`. Name it with `label`, an outer `<label for>` or `aria-label`. In a `readonly` group the arrow keys move the focus and the choice stays.
 */
export declare class BkRadioGroup extends FormControl {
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
        value: {};
        label: {};
        hint: {};
        error: {};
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
            useDefault: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Value of the checked radio; empty when none is checked. */
    value: string;
    /** Visible label above the radios. */
    label: string;
    /** Help text below the radios. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Error text below the radios; also marks the group invalid. */
    error: string;
    /** `vertical` (default) stacks the radios; `horizontal` puts them in a row that wraps. */
    orientation: "vertical" | "horizontal";
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `default` or `card` (every radio is a choice card). */
    variant: "default" | "card";
    /** Shows the choice at full strength but takes no new one: an answer that is given (`aria-readonly`). */
    readonly: boolean;
    /** Initial value, restored on form reset. Defaults to the `value` attribute or a checked radio. */
    defaultValue: string;
    private radios;
    private observer;
    constructor();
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
    /** The checked radio, if any. */
    get selected(): BkRadio | undefined;
    /** Focuses the checked radio, or the first enabled one. */
    focus(options?: FocusOptions): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    private radioFrom;
    private pick;
    private onClick;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-radio-group": BkRadioGroup;
    }
}
//# sourceMappingURL=bk-radio-group.d.ts.map