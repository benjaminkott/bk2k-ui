import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import "./bk-number-field.js";
/**
 * A slider: picks a number in a range by dragging or with the keyboard. Follows the WAI-ARIA
 * slider pattern: the thumb is `role="slider"` with `aria-valuenow`/`min`/`max`/`valuetext`.
 *
 * - **Keyboard**: arrows move by `step` (Left/Right follow the writing direction), PageUp/PageDown
 *   by 10% of the range, Home/End to `min`/`max`.
 * - **Pointer**: press anywhere on the track to jump there, then drag; Escape during a drag
 *   restores the value from before it.
 * - **Value**: a number, clamped to `min`/`max` and snapped to `step` like a native range input.
 *   Without a value it starts in the middle of the range.
 *
 * Form-associated: submits `name=value`, resets to the `value` attribute and follows a disabled
 * `<fieldset>`. Fires `input` while the value changes and `change` when it is committed (on
 * release, or on each key press).
 *
 * `show-value` prints the value next to the track, formatted with `Intl.NumberFormat` in the
 * component's locale (`formatOptions` for units, percent or currency). The same text is the
 * `aria-valuetext`.
 *
 * `editable` puts a `bk-number-field` next to the track for exact entry (after it, or before it
 * with `input-position="start"`). Track and field stay in sync: dragging and keys update the field,
 * a valid number typed in the field moves the thumb, and the field clamps and snaps the number on
 * commit (blur or Enter). The field takes `min`, `max`, `step`, `size` and `formatOptions` from the
 * slider, the label as its name and the hint as its description. The slider stays one form value and fires `input` and `change`
 * for both ways of editing; the field's own events stay inside.
 *
 * @slot start - Content before the track, e.g. a `<bk-icon>` for the low end.
 * @slot end - Content after the track, e.g. a `<bk-icon>` for the high end.
 * @csspart field - Wrapper of label, control row and hint.
 * @csspart label - The label.
 * @csspart control - The row with slots, track and value.
 * @csspart track - The track.
 * @csspart fill - The filled part of the track, from `min` to the value.
 * @csspart thumb - The thumb (`role="slider"`), takes focus.
 * @csspart value - The printed value (`show-value`).
 * @csspart input - The `bk-number-field` of `editable`.
 * @csspart hint - Hint text.
 * @cssprop --bk-slider-height - Height of the control row (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-slider-track - Track colour (default --bk-track).
 * @cssprop --bk-slider-track-height - Track thickness (default --bk-space-1).
 * @cssprop --bk-slider-track-radius - Track corners (default --bk-radius-full).
 * @cssprop --bk-slider-fill - Colour of the filled part (default --bk-accent-fill: the accent, a gradient with the --bk-gradient knob).
 * @cssprop --bk-slider-thumb-size - Visible thumb size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-slider-thumb-bg - Thumb colour (default --bk-thumb).
 * @cssprop --bk-slider-thumb-border - Thumb border colour (default --bk-slider-fill, else --bk-accent-solid).
 * @cssprop --bk-slider-thumb-border-width - Thumb border width (default 2 × --bk-border-width).
 * @cssprop --bk-slider-thumb-radius - Thumb corners (default --bk-radius-full).
 * @cssprop --bk-slider-thumb-shadow - Thumb shadow (default --bk-shadow-control).
 * @cssprop --bk-slider-thumb-hover - Halo around the thumb on hover (default --bk-hover).
 * @cssprop --bk-slider-thumb-pressed - Halo around the thumb while pressed or dragged (default --bk-pressed).
 * @cssprop --bk-slider-halo - Width of that halo (default --bk-space-1).
 * @cssprop --bk-slider-gap - Space between slots, track and value (default --bk-space-inline).
 * @cssprop --bk-slider-value-color - Colour of the printed value (default --bk-text).
 * @cssprop --bk-slider-value-size - Size of the printed value (default --bk-type-small).
 * @cssprop --bk-slider-value-min-width - Minimum width of the printed value, so the track does not jump (default 4ch).
 * @cssprop --bk-slider-input-width - Width of the number field of `editable` (default: two control heights plus 5ch).
 * @fires input - While the value changes (drag, keys, typing or stepping in the field of `editable`).
 * @fires change - When a change is committed: on release of a drag, on each key press, on a commit in the field.
 *
 * @tag bk-slider
 */
export declare class BkSlider extends FormControl {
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
        value: {
            type: NumberConstructor;
        };
        min: {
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
        size: {
            reflect: boolean;
        };
        showValue: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
        editable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        inputPosition: {
            attribute: string;
            reflect: boolean;
        };
        formatOptions: {
            attribute: boolean;
        };
        dragging: {
            state: boolean;
        };
    };
    /** The current value. Clamped to `min`/`max` and snapped to `step`. */
    value: number;
    /** Low end of the range (default 0). */
    min: number;
    /** High end of the range (default 100). */
    max: number;
    /** Granularity of the value (default 1); 0 for a continuous value. */
    step: number;
    label: string;
    /** Help text below the slider. */
    hint: string;
    /** Height of the row and thumb size: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Prints the formatted value after the track. */
    showValue: boolean;
    /** Puts a number field next to the track for exact entry; it replaces the printed value of `show-value`. */
    editable: boolean;
    /** Side of the track where the number field of `editable` sits: `start` or `end` (default). */
    inputPosition: "start" | "end";
    /** Intl.NumberFormat options for the printed value, the number field and `aria-valuetext` (unit, percent, currency). Replace the default, which prints the precision of `step`. */
    formatOptions: Intl.NumberFormatOptions | undefined;
    /** True while a pointer drags the thumb. */
    private dragging;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: number | undefined;
    private i18n;
    private slots;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get lo();
    private get hi();
    private sanitize;
    willUpdate(changed: PropertyValues): void;
    protected get control(): HTMLElement | null;
    protected computeValidity(): {
        flags: {};
        message: string;
    };
    protected formValue(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    /** The value as a number (same as `value`, like the native range input). */
    get valueAsNumber(): number;
    set valueAsNumber(v: number);
    /** Moves the value up by `n` steps, like the native stepUp(); fires no events. */
    stepUp(n?: number): void;
    /** Moves the value down by `n` steps, like the native stepDown(); fires no events. */
    stepDown(n?: number): void;
    focus(options?: FocusOptions): void;
    blur(): void;
    /** The value formatted for the locale: the printed value and `aria-valuetext`. */
    get valueText(): string;
    /** Sets a new value from user input; fires `input` when it changed. */
    private setFromUser;
    private onKeydown;
    private onPointerdown;
    /** A valid number typed or stepped in the field of `editable`. */
    private onFieldInput;
    /** A commit in the field of `editable` (blur, Enter, a step). */
    private onFieldChange;
    updated(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-slider": BkSlider;
    }
}
//# sourceMappingURL=bk-slider.d.ts.map