import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-input-duration.js";
import "#bk/i18n/parts/de/components/bk-input-duration.js";
import "#bk/i18n/parts/load/components/bk-input-duration.js";
/**
 * Whole minutes of an ISO 8601 duration (`PT1H30M`, `PT90M`, `P1DT2H`), else null. A day counts as
 * 24 hours. The function drops seconds. It does not accept years, months and weeks, because their length varies.
 */
export declare function parseIsoDuration(s: string | null | undefined): number | null;
/** The ISO 8601 duration of a number of whole minutes: `PT1H30M`, `PT2H`, `PT45M`, `PT0M`. */
export declare function formatIsoDuration(minutes: number): string;
/**
 * A field for a length of time in hours and minutes, for example the length of a visit or of a task.
 *
 * ```html
 * <bk-input-duration name="length" label="Length of the visit" value="PT1H30M" step="PT15M"></bk-input-duration>
 * ```
 *
 * The box contains two segments, hours and minutes, each with its unit in the locale
 * (`Intl.NumberFormat`, for example "1 hr 30 min"). Each segment is a `role="spinbutton"` with
 * its own name (i18n `timeHours`, `timeMinutes`) inside a group named by the label. A time of day
 * is a different value: use `<bk-input-time>` for it.
 *
 * - **Keyboard** on a segment: ↑/↓ step the segment. On the minutes the step is `step` (when it
 *   is less than an hour), and the minutes carry into the hours: 1 hr 45 min + 15 min is 2 hr 0 min.
 *   The duration stops at 0 and at `max`. PageUp/PageDown step the minutes by 10 steps. Home/End
 *   go to the lowest and highest value of the segment. ←/→ go to the previous or next segment.
 *   Digits fill the segment and move to the next segment when no further digit fits. Backspace and
 *   Delete clear the segment. Tab moves through the segments.
 * - **Value** is an ISO 8601 duration: `PT1H30M`, `PT2H`, `PT45M`, `PT0M`. It is "" while both
 *   segments are empty. An empty segment counts as 0 while the other one has a value. The field
 *   accepts `PT90M` and `P1DT2H` too and shows them as hours and minutes. It drops seconds.
 *   `valueAsNumber` is the duration in milliseconds (NaN when empty). `parseIsoDuration()` and
 *   `formatIsoDuration()` convert between the value and whole minutes.
 * - **Form-associated**: `name`, `required`, reset, a disabled `<fieldset>`, `<label for>`, state
 *   restore. Validity: `valueMissing`, `rangeUnderflow` / `rangeOverflow` (`min`/`max`, ISO
 *   durations), `stepMismatch` (`step`, an ISO duration, counted from `min`, else from 0).
 *
 * Extras in the box (the shared text field extras of `bk-input-text`): `prefix`, `suffix`, `clearable`,
 * and the `start` and `end` slots.
 *
 * i18n keys: `timeHours`, `timeMinutes`, `timeEmpty` (the names and the empty value of the segments),
 * `durationUnderflow`, `durationOverflow`, `durationStep` (the validation messages with `{duration}`).
 *
 * @slot start - Content in the box before the duration, for example a `<bk-icon>`.
 * @slot end - Content in the box after the duration.
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box (`role="group"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart segment - Each segment (`role="spinbutton"`); also `segment-hour` and `segment-minute`.
 * @csspart unit - Each unit after a segment ("hr", "min").
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-duration-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-duration-segment-padding - Inline padding of a segment (default --bk-space-0).
 * @cssprop --bk-input-duration-segment-radius - Corners of a segment (default --bk-radius-xs).
 * @cssprop --bk-input-duration-segment-focus-bg - Background of the focused segment (default --bk-accent-solid).
 * @cssprop --bk-input-duration-segment-focus-fg - Text of the focused segment (default --bk-on-accent).
 * @cssprop --bk-input-duration-placeholder - Colour of empty segments (default --bk-field-placeholder, else --bk-text-faint).
 * @cssprop --bk-input-duration-unit-color - Colour of the units (default --bk-text-muted).
 * @cssprop --bk-input-duration-unit-gap - Space between a segment and its unit (default --bk-space-1).
 * @cssprop --bk-input-duration-gap - Space between the unit of the hours and the minutes (default --bk-space-2).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of a segment, and when the field is cleared.
 * @fires {Event} change - When the value changes, and when the field is cleared.
 *
 * @tag bk-input-duration
 * @keyboard ←, → - Move to the previous or next segment.
 * @keyboard ↑, ↓ - Increase or decrease the segment by one step. The minutes carry into the hours.
 * @keyboard PageUp, PageDown - Increase or decrease the minutes by 10 steps, the hours by 10.
 * @keyboard Home, End - Set the segment to its lowest or highest value.
 * @keyboard 0–9 - Type the value of the segment. A complete value moves to the next segment.
 * @keyboard Backspace, Delete - Clear the segment. Backspace in an empty segment moves to the segment before it.
 * @keyboard Enter - In a form, submit the form.
 * @a11y The box is a `group` with the name of the field. A disabled field sets `aria-disabled` on the group. Each segment is a `spinbutton` with its own name (hours, minutes), `aria-valuenow`, the bounds and `aria-valuetext` with the unit ("1 hour"). The segments have the same order in every writing direction.
 */
