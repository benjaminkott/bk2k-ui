import { nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
/**
 * Shared parts of bk-input-slider and bk-input-slider-range: the styles of row, track, rail, fill, thumb and
 * the number fields of `editable`, the keyboard model of a thumb, the pointer drag and the
 * templates of a thumb and of a number field.
 *
 * Positions are custom properties: the row sets `--_bk-slider-from`/`--_bk-slider-to` (the filled part, 0–1), each
 * thumb `--_bk-slider-pos` (0–1). The rail runs over the whole track, so every size starts and ends at the
 * same edge. The thumb centres and the ends of the fill run between half a thumb from each end, so a thumb
 * never leaves the rail.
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
 * Maps a pointer's clientX (clientY on a vertical track) to a value of the track. Reads the layout once: call it at pointerdown,
 * every pointermove after that is arithmetic.
 */
export declare function trackScale(track: HTMLElement, lo: number, hi: number, rtl: boolean, vertical?: boolean): (x: number, y?: number) => number;
/**
 * Follows a pointer pressed on `track` until the user releases it: `move` gets each clientX (and clientY,
 * for 2D areas), `end` runs once. `cancelled` is true when Escape stopped the drag, or when the browser took the pointer
 * (`pointercancel`: a finger scrolls the page).
 */
export declare function followPointer(e: PointerEvent, track: HTMLElement, move: (x: number, y: number) => void, end: (cancelled: boolean) => void): void;
/**
 * Follows a pointer on the track of a slider. A mouse or a pen starts at once. A finger can also start to scroll the page:
 * it starts when it moves along the track, or when it taps. `start` gets the place of the press, `move` each later place.
 * `end` runs only after `start`.
 */
export declare function pressTrack(e: PointerEvent, track: HTMLElement, vertical: boolean, on: {
    start: (x: number, y: number) => void;
    move: (x: number, y: number) => void;
    end: (cancelled: boolean) => void;
}): void;
/** Shows the bubble of the thumb that the user moves: while a pointer drags it, and while it has the focus of the keyboard. */
export declare class SliderBubbles implements ReactiveController {
    private host;
    private stops;
    constructor(host: ReactiveControllerHost & HTMLElement);
    hostConnected(): void;
    hostDisconnected(): void;
    hostUpdated(): void;
    /** `:focus-visible` still matches during the event. */
    private leave;
    private sync;
}
/** One thumb: `role="slider"` with value, bounds, text and name; the knob sits inside. */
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
    vertical?: boolean;
    /** Shows the value in a bubble at the knob while the user moves it (when the value does not stand beside the track). */
    bubble?: boolean;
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
/**
 * The values whose text is the widest of a range: the ends, and one step inside each end (a step can add
 * decimals, "0.75" next to "1"). The printed value reserves the width of the longest one.
 */
export declare function widestValues(lo: number, hi: number, step: number, format: (v: number) => string): number[];
/** The printed value of `show-value`, with an invisible copy of the widest text that keeps its width. */
export declare function valueTemplate(text: string, widest: string, disabled: boolean): import("lit-html").TemplateResult<1>;
/** A mark of a slider: a tick on the rail and, with a `label`, text under the track. */
export interface SliderMark {
    value: number;
    label?: string;
}
/**
 * The marks as a list. `true` gives a mark on every `step` (a label for most of them, no more than
 * about ten, formatted with `format`); the function uses an array as it is, restricted to the range.
 */
export declare function resolveMarks(marks: boolean | SliderMark[] | undefined, lo: number, hi: number, step: number, format: (v: number) => string): SliderMark[];
/** The ticks of the marks, for the inside of the `.rail`. */
export declare function ticksTemplate(marks: SliderMark[], lo: number, hi: number): import("lit-html").TemplateResult<1>[];
/** The labels of the marks, for the `.track`. Decorative: the thumb announces the value. */
export declare function marksTemplate(marks: SliderMark[], lo: number, hi: number, chosen?: [number, number]): typeof nothing | import("lit-html").TemplateResult<1>;
/** Attribute converter of `marks`: an empty or `true` attribute is `true`, else JSON of `[{ "value": 50, "label": "Half" }]`. */
export declare const marksConverter: {
    fromAttribute(v: string | null): boolean | SliderMark[] | undefined;
};
//# sourceMappingURL=slider.d.ts.map