import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "#bk/i18n/parts/en/components/bk-input-dial.js";
import "#bk/i18n/parts/de/components/bk-input-dial.js";
/** One value of a `<bk-input-dial>`. */
export interface DialOption {
    /** The value that the form submits. */
    value: string;
    /** The text on the strip and for screen readers (default: the value). */
    label?: string;
    /** A main step: it has a longer tick. */
    major?: boolean;
    /** A CSS colour. The strip then shows a line that runs through the colours of its values (a colour temperature). */
    color?: string;
}
/**
 * A dial: the user chooses one value of an ordered list. The values are on a strip that moves below a fixed mark, as on
 * a lens or a tuner. Use it for many steps with names of their own (1/60, 1/80, 1/100), where the neighbours help to
 * choose. For a number in a range use `<bk-input-slider>`. For a few choices use `<bk-segmented>`.
 *
 * ```html
 * <bk-input-dial label="Shutter" name="shutter" value="1/125"
 *   options='[{"value":"1/60","major":true},{"value":"1/80"},{"value":"1/100"},{"value":"1/125","major":true}]'></bk-input-dial>
 * ```
 *
 * - **Pointer**: the strip follows the finger or the mouse. After a quick swipe it rolls on and stops on a value. A
 *   press on a value chooses it. Escape during a drag returns to the value before the drag.
 * - **Wheel**: the wheel changes the value of the dial below the pointer, without a click: up is the next value, as with the
 *   arrow key. When the page scrolls and the dial comes below a pointer that rests, the page scrolls on.
 * - **Value**: `value` is the `value` of an option. Without a match the first option is the value.
 * - **Width**: the strip fills the width of its container and fades out at both ends.
 *
 * - **A device that answers later**: the dial shows the value that the user wants. Set `pending` until the device has it: the value gets a
 *   dotted line, and a short wait shows nothing. When the device does not take it, set `value` back and `refused` to the refused value: it
 *   is struck through on the strip. Clear it with the next change. `<bk-button-value>` has the same two attributes and says it in words.
 *
 * i18n key: `valueRefusedStays`.
 *
 * The element is form-associated. It submits `name=value`. It resets to the `value` attribute. A disabled `<fieldset>` disables it.
 *
 * @csspart field - Wrapper of label, control and hint.
 * @csspart label - The label.
 * @csspart control - The dial (`role="slider"`). It receives the focus.
 * @csspart strip - The strip with the values. It moves.
 * @csspart option - One value on the strip.
 * @csspart mark - The fixed mark in the middle.
 * @csspart hint - Hint text.
 * @cssprop --bk-input-dial-height - Height of the dial (default from `size`: 1.5 × --bk-control-sm|md|lg).
 * @cssprop --bk-input-dial-step - Distance between two values (default --bk-space-16).
 * @cssprop --bk-input-dial-bg - Background (default transparent).
 * @cssprop --bk-input-dial-radius - Corners (default --bk-radius-md).
 * @cssprop --bk-input-dial-color - Text colour of the values (default --bk-text-muted).
 * @cssprop --bk-input-dial-font-size - Text size of the values (default --bk-type-small).
 * @cssprop --bk-input-dial-active - Colour of the chosen value and of the mark (default --bk-accent-text).
 * @cssprop --bk-input-dial-refused-color - Colour of a refused value (default --bk-danger-text).
 * @cssprop --bk-input-dial-tick - Colour of the ticks (default --bk-line-strong).
 * @cssprop --bk-input-dial-major-tick - Colour of the ticks of the main steps (default --bk-text-muted).
 * @cssprop --bk-input-dial-mark-width - Width of the mark (default --bk-indicator-width).
 * @cssprop --bk-input-dial-fade - Part of the width where the strip fades out, at each end (default 18%).
 * @fires {Event} input - While the value changes.
 * @fires {Event} change - When the user commits a change: on release of a drag, on a press on a value, on each key press and on each step of the wheel.
 *
 * @keyboard ←, → - The value before or after. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - The value before or after.
 * @keyboard PageDown, PageUp - Five values back or forward.
 * @keyboard Home, End - The first or the last value.
 * @keyboard Escape - During a drag: return to the value before the drag.
 * @a11y WAI-ARIA APG slider: the dial is `role="slider"`. `aria-valuetext` is the label of the value. The strip is hidden from screen readers. `pending` sets `aria-busy`. A screen reader announces a refused value and the value that stays.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control. Replaces the `hint` text.
 * @tag bk-input-dial
 */
export declare class BkInputDial extends FormControl {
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
        pending: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        refused: {};
        value: {};
        options: {
            converter: {
                fromAttribute(text: string | null): DialOption[];
            };
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        hint: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The `value` of the chosen option. */
    value: string;
    /** The values in their order: `{ value, label?, major?, color? }`. In HTML, pass the array as JSON. */
    options: DialOption[];
    /** Visible label. Also the accessible name. */
    label: string;
    /** Help text below the dial. */
    hint: string;
    /** Height of the dial: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** The device does not have the value yet. */
    pending: boolean;
    /** The `value` of the option that the device refused. The strip strikes it through. */
    refused: string;
    private i18n;
    private answer;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string | undefined;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** The place of the value in `options`. */
    private get index();
    protected willUpdate(changed: PropertyValues): void;
    protected get control(): HTMLElement | null;
    protected computeValidity(): {
        flags: {};
        message: string;
    };
    protected formValue(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    focus(options?: FocusOptions): void;
    blur(): void;
    /** Moves `n` values forward. Fires no events, like the native `stepUp()`. */
    stepUp(n?: number): void;
    /** Moves `n` values back. Fires no events, like the native `stepDown()`. */
    stepDown(n?: number): void;
    private clamp;
    private go;
    private goFromUser;
    private onKeydown;
    private wheel;
    private onWheel;
    private dragging;
    private onPointerdown;
    updated(changed: PropertyValues): void;
    private strip;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-dial": BkInputDial;
    }
}
//# sourceMappingURL=bk-input-dial.d.ts.map