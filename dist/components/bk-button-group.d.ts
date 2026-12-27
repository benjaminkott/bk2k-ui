import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-button.js";
import "#bk/i18n/parts/en/components/bk-button-group.js";
import "#bk/i18n/parts/de/components/bk-button-group.js";
import "#bk/i18n/parts/load/components/bk-button-group.js";
export type ButtonGroupSelection = "none" | "single" | "multiple";
/**
 * Joins buttons into one connected shape: no gap, shared borders, square inner corners. The group is
 * layout, not a surface: it draws nothing of its own.
 *
 * ```html
 * <bk-button-group label="Show" selection="multiple" name="show">
 *   <bk-button value="starred" icon="star">Starred</bk-button>
 *   <bk-button value="unread" icon="mail">Unread</bk-button>
 * </bk-button-group>
 * ```
 *
 * Its children are `<bk-button>` elements and `<bk-menu>` elements whose trigger is a `<bk-button>`. A split button
 * is a `<bk-button>` followed by a `<bk-menu>` with an icon-only trigger.
 * `orientation="vertical"` stacks them.
 *
 * **Toggle group**: `selection="single"` (one button is pressed, and one stays pressed) or
 * `selection="multiple"` makes the direct `<bk-button>` children toggles. Each has `aria-pressed`.
 * The group has `role="group"` with the name from `label`. The group has one Tab stop (roving
 * tabindex). The arrow keys along `orientation` move focus (wrapping, reversed in RTL). Home and End
 * move focus to the first and last button. Space and Enter toggle. A `<bk-menu>` in a toggle group is not a toggle.
 *
 * Form-associated: `name` submits the `value` of each pressed button (the `value` of the button, or
 * its label text). `value` is the pressed value of a single group. `values` is the list of a multiple
 * group. `required` needs one pressed button. A form reset restores the buttons that were pressed at load.
 *
 * @slot - `<bk-button>` and `<bk-menu>` elements.
 * @csspart group - The element with `role="group"`.
 * @cssprop --bk-button-group-radius - Outer corner radius (default --bk-button-radius, else --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-button-group-overlap - How far neighbours overlap, so two borders become one (default --bk-border-width).
 * @fires {Event} input - When the user presses or releases a button of a toggle group.
 * @fires {Event} change - When the user presses or releases a button of a toggle group.
 *
 * @tag bk-button-group
 * @keyboard Tab - In a toggle group: enter the group at one button, and leave it.
 * @keyboard ←, → - In a toggle group: move to the previous or next button (wrapping); ↑ and ↓ in a vertical group. The arrows follow the writing direction.
 * @keyboard Home, End - In a toggle group: move to the first or last button.
 * @keyboard Space, Enter - Toggle the focused button.
 * @a11y The host part is a `group` with the name from `label`. A toggle group has one stop in the tab order; each button says its state with `aria-pressed`.
 */
export declare class BkButtonGroup extends FormControl {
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
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        selection: {
            reflect: boolean;
            useDefault: boolean;
        };
        value: {};
        values: {
            attribute: boolean;
        };
    };
    /** Accessible name of the group. */
    label: string | undefined;
    /** `horizontal` (default) or `vertical`. */
    orientation: "horizontal" | "vertical";
    /** `none` (default): plain buttons. `single` or `multiple`: a toggle group. */
    selection: ButtonGroupSelection;
    /** The pressed value of a `single` group; empty when none is pressed. */
    value: string;
    /** The pressed values of a `multiple` group. */
    values: string[];
    /** Pressed values at load, restored on form reset. */
    private defaults;
    /** The buttons that the group disabled. The group enables only these again. */
    private disabledByGroup;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    /** The buttons that toggle: direct `<bk-button>` children without a link. */
    private get toggles();
    private get toggling();
    private valueOf;
    /** The pressed values, whatever the selection. */
    private get pressedValues();
    protected formValue(): FormData | null;
    protected formState(value: string | File | FormData | null): string | undefined;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** Sets the pressed state, the Tab stop and the disabled state on the buttons. */
    private syncButtons;
    private buttonFrom;
    private onClick;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button-group": BkButtonGroup;
    }
}
//# sourceMappingURL=bk-button-group.d.ts.map