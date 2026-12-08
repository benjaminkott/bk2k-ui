import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "#bk/i18n/parts/en/components/bk-input-group.js";
import "#bk/i18n/parts/de/components/bk-input-group.js";
import "#bk/i18n/parts/load/components/bk-input-group.js";
/** Builds the value of the group from the values of its controls (in tree order) and the controls. */
export type InputGroupCompose = (values: string[], controls: HTMLElement[]) => string;
/**
 * One field around several inputs: a phone number with a country code, a duration with a unit, a price with
 * a currency. The group gives them one label, one hint, one error and one value.
 *
 * ```html
 * <bk-input-group name="duration" label="Duration" hint="Pick an amount and a unit.">
 *   <bk-input-number aria-label="Amount" value="30"></bk-input-number>
 *   <bk-select aria-label="Unit" value="min"><option value="min">minutes</option><option value="h">hours</option></bk-select>
 * </bk-input-group>
 * ```
 *
 * The children are `bk-input-*`, `bk-select` or `bk-combobox` elements without their own `label` (they name
 * themselves with `aria-label`), side by side with the space `--bk-input-group-gap`. The label names the group
 * (`role="group"`). A click on the label focuses the first child. Each child keeps its
 * own `name` and submits as usual, so a form can read the parts. The group has a value of its own when you set
 * one: set `value`, or set `compose` to a function that builds it from the child values; `name` submits it.
 * Child `input` and `change` events do not bubble out of the group: it fires its own `input` and `change`
 * after each of them.
 *
 * The group has the validity: `required` asks for a non-empty group value (with `compose`; else for
 * any child with a value), `setCustomValidity()` and `error` show one message under the group. A
 * `disabled` group disables its children; form reset and a disabled fieldset affect them like any form control.
 *
 * @slot - The `bk-input-*` and `bk-select` children.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The label.
 * @csspart group - The row of children.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-group-gap - Space between the children (default --bk-space-2).
 * @cssprop --bk-input-group-item-flex - Share of the width of each child (default `1 1 0`; set `flex` on a child for another).
 * @cssprop --bk-field-* - Shared field tokens (see `bk-input-text`): label-*, hint-color, error-color, required-color.
 * @fires {Event} input - After a child fires `input`.
 * @fires {Event} change - After a child fires `change`.
 *
 * @tag bk-input-group
 * @a11y The row is a `group` named by its label; hint and error describe it. Each child is a field with its own name (`aria-label`) and its own keyboard. A click on the label focuses the first child.
 */
export declare class BkInputGroup extends FormControl {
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
        label: {};
        hint: {};
        error: {};
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        value: {};
        compose: {
            attribute: boolean;
        };
    };
    /** Visible label of the group. Also its accessible name. */
    label: string;
    /** Help text under the group. */
    hint: string;
    /** Error text under the group; also marks it invalid. */
    error: string;
    /** Marks the group as one that can stay empty: "(optional)" after the label. */
    optional: boolean;
    /** The value of the group (what `name` submits). With `compose` it follows the children. */
    value: string;
    /** Builds `value` from the child values. The group calls it after every child event. */
    compose: InputGroupCompose | undefined;
    /** Initial value, restored on form reset. */
    defaultValue: string;
    private i18n;
    /** Children that this group disabled, so enabling the group enables only those. */
    private disabledByGroup;
    constructor();
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    /** The controls in the group. */
    get controls(): (HTMLElement & {
        value?: string;
    })[];
    /** Focuses the first control that can take focus. */
    focus(options?: FocusOptions): void;
    connectedCallback(): void;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: {
            valueMissing: boolean;
        };
        message: string;
    } | {
        flags: {
            valueMissing?: undefined;
        };
        message: string;
    };
    private get groupEmpty();
    /** Builds the value from the controls when `compose` is set. */
    private recompose;
    private onChild;
    /** The label sits in the group's shadow root and cannot point at a slotted child: a click focuses the first one. */
    private onLabelClick;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** A disabled group disables its controls; an enabled one enables only the controls that it disabled. */
    private passDisabled;
    private get errorText();
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-group": BkInputGroup;
    }
}
//# sourceMappingURL=bk-input-group.d.ts.map