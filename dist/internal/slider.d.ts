/**
 * Shared parts of bk-slider and bk-range-slider: the styles of row, track, rail, fill, thumb and
 * the number fields of `editable`, the keyboard model of a thumb, the pointer drag and the
 * templates of a thumb and of a number field.
 *
 * Positions are custom properties: the row sets `--_from`/`--_to` (the filled part, 0–1), each
 * thumb `--_pos` (0–1). The rail and the thumb positions run between the thumb centres at both
 * ends, so a thumb never leaves the track.
 */
export declare const sliderStyles: import("lit").CSSResult;
/** Bounds for the keyboard of one thumb: its own `min`/`max`, the full range `lo`/`hi` (size of a page). */
export interface ThumbRange {
    min: number;
    max: number;
    lo: number;
    hi: number;
    step: number;
    rtl: boolean;
}
/**
 * The value a key moves a thumb to (APG slider): arrows by `step` (Left/Right follow the writing
 * direction), PageUp/PageDown by 10% of the full range, Home/End to the thumb's own bounds.
 * Undefined for other keys.
 */
export declare function keyValue(key: string, value: number, r: ThumbRange): number | undefined;
/**
 * Maps a pointer's clientX to a value of the track. Reads the layout once: call it at pointerdown,
 * every pointermove after that is arithmetic.
 */
export declare function trackScale(track: HTMLElement, lo: number, hi: number, rtl: boolean): (x: number) => number;
/**
 * Follows a pointer pressed on `track` until it is released: `move` gets each clientX (and clientY,
 * for 2D areas), `end` runs once, with `cancelled` true when Escape stopped the drag.
 */
export declare function followPointer(e: PointerEvent, track: HTMLElement, move: (x: number, y: number) => void, end: (cancelled: boolean) => void): void;
/** One thumb: `role="slider"` with value, bounds, text and name; the knob is drawn inside. */
export declare function thumbTemplate(o: {
    id: string;
    part: string;
    pos: number;
    value: number;
    min: number;
    max: number;
    text: string;
    disabled: boolean;
    dragging: boolean;
    labelledby?: string;
    label?: string;
    describedby?: string;
    onKeydown: (e: KeyboardEvent) => void;
}): import("lit-html").TemplateResult<1>;
/**
 * The number field of `editable`, for one value. Its own `input` and `change` stay inside: the
 * slider reports `onInput` (a valid number while typing or stepping) and `onChange` (a commit) and
 * fires its own events. Enter submits the slider's form, as in a native field.
 */
export declare function inputTemplate(o: {
    part: string;
    value: number;
    min: number;
    max: number;
    step: number;
    size: string;
    disabled: boolean;
    label?: string;
    formatOptions?: Intl.NumberFormatOptions;
    form: HTMLFormElement | null;
    /** Text that describes the field (the slider's hint and error): `aria-describedby` cannot reach into the field's shadow root. */
    description?: string;
    onInput: (n: number) => void;
    onChange: () => void;
}): import("lit-html").TemplateResult<1>;
//# sourceMappingURL=slider.d.ts.map