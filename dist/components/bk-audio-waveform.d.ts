import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type AudioPeak } from "../internal/audio.js";
import "#bk/i18n/parts/en/components/bk-audio-waveform.js";
import "#bk/i18n/parts/de/components/bk-audio-waveform.js";
export type { AudioPeak } from "../internal/audio.js";
/** A marked part of a sound, or one marked moment without `to`. */
export interface AudioMark {
    /** Start of the part in seconds. */
    from: number;
    /** End of the part in seconds. Without it, the mark is a line at `from`. */
    to?: number;
    /** The text at the mark. */
    label: string;
    /** Colour by meaning (default `accent`). */
    tone?: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
}
/**
 * The picture of a sound: its loudness over the time. It shows a finished recording, or the sound that the app
 * records now. It plays nothing. `bk-audio-player` plays a file and shows this element.
 *
 * ```html
 * <bk-audio-waveform label="Take 3" duration="1.4"></bk-audio-waveform>
 * <script type="module">
 *   const wave = document.querySelector("bk-audio-waveform");
 *   wave.peaks = [0.02, 0.4, 0.9, 0.3, 0.05];
 *   wave.marks = [{ from: 0.4, to: 1.1, label: "Word" }];
 * </script>
 * ```
 *
 * - **Finished**: `peaks` has the loudness, at any resolution. The element draws as many bars as it has room for, and a bar
 *   shows the loudest value of its part. The app calculates the peaks: the element does not read a sound file.
 * - **Wave**: `variant="wave"` draws a closed shape with one value for each px, as an editor of sound does. The weak outer shape is the loudest
 *   value and the strong inner shape is the average, so the beats and the quiet places show. Use it where the user finds a place in the sound: a
 *   cut, a pause. Give it 100 or more values for each second. In a `<bk-sequence-clip>` put it in the slot `media`.
 * - **Live**: with `live`, the app calls `push(level)` for each new value, up to 60 times in a second. The element does not
 *   render for it. Set `rate`, the values in a second. The newest bar is at the end and the older ones move away. With
 *   `duration` the picture fills from the start instead. `samples` gives the values back, for `peaks` after the recording.
 * - **Marks**: `marks` shows parts and moments with a label. Labels that have no room beside each other go to the next line.
 * - **Position**: `currentTime` sets the played part. The app can set it on each frame. With `seekable`
 *   the user moves it with the pointer or the keyboard, as a slider.
 * - Without peaks it shows a line of dots. `loading` lets the dots pulse.
 *
 * It is content without a surface.
 *
 * i18n keys: `audioWaveform`, `audioEmpty`, `audioMark`, `audioMarkAt`, `loading`, `videoTime`.
 *
 * @csspart plot - The area of the bars.
 * @csspart mark - The area or the line of a mark.
 * @csspart mark-label - The text of a mark.
 * @csspart position - The line at the position.
 * @cssprop --bk-audio-waveform-height - Height of the bars (default --bk-control-md; sm --bk-control-sm, lg --bk-space-16).
 * @cssprop --bk-audio-waveform-bar - Width of a bar (default three quarters of --bk-space-1; sm --bk-space-0).
 * @cssprop --bk-audio-waveform-gap - Space between two bars (default as wide as a bar).
 * @cssprop --bk-audio-waveform-fg - Colour of the bars (default --bk-text-muted; with `seekable` --bk-line-strong, so the played part stands out).
 * @cssprop --bk-audio-waveform-peak - Colour of the outer shape of a wave (default the colour of the bars, weak).
 * @cssprop --bk-audio-waveform-empty - Colour of the dots without a sound (default --bk-line-mid).
 * @cssprop --bk-audio-waveform-played - Colour of the played bars and of the position (default --bk-accent-solid).
 * @cssprop --bk-audio-waveform-mark-size - Text size of the labels of the marks (default --bk-text-xs).
 * @fires {Event} input - While the user moves the position.
 * @fires {Event} change - When the user commits the position: on release of the pointer, on each key press.
 *
 * @keyboard ←, → - With `seekable`: a twentieth of the sound back or forward. The arrows follow the writing direction.
 * @keyboard ↓, ↑ - With `seekable`: a twentieth of the sound back or forward.
 * @keyboard PageDown, PageUp - With `seekable`: a tenth of the sound back or forward.
 * @keyboard Home, End - With `seekable`: the start or the end.
 * @a11y An image with a name: `label`, the length and the marks. With `seekable` it is a `slider` whose value text is the time, and the marks are its description. A live picture says nothing while it runs.
 * @tag bk-audio-waveform
 */
