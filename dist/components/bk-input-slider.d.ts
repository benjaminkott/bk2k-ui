import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type SliderMark } from "../internal/slider.js";
import "./bk-icon.js";
import "./bk-input-number.js";
import "../icons/set/restart-alt.js";
import "#bk/i18n/parts/en/components/bk-input-slider.js";
import "#bk/i18n/parts/de/components/bk-input-slider.js";
/**
 * A slider: sets a number in a range. The user drags the thumb or uses the keyboard. For two values
 * use `<bk-input-slider-range>`.
 *
 * The element follows the WAI-ARIA slider pattern: the thumb is `role="slider"` with
 * `aria-valuenow`/`min`/`max`/`valuetext`.
 *
 * - **Keyboard**: arrows move by `step` (Left/Right follow the writing direction), PageUp/PageDown
 *   by 10% of the range, Home/End to `min`/`max`.
 * - **Pointer**: a press anywhere on the track moves the thumb there. Then the user can drag.
 *   Escape during a drag restores the value from before the drag.
 * - **Value**: a number, clamped to `min`/`max` and snapped to `step` like a native range input.
 *   Without a value it starts in the middle of the range.
 *
 * The element is form-associated. It submits `name=value`. It resets to the `value` attribute. A
 * disabled `<fieldset>` disables it. It fires `input` while the value changes and `change` when the
 * user commits it (on release, or on each key press).
 *
 * `show-value` shows the value next to the track. It formats the value with `Intl.NumberFormat` in
 * the locale of the component. Use `formatOptions` for units, percent or currency, for example
 * `{ style: "unit", unit: "degree", unitDisplay: "narrow" }` ("90°") or `{ style: "unit", unit: "percent" }` ("100 %"). The same text is
 * the `aria-valuetext`. When the text is not the value itself (a zoom level for a camera distance),
 * `valueFormatter` returns the text: `(value) => string`. It replaces `formatOptions` for the
 * printed value, the marks and `aria-valuetext`.
 *
 * `editable` adds a `bk-input-number` next to the track for exact entry (after it, or before it
 * with `input-position="start"`). Track and field stay in sync. Dragging and keys update the field.
 * A valid number typed in the field moves the thumb. The field clamps and snaps the number on
 * commit (blur or Enter). The field uses `min`, `max`, `step`, `size` and `formatOptions` from the
 * slider (so a unit of `formatOptions` shows in the field too), the label as its name and the hint as its description. The slider stays one form value.
 * It fires `input` and `change` for both ways of editing. The events of the field stay inside.
 *
 * On touch, a finger that moves along the track drags the value, and a tap sets it. A finger that moves across the track
 * scrolls the page and changes nothing.
 *
 * `orientation="vertical"` turns the slider upright: `min` is at the bottom and `max` is at the
 * top. The `start` slot is under the track and the `end` slot is above it. The writing direction
 * does not change a vertical track.
 *
 * `origin` starts the fill at a value: for a value around a centre (a correction from -100 to 100), the fill runs
 * from `origin` to the value, to either side.
 *
 * `reference` is the value that the user starts from (the value of the camera, of a preset, 0). A mark shows it on the track. While the value differs, a
 * button goes back to it with one press, and so does a double click on the thumb. With a `label` the button is at the end of the row of the label, so the track has
 * the full length. Without a `label` it is at the end of the track. It keeps its place while it does not show, so the track does not change its length. Select the slider that differs with `:state(differs)`.
 *
 * `marks` adds ticks on the track and labels under it. `marks` alone (or `marks="true"`) marks every `step`
 * and labels the values (about ten labels at most); set the property to an array
 * `[{ value: 0, label: "Low" }, { value: 100, label: "High" }]` for your own marks (a mark without a
 * label is a tick only). In HTML, pass the array as JSON in the attribute. Labels are decorative:
 * the thumb announces the value.
 *
 * @slot start - Content before the track, for example a `<bk-icon>` for the low end.
 * @slot end - Content after the track, for example a `<bk-icon>` for the high end.
 * @csspart field - Wrapper of label, control row and hint.
 * @csspart label - The label.
 * @csspart control - The row with slots, track and value.
 * @csspart track - The track.
 * @csspart fill - The filled part of the track, from `min` to the value.
 * @csspart thumb - The thumb (`role="slider"`) that receives focus.
 * @csspart bubble - The value at the knob while the user moves it (without `show-value` and `editable`). Where the page shows the value itself (a size of pictures), `bk-input-slider::part(bubble) { display: none; }` removes it.
 * @csspart value - The printed value (`show-value`).
 * @csspart tick - A tick of `marks`, on the track.
 * @csspart marks - The row of mark labels under the track.
 * @csspart mark - One mark label.
 * @csspart reference - The mark of `reference` on the track.
 * @csspart reset - The button that goes back to `reference`.
 * @csspart input - The `bk-input-number` of `editable`.
 * @csspart hint - Hint text.
 * @cssprop --bk-input-slider-height - Height of the control row (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-input-slider-track - Colour of the rail (default --bk-accent-soft with 20 % of --bk-accent-solid: a tint of the accent).
 * @cssprop --bk-input-slider-track-height - Thickness of the rail (default from `size`: --bk-space-1, --bk-space-1-5, --bk-space-2).
 * @cssprop --bk-input-slider-track-radius - Track corners (default: half the thickness × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-fill - Colour of the filled part (default --bk-accent-fill: the accent, a gradient with the --bk-gradient knob).
 * @cssprop --bk-input-slider-thumb-size - Visible thumb size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-input-slider-thumb-bg - Thumb colour (default --bk-thumb).
 * @cssprop --bk-input-slider-thumb-border - Border colour of the knob (default --bk-line).
 * @cssprop --bk-input-slider-thumb-dot - Colour of the dot in the centre of the knob (default --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-dot-size - Size of that dot (default 45 % of the knob).
 * @cssprop --bk-input-slider-thumb-hover - Halo around the knob while the pointer is on the track (default --bk-accent-soft).
 * @cssprop --bk-input-slider-thumb-border-width - Thumb border width (default --bk-border-width).
 * @cssprop --bk-input-slider-thumb-radius - Thumb corners (default: half the thumb × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-thumb-shadow - Thumb shadow (default --bk-shadow-control).
 * @cssprop --bk-input-slider-thumb-pressed - Halo around the knob while the user presses it (default --bk-accent-soft with 25 % of --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-grab-scale - Scale of the knob while the user presses it (default 1.15).
 * @cssprop --bk-input-slider-halo - Width of that halo (default --bk-space-1-5).
 * @cssprop --bk-input-slider-mark - Colour of the dots of `marks` (default --bk-accent-solid with 25 % of --bk-text: visible on the rail and on the fill).
 * @cssprop --bk-input-slider-mark-size - Size of a dot (default half the thickness of the groove).
 * @cssprop --bk-input-slider-bubble-bg - Background of the value bubble (default --bk-accent-solid).
 * @cssprop --bk-input-slider-bubble-fg - Text colour of the value bubble (default --bk-on-accent).
 * @cssprop --bk-input-slider-bubble-gap - Space between the knob and the value bubble (default --bk-space-2).
 * @cssprop --bk-input-slider-mark-color - Colour of the mark labels (default --bk-text-muted).
 * @cssprop --bk-input-slider-mark-active-color - Colour of the mark labels in the chosen part (default --bk-accent-text).
 * @cssprop --bk-input-slider-mark-font-size - Size of the mark labels (default --bk-text-xs).
 * @cssprop --bk-input-slider-mark-gap - Space between the thumb and the mark labels (default --bk-space-1).
 * @cssprop --bk-input-slider-reference-color - Colour of the mark of `reference` (default --bk-text-muted).
 * @cssprop --bk-input-slider-reset-color - Colour of the button that goes back to `reference` (default --bk-text-muted).
 * @cssprop --bk-input-slider-length - Length of the control column with `orientation="vertical"` (default 4 × the control height).
 * @cssprop --bk-input-slider-gap - Space between slots, track and value (default --bk-space-inline).
 * @cssprop --bk-input-slider-value-color - Colour of the printed value (default --bk-text).
 * @cssprop --bk-input-slider-value-size - Size of the printed value (default --bk-type-small).
 * @cssprop --bk-input-slider-value-min-width - Minimum width of the printed value, so the track does not jump (default 4ch).
 * @cssprop --bk-input-slider-input-width - Width of the number field of `editable` (default: two control heights plus 5ch).
 * @fires {Event} input - While the value changes (drag, keys, typing or stepping in the field of `editable`).
 * @fires {Event} change - When the user commits a change: on release of a drag, on each key press, on a commit in the field.
 *
 * @keyboard ←, → - Decrease or increase by `step`. The arrows follow the writing direction (not on a vertical track).
 * @keyboard ↓, ↑ - Decrease or increase by `step`.
 * @keyboard PageDown, PageUp - Decrease or increase by 10% of the range.
 * @keyboard Home, End - Go to `min` or `max`.
 * @keyboard Escape - During a drag: return to the value before the drag.
 * @a11y WAI-ARIA APG slider: the thumb is `role="slider"` with `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext` (the formatted value). The hit area is at least `--bk-target-min`.
 * @a11y The button of `reference` has the name "Reset to …" with the value. After a press the focus is on the thumb.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-slider
 */
