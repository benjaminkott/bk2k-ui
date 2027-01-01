import { type PropertyValues } from "lit";
import { type AriaForwarding, type TriggerAria } from "../internal/anchor.js";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-button-value.js";
import "#bk/i18n/parts/de/components/bk-button-value.js";
/** The detail of `step` of a `<bk-button-value>`. */
export interface ValueStepDetail {
    /** How many values to go: positive is forward (the wheel up), negative is back. */
    steps: number;
}
/**
 * A button that shows a value under its name. A click chooses the value to change, for example with a `<bk-input-dial>` or in
 * a popover. Use a row of them for the settings of a device: each setting shows its value and opens its control.
 *
 * ```html
 * <bk-button-value label="Shutter" value="1/125" pressed></bk-button-value>
 * <bk-button-value label="ISO" value="400" note="Auto" readonly></bk-button-value>
 * ```
 *
 * `pressed` marks the value that the control below changes. Set it in the `click` listener. `readonly` shows a value that the
 * user cannot change now, for example one that the device sets itself. It can still get the focus, so a screen
 * reader reads it.
 *
 * With `steppable` the user also turns the mouse wheel on the button to change its value, without a click. The button fires `step`
 * with the number of steps. Set the new `value`, and set `pressed`, so the control below shows the same setting. Offer the
 * values in a control too: a keyboard and a finger have no wheel.
 *
 * **A device that answers later.** Show the new `value` at once and set `pending` until the device has it: a dotted line under the value
 * says so, and a short wait shows nothing. When the device does not take the value, set `value` back and `refused` to the text of the refused
 * one ("f/2.8"): it replaces the name, struck through as on the dial, and nothing moves. Clear it with the next change. `<bk-input-dial>` has the
 * same two attributes.
 *
 * i18n keys: `valueRefused`, `valueRefusedStays`.
 *
 * For a command use `<bk-button>`. For a value without an action use `<bk-stat>` or `<bk-facts>`.
 *
 * @csspart control - The native button.
 * @csspart label - The name of the value.
 * @csspart value - The value.
 * @csspart refused - The text of a refused value.
 * @cssprop --bk-button-value-label-color - Colour of the name (default --bk-text-muted).
 * @cssprop --bk-button-value-refused-color - Colour of the text of a refused value (default --bk-danger-text).
 * @cssprop --bk-button-value-label-size - Text size of the name (default --bk-text-xs).
 * @cssprop --bk-button-value-color - Colour of the value (default --bk-text).
 * @cssprop --bk-button-value-size - Text size of the value (default from `size`: --bk-type-body, --bk-type-h3, --bk-type-h1).
 * @cssprop --bk-button-value-weight - Weight of the value (default --bk-weight-medium).
 * @cssprop --bk-button-value-active - Colour of both while `pressed` (default --bk-accent-text).
 * @cssprop --bk-button-value-hover - Tint under the pointer (default --bk-hover).
 * @cssprop --bk-button-value-active-bg - Tint while the user presses it (default --bk-pressed).
 * @cssprop --bk-button-value-radius - Corners (default --bk-radius-control).
 * @cssprop --bk-button-value-padding - Space above and below the text (default --bk-space-1-5).
 * @fires {CustomEvent<ValueStepDetail>} step - With `steppable`: the user turned the wheel on the button.
 * @a11y A native button. Its name is the label, the note and the value. `pressed` sets `aria-pressed`. `readonly` sets `aria-disabled`: the button keeps the focus and does nothing. `pending` sets `aria-busy`. A screen reader announces a refused value and the value that stays.
 * @tag bk-button-value
 */
export declare class BkButtonValue extends BkElement implements AriaForwarding {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        pending: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        refused: {};
        label: {};
        value: {};
        note: {};
        pressed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        steppable: {
            type: BooleanConstructor;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        align: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The name of the value. */
    label: string;
    /** The value as text. */
    value: string;
    /** A short text after the name ("Auto"). */
    note: string | undefined;
    /** The value that the user changes now. */
    pressed: boolean;
    /** Shows the value, and a click does nothing. */
    readonly: boolean;
    /** Switches the button off. */
    disabled: boolean;
    /** The mouse wheel on the button fires `step`. */
    steppable: boolean;
    /** Text size of the value: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Side of the text: `start` (default), `center`, `end`. In a row, the last button with `end` closes the edge. */
    align: "start" | "center" | "end";
    /** The device does not have the value yet. */
    pending: boolean;
    /** The value that the device refused, as text. The button shows it struck through in place of the name. */
    refused: string;
    private i18n;
    private answer;
    private forwarded;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    forwardAria(aria: TriggerAria): void;
    /** Clicks the inner button, so a click from a script obeys the same states as a click of the user. */
    click(): void;
    private onClick;
    private wheel;
    private onWheel;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-button-value": BkButtonValue;
    }
}
//# sourceMappingURL=bk-button-value.d.ts.map