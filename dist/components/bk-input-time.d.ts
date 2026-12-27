import { type PropertyValues } from "lit";
import { TextField } from "../internal/text-field.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-input-time.js";
import "#bk/i18n/parts/de/components/bk-input-time.js";
import "#bk/i18n/parts/load/components/bk-input-time.js";
/** Seconds since midnight of a valid "HH:MM[:SS]" string, else null. */
export declare function parseTime(s: string | null | undefined): number | null;
/** A native time input that the component uses for the `valueMissing` message of the browser. */
/**
 * A time-of-day field like `<input type="time">`, styled the same in every browser.
 *
 * The box contains one segment per part of the time in the locale's order: hours, minutes, seconds
 * (when `step` is not a whole minute) and AM/PM where the locale uses a 12-hour clock
 * (`Intl.DateTimeFormat` `hourCycle`; `hour-cycle` overrides it). Each segment is a
 * `role="spinbutton"` with its own name (i18n `timeHours`, `timeMinutes`, `timeSeconds`,
 * `timeDayPeriod`) inside a group named by the label.
 *
 * - **Keyboard** on a segment: ↑/↓ step the segment (minutes by `step` when it is a whole number of
 *   minutes). The segment wraps around and does not carry. PageUp/PageDown step by 10. Home/End go
 *   to the lowest and highest value. ←/→ go to the previous/next segment. Digits fill the segment
 *   and move to the next segment when no further digit fits ("9" in the hours, "45" in the
 *   minutes). `:` or `.` move to the next segment too. Backspace and Delete clear the segment. On
 *   AM/PM, ↑/↓ switch the period, and the first letter of AM or PM sets it. Tab moves through the
 *   segments as in the native field.
 * - **Value** is the 24-hour ISO time `HH:MM` (`HH:MM:SS` with seconds). It is "" until every
 *   segment has a value. `valueAsNumber` is milliseconds since midnight (NaN when empty).
 * - **Form-associated**: `name`, `required`, reset, a disabled `<fieldset>`, `<label for>`, state
 *   restore. Validity: `valueMissing`, `badInput` (some segments empty), `rangeUnderflow` /
 *   `rangeOverflow` (`min`/`max`; `min` after `max` allows a range over midnight, as natively),
 *   `stepMismatch` (from `min`, else midnight).
 *
 * Extras in the box (the shared text field extras of `bk-input-text`): `prefix` and `suffix` show
 * short fixed text next to the time (`UTC`, `Uhr`). Screen readers read the text as part of the
 * field description. `clearable` shows a clear button while a segment has a value. The button is
 * not in the tab order. Backspace and Delete clear a segment from the keyboard.
 *
 * The segments are editable on touch devices too (the numeric keyboard opens). For a date and a
 * time put a `<bk-input-date>` and a `<bk-input-time>` side by side in a `<bk-cluster>`. A form
 * receives both values under their own names.
 *
 * @slot start - Content in the box before the time, for example a `<bk-icon>`.
 * @slot end - Content in the box after the time, for example a `<bk-button variant="ghost">`. For short text such as a time zone use `suffix`.
 * @csspart field - Wrapper of label, box and hint.
 * @csspart label - The label.
 * @csspart box - The bordered box (`role="group"`).
 * @csspart prefix - The `prefix` text.
 * @csspart suffix - The `suffix` text.
 * @csspart clear-button - The clear button of `clearable`.
 * @csspart segment - Each segment (`role="spinbutton"`); also `segment-hour`, `segment-minute`, `segment-second`, `segment-dayPeriod`.
 * @csspart hint - Hint text.
 * @csspart error - Error text.
 * @cssprop --bk-input-time-font-size - Text size (default from `size`: --bk-type-small, --bk-type-body, --bk-type-lead).
 * @cssprop --bk-input-time-segment-padding - Inline padding of a segment (default --bk-space-0).
 * @cssprop --bk-input-time-segment-radius - Corners of a segment (default --bk-radius-xs).
 * @cssprop --bk-input-time-segment-focus-bg - Background of the focused segment (default --bk-accent-solid).
 * @cssprop --bk-input-time-segment-focus-fg - Text of the focused segment (default --bk-on-accent).
 * @cssprop --bk-input-time-placeholder - Colour of empty segments (default --bk-field-placeholder, else --bk-text-faint).
 * @cssprop --bk-input-time-literal-color - Colour of the separators (default --bk-text-muted).
 * @cssprop --bk-field-* - Shared field tokens, see `<bk-input-text>`.
 * @fires {Event} input - On every edit of a segment, and when the field is cleared.
 * @fires {Event} change - When the value changes (a complete time, or cleared), and when the field is cleared.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-input-time
 * @keyboard ←, → - Move to the previous or next segment.
 * @keyboard ↑, ↓ - Increase or decrease the segment by one step.
 * @keyboard PageUp, PageDown - Increase or decrease the minutes or the seconds by 10. Change the other segments by one step.
 * @keyboard Home, End - Set the segment to its lowest or highest value.
 * @keyboard 0–9 - Type the value of the segment. A complete value moves to the next segment.
 * @keyboard A, P - In the AM/PM segment: set AM or PM.
 * @keyboard Backspace, Delete - Clear the segment. Backspace in an empty segment moves to the segment before it.
 * @keyboard Enter - In a form, submit the form.
 * @a11y The box is a `group` with the name of the field. A disabled field sets `aria-disabled` on the group. Each segment is a `spinbutton` with its own name (hours, minutes, seconds, AM/PM), `aria-valuenow`, the bounds and `aria-valuetext`. The segments have the same order in every writing direction.
 */
