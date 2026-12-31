import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { type SliderMark } from "../internal/slider.js";
import "./bk-input-number.js";
import "#bk/i18n/parts/en/components/bk-input-slider-range.js";
import "#bk/i18n/parts/de/components/bk-input-slider-range.js";
/**
 * A range slider: sets a range (a lowest and a highest value) with two thumbs on one track.
 *
 * The element follows the WAI-ARIA multi-thumb slider pattern: each thumb is `role="slider"` with its own
 * value and name ("Minimum"/"Maximum" after the label, i18n `rangeStart`/`rangeEnd`), and its
 * `aria-valuemin`/`aria-valuemax` use the value of the other thumb as the limit.
 *
 * - **Thumbs never cross**: the start stays at least `min-gap` below the end.
 * - **Keyboard** on each thumb: arrows move by `step` (Left/Right follow the writing direction),
 *   PageUp/PageDown by 10% of the range, Home/End to the limits of the thumb.
 * - **Pointer**: a press anywhere on the track moves the nearest thumb there. Then the user can
 *   drag. When both thumbs are equally near, the first move selects the thumb in the direction of
 *   the move. Escape during a drag restores the range from before the drag.
 * - **Values**: numbers, clamped to `min`/`max` and snapped to `step`. Without values the range
 *   covers the full track.
 *
 * The element is form-associated. It submits two entries under `name` (`name=start&name=end`). It
 * resets to the `start-value`/`end-value` attributes. A disabled `<fieldset>` disables it. It fires
 * `input` while a value changes and `change` when the user commits it (on release, on each key
 * press, on a commit in a number field).
 *
 * `show-value` shows the range after the track ("20–80"). It formats the range with
 * `Intl.NumberFormat.formatRange` in the locale of the component. Use `formatOptions` for units,
 * percent or currency. `editable` adds a `bk-input-number` for the start before the track and one
 * for the end after it. They sync like the field of `bk-input-slider editable`. The hint describes
 * both fields.
 *
 * `marks` works as on `bk-input-slider`: ticks on the track and labels under it (`true` for every `step`, or an
 * array of `{ value, label? }`).
 *
 * The `--bk-input-slider-*` tokens of `bk-input-slider` style this element too.
 *
 * @slot start - Content before the track, for example a `<bk-icon>` for the low end.
 * @slot end - Content after the track, for example a `<bk-icon>` for the high end.
 * @csspart field - Wrapper of label, control row and hint.
 * @csspart label - The label.
 * @csspart control - The row with fields, slots, track and value.
 * @csspart track - The track.
 * @csspart fill - The filled part of the track, between the thumbs.
 * @csspart thumb - Both thumbs (`role="slider"`); also `thumb-start` and `thumb-end`.
 * @csspart bubble - The value at a knob while the user moves it (without `show-value` and `editable`).
 * @csspart value - The printed range (`show-value`).
 * @csspart tick - A tick of `marks`, on the track.
 * @csspart marks - The row of mark labels under the track.
 * @csspart mark - One mark label.
 * @csspart input - Both number fields of `editable`; also `input-start` and `input-end`.
 * @csspart hint - Hint text.
 * @cssprop --bk-input-slider-height - Height of the control row (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-input-slider-track - Colour of the rail (default --bk-accent-soft with 20 % of --bk-accent-solid: a tint of the accent).
 * @cssprop --bk-input-slider-track-height - Thickness of the rail (default from `size`: --bk-space-1, --bk-space-1-5, --bk-space-2).
 * @cssprop --bk-input-slider-track-radius - Track corners (default: half the thickness × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-fill - Colour of the filled part (default --bk-accent-fill: the accent, a gradient with the --bk-gradient knob).
 * @cssprop --bk-input-slider-thumb-size - Visible thumb size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-input-slider-thumb-bg - Thumb colour (default --bk-thumb).
 * @cssprop --bk-input-slider-thumb-border - Border colour of a knob (default --bk-line).
 * @cssprop --bk-input-slider-thumb-dot - Colour of the dot in the centre of a knob (default --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-dot-size - Size of that dot (default 45 % of a knob).
 * @cssprop --bk-input-slider-thumb-hover - Halo around a knob while the pointer is on the track (default --bk-accent-soft).
 * @cssprop --bk-input-slider-thumb-border-width - Thumb border width (default --bk-border-width).
 * @cssprop --bk-input-slider-thumb-radius - Thumb corners (default: half the thumb × --bk-radius-scale, at most round).
 * @cssprop --bk-input-slider-thumb-shadow - Thumb shadow (default --bk-shadow-control).
 * @cssprop --bk-input-slider-thumb-pressed - Halo around a knob while the user presses it (default --bk-accent-soft with 25 % of --bk-accent-solid).
 * @cssprop --bk-input-slider-thumb-grab-scale - Scale of a knob while the user presses it (default 1.15).
 * @cssprop --bk-input-slider-bubble-bg - Background of the value bubble and its point (default --bk-accent-solid).
 * @cssprop --bk-input-slider-bubble-fg - Text colour of the value bubble (default --bk-on-accent).
 * @cssprop --bk-input-slider-bubble-gap - Space between a knob and the value bubble (default --bk-space-2).
 * @cssprop --bk-input-slider-mark - Colour of the dots of `marks` (default --bk-accent-solid with 25 % of --bk-text: visible on the rail and on the fill).
 * @cssprop --bk-input-slider-mark-size - Size of a dot (default half the thickness of the groove).
 * @cssprop --bk-input-slider-mark-color - Colour of the mark labels (default --bk-text-muted).
 * @cssprop --bk-input-slider-mark-active-color - Colour of the mark labels in the chosen part (default --bk-accent-text).
 * @cssprop --bk-input-slider-mark-font-size - Size of the mark labels (default --bk-text-xs).
 * @cssprop --bk-input-slider-mark-gap - Space between the thumb and the mark labels (default --bk-space-1).
 * @cssprop --bk-input-slider-halo - Width of that halo (default --bk-space-1-5).
 * @cssprop --bk-input-slider-gap - Space between fields, slots, track and value (default --bk-space-inline).
 * @cssprop --bk-input-slider-value-color - Colour of the printed range (default --bk-text).
 * @cssprop --bk-input-slider-value-size - Size of the printed range (default --bk-type-small).
 * @cssprop --bk-input-slider-value-min-width - Minimum width of the printed range, so the track does not jump (default 4ch).
 * @cssprop --bk-input-slider-input-width - Width of each number field of `editable` (default: two control heights plus 5ch).
 * @fires {Event} input - While a value changes (drag, keys, typing or stepping in a field).
 * @fires {Event} change - When the user commits a change: on release of a drag, on each key press, on a commit in a field.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-slider-range
 * @keyboard Tab - Move from the start thumb to the end thumb.
 * @keyboard ←, → - Decrease or increase the focused thumb by `step`. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - Decrease or increase the focused thumb by `step`.
 * @keyboard PageDown, PageUp - Decrease or increase by 10% of the range.
 * @keyboard Home, End - Go to the lowest or highest value that the other thumb allows.
 * @keyboard Escape - During a drag: return to the values before the drag.
 * @a11y WAI-ARIA APG multi-thumb slider: each thumb is `role="slider"` with its own name, `aria-valuenow`, `aria-valuetext` and the bounds that the other thumb sets. The hit area is at least `--bk-target-min`.
 */
