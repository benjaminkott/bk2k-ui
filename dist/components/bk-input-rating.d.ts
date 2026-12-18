import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-icon.js";
import "../icons/set/star.js";
import "#bk/i18n/parts/en/components/bk-input-rating.js";
import "#bk/i18n/parts/de/components/bk-input-rating.js";
import "#bk/i18n/parts/load/components/bk-input-rating.js";
/**
 * A rating field: the user picks a number of stars, or the field shows one (`readonly`).
 *
 * ```html
 * <bk-input-rating name="stars" label="Your rating" max="5" step="0.5"></bk-input-rating>
 * ```
 *
 * Radio-group semantics (WAI-ARIA APG): one radio for each value, named "3 of 5"; the arrow keys
 * move and select (Left/Right follow the writing direction), Home and End go to the first and last
 * value, Backspace and Delete clear a rating that is not `required`. Hovering previews the value
 * under the pointer. A click on the current value clears it unless the field is `required`.
 *
 * `step="0.5"` allows half stars. `readonly` is a display: the stars show the value (also with
 * halves), and assistive tech reads it as an image named "3.5 of 5". The icon comes from the icon
 * registry. The component draws `<icon>-filled` when it is registered (the library registers
 * `star-filled`), else `icon` (default `star`). An empty star and a filled star have the same shape
 * and differ in colour, so a half star shows one shape in two colours.
 *
 * Form-associated: submits `name=value` (a number, nothing while empty), resets to the `value`
 * attribute and follows a disabled `<fieldset>`. Fires `input` and `change` on each change by the user.
 *
 * i18n keys: `ratingOf` (name of one value), `selectOption` (message of `required`).
 *
 * @csspart field - Wrapper of label, stars and hint.
 * @csspart label - The label.
 * @csspart stars - The row of stars (`role="radiogroup"`).
 * @csspart star - One star cell.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-rating-size - Size of a star (default from `size`: 1.25, 1.5 and 2.25 × --bk-icon-md/lg).
 * @cssprop --bk-input-rating-gap - Space between stars (default --bk-space-1).
 * @cssprop --bk-input-rating-empty - Colour of an empty star (default --bk-line-mid).
 * @cssprop --bk-input-rating-fill - Colour of the filled part (default --bk-warning-solid).
 * @cssprop --bk-input-rating-hover - Colour of the preview under the pointer (default --bk-input-rating-fill).
 * @cssprop --bk-input-rating-readonly-fill - Colour of the filled part with `readonly` (default --bk-input-rating-fill).
 * @fires {Event} input - The user changes the value.
 * @fires {Event} change - The user changes the value.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. It replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-rating
 * @keyboard Tab - Move focus into the stars (to the chosen value) and out of them.
 * @keyboard ←, →, ↑, ↓ - Lower or raise the rating by one step. ← and → follow the writing direction.
 * @keyboard Home, End - Set the lowest or the highest rating.
 * @keyboard Backspace, Delete - Clear the rating (not when the field is `required`).
 * @a11y The stars are a `radiogroup` with one `radio` for each value, named in words ("3 of 5"). A `readonly` rating is an image with the value as its name.
 */
export declare class BkInputRating extends FormControl {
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
        value: {
            type: NumberConstructor;
        };
        max: {
            type: NumberConstructor;
        };
        step: {
            type: NumberConstructor;
        };
        label: {};
        hint: {};
        icon: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        preview: {
            state: boolean;
        };
    };
    /** The current rating: 0 (none) up to `max`, snapped to `step`. */
    value: number;
    /** Number of stars (default 5). */
    max: number;
    /** Granularity: `1` (default) or `0.5` for half stars. */
    step: number;
    /** Visible label. Also the accessible name of the group. */
    label: string;
    /** Help text below the stars. */
    hint: string;
    /** Registry icon of the empty star (default `star`). */
    icon: string;
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Shows the value; the user cannot change it. */
    readonly: boolean;
    /** The value under the pointer, while it hovers (0 = none). */
    private preview;
    /** Initial value, restored on form reset. The default is the `value` attribute. */
    defaultValue: number | undefined;
    private readonly i18n;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get cap();
    private get unit();
    private sanitize;
    willUpdate(changed: PropertyValues): void;
    protected get control(): HTMLElement | null;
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
    /** The value as a number (same as `value`). */
    get valueAsNumber(): number;
    set valueAsNumber(v: number);
    focus(options?: FocusOptions): void;
    blur(): void;
    private text;
    private choose;
    private onZoneClick;
    private onKeydown;
    private onEnter;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-rating": BkInputRating;
    }
}
//# sourceMappingURL=bk-input-rating.d.ts.map