export declare class BkInputTime extends TextField {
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
        step: {
            type: NumberConstructor;
        };
        hourCycle: {
            attribute: string;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        enterKeyHint: {
            attribute: string;
        };
        locale: {};
        autofocus: {
            type: BooleanConstructor;
        };
        segs: {
            state: boolean;
        };
    };
    /** Earliest time, `HH:MM[:SS]`. */
    min: string | undefined;
    /** Latest time, `HH:MM[:SS]`. */
    max: string | undefined;
    /** Granularity in seconds (default 60). A step below a minute, or not a whole number of minutes, shows seconds. 900 steps the minutes by 15. */
    step: number;
    /** Clock: `h12` (with AM/PM) or `h23`. Defaults to the locale's clock. */
    hourCycle: "h12" | "h23" | undefined;
    /** Label of the Enter key on a phone keyboard, like the native `enterkeyhint`: `enter`, `done`, `go`, `next`, `previous`, `search`, `send` (default `next`: Enter moves to the next segment). */
    enterKeyHint: string;
    /** The user cannot change the value, but can still focus and select it. */
    readonly: boolean;
    /** BCP 47 locale for the order, clock, digits and texts. Defaults to the nearest `lang`. */
    locale: string | undefined;
    /** Focuses the field when it connects. */
    autofocus: boolean;
    /** Segment values in the display clock of `segCycle`. */
    private segs;
    /** Initial value, restored on form reset. Defaults to the `value` attribute. */
    defaultValue: string;
    /** The clock (12-hour or 24-hour) that the segments show. */
    private segCycle;
    /** The value had seconds other than 0: show them even with a whole-minute step. */
    private valueSeconds;
    private buffer;
    private lastValue;
    constructor();
    private get showSeconds();
    private get validStep();
    private get loc();
    /** Seconds since midnight from the segments, or null while one is empty. */
    private get seconds();
    private fromSeconds;
    /** The time as 24-hour `HH:MM` or `HH:MM:SS` (with seconds), "" while a segment is empty. */
    get value(): string;
    set value(v: string);
    /** Milliseconds since midnight (like the native time input), NaN when empty. */
    get valueAsNumber(): number;
    set valueAsNumber(ms: number);
    connectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    /** Translates a catalog key in `locale` when set, else in the inherited language. */
    private tr;
    private formatTime;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** Focuses the first empty segment, else the first one. */
    focus(options?: FocusOptions): void;
    blur(): void;
    private get segments();
    /** Lowest value, highest value and arrow step of a segment. */
    private bounds;
    private set;
    /** Steps a segment up or down on its grid (minutes by 15 with step 900); wraps around, does not carry. */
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
    private renderSegment;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-input-time": BkInputTime;
    }
}
//# sourceMappingURL=bk-input-time.d.ts.map