export declare class BkInputSlider extends FormControl {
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
            useDefault: boolean;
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
            useDefault: boolean;
        };
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        formatOptions: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        valueFormatter: {
            attribute: boolean;
        };
        marks: {
            converter: {
                fromAttribute(v: string | null): boolean | SliderMark[] | undefined;
            };
        };
        origin: {
            type: NumberConstructor;
        };
        reference: {
            type: NumberConstructor;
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
    /** Visible label of the slider. Also its accessible name. */
    label: string;
    /** Help text below the slider. */
    hint: string;
    /** Height of the row and thumb size: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Shows the formatted value after the track. */
    showValue: boolean;
    /** Adds a number field next to the track for exact entry. It replaces the printed value of `show-value`. */
    editable: boolean;
    /** Side of the track where the number field of `editable` is: `start` or `end` (default). */
    inputPosition: "start" | "end";
    /** `horizontal` (default) or `vertical`: a vertical track runs from `min` at the bottom to `max` at the top. */
    orientation: "horizontal" | "vertical";
    /** Intl.NumberFormat options for the printed value, the number field and `aria-valuetext` (unit, percent, currency). These options replace the default, which prints the precision of `step`. */
    formatOptions: Intl.NumberFormatOptions | undefined;
    /** Turns the value into its text: the printed value, the labels of `marks` and `aria-valuetext`. It replaces `formatOptions` there. The number field of `editable` still uses `formatOptions`. */
    valueFormatter: ((value: number) => string) | undefined;
    /** Marks on the track: `true` for one on every `step`, or an array of `{ value, label? }`. */
    marks: boolean | SliderMark[] | undefined;
    /** The value where the fill starts, for a value around a centre (`0` of -100 to 100): the fill runs from it to the value. Unset: from the start of the track. */
    origin: number | undefined;
    /** The value that the user starts from: a mark on the track, and a button that goes back to it while the value differs. */
    reference: number | undefined;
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
    /** The text of a value: `valueFormatter`, else `Intl.NumberFormat` with `formatOptions` or the precision of `step`. */
    private formatter;
    /** The longest text that the printed value can show: it sets the width of the value. */
    private widestText;
    /** Sets a new value from user input; fires `input` when it changed. */
    private setFromUser;
    private onKeydown;
    /** The value of `reference` in the range and on a step. */
    private get home();
    private get differs();
    /** Goes back to `reference`: the button, and a double click on the thumb. */
    private goHome;
    private onPointerdown;
    private onDblclick;
    /** A valid number typed or stepped in the field of `editable`. */
    private onFieldInput;
    /** A commit in the field of `editable` (blur, Enter, a step). */
    private onFieldChange;
    updated(changed: PropertyValues): void;
    /** The filled part of the track: from the start, or between `origin` and the value. */
    private fillStyle;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-slider": BkInputSlider;
    }
}
//# sourceMappingURL=bk-input-slider.d.ts.map