export declare class BkInputSliderRange extends FormControl {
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
        startValue: {
            type: NumberConstructor;
            attribute: string;
        };
        endValue: {
            type: NumberConstructor;
            attribute: string;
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
        minGap: {
            type: NumberConstructor;
            attribute: string;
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
        formatOptions: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        marks: {
            converter: {
                fromAttribute(v: string | null): boolean | SliderMark[] | undefined;
            };
        };
        startLabel: {
            attribute: string;
        };
        endLabel: {
            attribute: string;
        };
        dragging: {
            state: boolean;
        };
    };
    /** Marks on the track: `true` for one on every `step`, or an array of `{ value, label? }`. */
    marks: boolean | SliderMark[] | undefined;
    /** Low end of the chosen range (default `min`). Is always at least `min-gap` below `endValue`. */
    startValue: number;
    /** High end of the chosen range (default `max`). Is always at least `min-gap` above `startValue`. */
    endValue: number;
    /** Low end of the track (default 0). */
    min: number;
    /** High end of the track (default 100). */
    max: number;
    /** Granularity of the values (default 1); 0 for continuous values. */
    step: number;
    /** Smallest distance between start and end (default 0: the thumbs can meet). */
    minGap: number;
    /** Visible label of the slider. Also its accessible name. */
    label: string;
    /** Help text below the slider. */
    hint: string;
    /** Height of the row and thumb size: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Shows the formatted range after the track. */
    showValue: boolean;
    /** Adds a number field for the start before the track and one for the end after it. Replaces the printed range of `show-value`. */
    editable: boolean;
    /** Intl.NumberFormat options for the printed range, the number fields and `aria-valuetext` (unit, percent, currency). These options replace the default, which prints the precision of `step`. */
    formatOptions: Intl.NumberFormatOptions | undefined;
    /** Name of the start thumb and field after the label (default i18n `rangeStart`, "Minimum"). */
    startLabel: string | undefined;
    /** Name of the end thumb and field after the label (default i18n `rangeEnd`, "Maximum"). */
    endLabel: string | undefined;
    /** The thumb a pointer drags; "" when none. */
    private dragging;
    /** Initial start, restored on form reset. Defaults to the `start-value` attribute. */
    defaultStartValue: number | undefined;
    /** Initial end, restored on form reset. Defaults to the `end-value` attribute. */
    defaultEndValue: number | undefined;
    private i18n;
    private slots;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private get lo();
    private get hi();
    /** The smallest distance, at most the whole track. */
    private get gap();
    /** Snaps `v` to the step grid of the track inside [a, b]. */
    private fit;
    /** The limits of one thumb: the track end on one side, the other thumb ± `min-gap` on the other. */
    private limits;
    willUpdate(changed: PropertyValues): void;
    protected get control(): HTMLElement | null;
    protected computeValidity(): {
        flags: {};
        message: string;
    };
    protected formValue(): FormData | null;
    protected formState(): string;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    focus(options?: FocusOptions): void;
    blur(): void;
    private get format();
    /** The range formatted for the locale ("20–80"): the printed value of `show-value`. */
    /** The longest text that the printed range can show: it sets the width of the value. */
    private widestText;
    get valueText(): string;
    private thumb;
    /** Moves one thumb from user input, within its limits; fires `input` when it moved. */
    private setFromUser;
    private onKeydown;
    /** The thumb nearest to `v`; undefined when both are equally near and `v` is between them. */
    private nearest;
    private onPointerdown;
    updated(changed: PropertyValues): void;
    private field;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-slider-range": BkInputSliderRange;
    }
}
//# sourceMappingURL=bk-input-slider-range.d.ts.map