export declare class BkInputDuration extends TextField {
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
        label: {};
        hint: {};
        error: {};
        icon: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        prefixText: {
            attribute: string;
        };
        suffixText: {
            attribute: string;
        };
        clearable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        clearLabel: {
            attribute: string;
        };
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        value: {
            noAccessor: boolean;
        };
        min: {};
        max: {};
        step: {};
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        enterKeyHint: {
            attribute: string;
        };
        locale: {};
        segs: {
            state: boolean;
        };
    };
    /** The shortest duration, an ISO 8601 duration (`PT15M`). */
    min: string | undefined;
    /** The longest duration, an ISO 8601 duration (`PT8H`). Without it the hours go to 99. */
    max: string | undefined;
    /** Granularity, an ISO 8601 duration (default `PT1M`). `PT15M` steps the minutes by 15. */
    step: string | undefined;
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint` (default `next`: Enter moves to the next segment). */
    enterKeyHint: string;
    /** The user cannot change the value, but can still focus and select it. */
    readonly: boolean;
    /** BCP 47 locale for the units, digits and texts. Defaults to the nearest `lang`. */
    locale: string | undefined;
    private segs;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    private buffer;
    private lastValue;
    constructor();
    /** Whole minutes from the segments, or null while both are empty. An empty segment counts as 0. */
    private get minutes();
    private fromMinutes;
    /** The duration as ISO 8601 (`PT1H30M`), "" while both segments are empty. */
    get value(): string;
    set value(v: string);
    /** The duration in milliseconds, NaN when empty. */
    get valueAsNumber(): number;
    set valueAsNumber(ms: number);
    connectedCallback(): void;
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    private get localeName();
    /** Translates a catalog key in `locale` when set, else in the inherited language. */
    private tr;
    /** A number with its unit in the locale: "1 hr" (short) or "1 hour" (long). */
    private unitText;
    /** A duration for messages: "1 hr, 30 min" (Intl.DurationFormat in the locale). */
    private formatMinutes;
    private get stepMinutes();
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the first empty segment, else the first one. */
    focus(options?: FocusOptions): void;
    blur(): void;
    private get segments();
    /** The highest number of hours: from `max`, else 99. */
    private get maxHours();
    /** Lowest and highest value of a segment. */
    private bounds;
    /** Sets a segment. The first value in an empty field fills the other segment with 0. */
    private set;
    /** Sets both segments from a number of minutes. */
    private setMinutes;
    private changed;
    /** Steps a segment. Minutes carry into the hours. The duration stops at 0 and at `max`. */
    private stepSegment;
    private move;
    private onSegmentFocus;
    private typeDigit;
    private typeText;
    private onSegmentKeydown;
    /** Touch keyboards send text through beforeinput (keydown reports "Unidentified"). Handle the text here and leave the DOM unchanged. */
    private onBeforeInput;
    protected get filled(): boolean;
    protected get changeable(): boolean;
    protected emptyValue(): void;
    private onLabelClick;
    static styles: import("lit").CSSResultGroup[];
    /** The unit of a segment as the locale writes it after a number ("hr", "Std."). */
    private unitLabel;
    private renderSegment;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-duration": BkInputDuration;
    }
}
//# sourceMappingURL=bk-input-duration.d.ts.map