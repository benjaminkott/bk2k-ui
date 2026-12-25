import { type PropertyValues, type TemplateResult } from "lit";
import { FormControl } from "./form-control.js";
import { SlotController } from "./slots.js";
/**
 * Box size of a checkbox per `size`. `bk-radio` reads the same tokens, so a checkbox and a radio
 * of one size stay equal. `--bk-checkbox-size` overrides every size.
 */
export declare const checkboxSize: {
    sm: import("lit").CSSResult;
    md: import("lit").CSSResult;
    lg: import("lit").CSSResult;
};
/**
 * Shared base for checkbox and switch: a native checkbox input in the shadow root, a label slot
 * (or `label` attribute) and an optional description, a second line under the label. Submits `value` (default "on") when checked.
 */
export declare abstract class ToggleControl extends FormControl {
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
        checked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        value: {};
        label: {};
        description: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
        };
    };
    /** Whether the control is on. Reflects to the `checked` attribute. */
    checked: boolean;
    /** Submitted value when checked (default "on"). */
    value: string;
    /** Label text; the default slot takes rich label content instead. */
    label: string;
    /** A second, muted line under the label (as on `bk-radio` and `bk-menu-item`). */
    description: string;
    /** `sm`, `md` (default) or `lg`: size of the control and of the label text. */
    size: "sm" | "md" | "lg";
    /** `end` (default): the label after the control. `start`: the label first and the control at the end of the row (settings lists). */
    labelPosition: "start" | "end";
    /** `card` shows the control as a choice card (bordered box, `start` and `end` slots, the description under the label); unset takes the group's. */
    variant: "default" | "card" | undefined;
    /** Initial state, restored on form reset. Defaults to the `checked` attribute. */
    defaultChecked: boolean;
    /** State a group (`<bk-checkbox-group>`) passes down; null outside a group. */
    private group;
    protected readonly slots: SlotController;
    constructor();
    connectedCallback(): void;
    /**
     * Called by a group that submits for its boxes (`<bk-checkbox-group>`). In a group the box submits
     * nothing and has no validity of its own; the group's disabled and invalid state show on it.
     * Pass null to release the box.
     */
    setGroupState(o: {
        disabled: boolean;
        invalid: boolean;
        card?: boolean;
        readonly?: boolean;
    } | null): void;
    protected get isDisabled(): boolean;
    protected willUpdate(changed: PropertyValues): void;
    /** Label, hint, error and required marker come from the shared field styles (--bk-field-* tokens). */
    static toggleStyles: import("lit").CSSResult;
    protected get control(): HTMLInputElement | null;
    protected formValue(): string | null;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    focus(options?: FocusOptions): void;
    /** Flips the checked state like a user click, firing input and change. */
    toggle(): void;
    /** The native `input` leaves the shadow root: the host takes the new state first, so a listener reads it. */
    protected onInput(e: Event): void;
    protected onChange(e: Event): void;
    /** The indicator (a box, a track). It puts `input`, the native input, as its first child. */
    protected abstract renderIndicator(input: TemplateResult): TemplateResult;
    /** The picture of a choice card, for a control that has one. */
    protected renderMedia(_labelled: boolean): unknown;
    protected inputAttrs(): Record<string, string>;
    render(): TemplateResult<1>;
}
//# sourceMappingURL=toggle-control.d.ts.map