export declare class BkAudioWaveform extends BkElement {
    static properties: {
        peaks: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        duration: {
            type: NumberConstructor;
        };
        currentTime: {
            type: NumberConstructor;
            attribute: string;
            noAccessor: boolean;
        };
        marks: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        live: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        rate: {
            type: NumberConstructor;
        };
        seekable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** The loudness over the time, at any resolution: amplitudes from 0 to 1, or pairs of the lowest and the highest sample. */
    peaks: ArrayLike<AudioPeak> | undefined;
    /** Length of the sound in seconds. Marks and the position need it. With `live`, the picture fills this length. */
    duration: number;
    /** The marked parts and moments. */
    marks: readonly AudioMark[];
    /** The app records now and adds values with `push()`. */
    live: boolean;
    /** Values in a second that the app adds with `push()` (default 30). It sets the speed of the live picture. */
    rate: number;
    /** The user can move the position. */
    seekable: boolean;
    /** The app loads the peaks. */
    loading: boolean;
    /** Name of the sound for assistive technology. */
    label: string;
    /** Height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `bars` (default): a simple picture of the sound. `wave`: a closed shape with all the detail that there is room for. A `live` picture has bars. */
    variant: "bars" | "wave";
    private i18n;
    private loader;
    private values;
    private time;
    private spoken;
    private frame;
    private redraw;
    private width;
    private height;
    /** What the shapes of the wave show now: a zoom only scales them while this stays the same. */
    private drawn?;
    private dragging;
    private ro;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The position in seconds. The app can set it on each frame: the element moves the position without a render. */
    get currentTime(): number;
    set currentTime(value: number);
    /** True while the user moves the position with the pointer. */
    get seeking(): boolean;
    /** The values that the element shows, as amplitudes from 0 to 1. After a live recording, the app can keep them as `peaks`. */
    get samples(): readonly number[];
    /** Adds values at the end, for `live`. The element draws at most once for each frame and does not render. */
    push(...peaks: AudioPeak[]): void;
    /** Removes all values, for a new recording. */
    clear(): void;
    disconnectedCallback(): void;
    connectedCallback(): void;
    private get plot();
    private observe;
    protected willUpdate(changed: PropertyValues): void;
    protected firstUpdated(): void;
    protected updated(changed: PropertyValues): void;
    /** One paint for each frame, for `push()` and `currentTime`. */
    private schedule;
    /** The position, through a custom property: nothing renders. */
    private move;
    private draw;
    /** Reads the size of a bar. Returns the function that writes the bars into the paths. */
    private readBars;
    /** A picture of a finished sound as a closed shape. Without a sound, the dots show. */
    private get waves();
    /**
     * Writes the two shapes of the wave: at least a column for each px, but never more columns than values. The number of columns
     * goes in powers of two. So a zoom, which changes the width on each frame, mostly scales the shapes that are there.
     */
    private drawWave;
    /** Reads the labels of the marks. Returns the function that gives each one a place inside the element, and a line where no other label is. */
    private readLabels;
    private share;
    /** The marks inside the sound, by their start. */
    private get shown();
    private say;
    private timeText;
    private seekTo;
    private onKeydown;
    private onPointerdown;
    render(): import("lit-html").TemplateResult<1>;
    private place;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-audio-waveform": BkAudioWaveform;
    }
}
//# sourceMappingURL=bk-audio-waveform.d.ts.map