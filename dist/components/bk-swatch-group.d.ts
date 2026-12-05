import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type ColorSwatch } from "../internal/swatches.js";
/**
 * A choice of one colour from a few: a row of swatches. For any colour use `<bk-input-color>`.
 *
 * A radio group. Use it for the colour of a project, a label or a category, where the app gives the
 * colours.
 *
 * ```html
 * <bk-swatch-group name="color" label="Colour" value="#2f9e44" clearable none-label="Automatic">
 *   <option value="#e03131">Red</option>
 *   <option value="#2f9e44">Green</option>
 *   <option value="#1971c2">Blue</option>
 * </bk-swatch-group>
 * ```
 *
 * - The colours are `<option>` children (the value is a CSS colour, the text its name) or the
 *   `colors` property (CSS colours, or `{ color, label }`). A colour without a name takes
 *   its value as the name.
 * - `value` is the chosen colour as the app wrote it, `""` while none is chosen.
 * - `clearable` adds a first swatch that stands for no colour (`value` is `""`): "Automatic",
 *   "None". Name it with `none-label` (default: i18n `noColor`).
 * - Keyboard (APG radio group): one tab stop; the arrow keys move and choose, Home and End jump.
 * - Form-associated: `name`, `required`, reset, disabled fieldsets. Fires `input` and `change`.
 *
 * @csspart field - Wrapper of label, swatches, hint and error.
 * @csspart label - The visible label.
 * @csspart swatches - The group of swatches.
 * @csspart swatch - Each swatch button.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-swatch-group-size - Width and height of a swatch button (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-swatch-group-gap - Space between the swatches (default --bk-space-1).
 * @cssprop --bk-swatch-group-radius - Corner radius of a swatch button (default --bk-radius-sm; a circle with `shape="circle"`).
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses a colour.
 * @fires {Event} change - When the user chooses a colour.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control takes it as its description.
 * @tag bk-swatch-group
 */
export declare class BkSwatchGroup extends FormControl {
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
        colors: {
            attribute: boolean;
        };
        label: {};
        hint: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        shape: {
            reflect: boolean;
            useDefault: boolean;
        };
        clearable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        noneLabel: {
            attribute: string;
        };
    };
    /** The chosen colour, as one of the colours is written; `""` for none. */
    value: string;
    /** The colours to choose from: CSS colours, or `{ color, label }`. Takes the place of the `<option>` children. */
    colors: ColorSwatch[];
    /** Visible label above the swatches. */
    label: string;
    /** Help text below the swatches. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `square` (default) or `circle`. */
    shape: "square" | "circle";
    /** Adds a first swatch that stands for no colour. */
    clearable: boolean;
    /** Name of the swatch for no colour (default: i18n `noColor`). */
    noneLabel: string;
    /** The value a form reset goes back to (the `value` attribute). */
    defaultValue: string;
    private i18n;
    private items;
    private observer;
    constructor();
    static styles: import("lit").CSSResult[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the chosen swatch, else the first one. */
    focus(options?: FocusOptions): void;
    protected willUpdate(changed: PropertyValues): void;
    private pick;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-swatch-group": BkSwatchGroup;
    }
}
//# sourceMappingURL=bk-swatch-group.d.ts.map