import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type AudioPeak } from "../internal/audio.js";
import type { AudioMark } from "./bk-audio-waveform.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
import "../icons/set/error.js";
import "../icons/set/pause.js";
import "../icons/set/pause-fill.js";
import "../icons/set/play-arrow-fill.js";
import "#bk/i18n/parts/en/components/bk-audio-player.js";
import "#bk/i18n/parts/de/components/bk-audio-player.js";
/**
 * Plays a sound: a button, the waveform with the position, and the time. It has one line, for a row in a list of
 * recordings. Only one player of the page plays at the same time.
 *
 * ```html
 * <bk-audio-player src="/takes/3.wav" label="Take 3" duration="1.4"></bk-audio-player>
 * ```
 *
 * - `peaks` and `marks` go to the waveform (see `bk-audio-waveform`). Without peaks, the player shows a line of dots, and the
 *   user can still move the position. The player does not read the file for its picture: `audioPeaks()`
 *   (`@bk2k/ui/audio-peaks.js`) gives the `peaks` and the `duration` of a file.
 * - The file loads with the first play, so a list with many players loads nothing. Set `duration` to show the length before
 *   that. Some recordings of a browser name no length in the file: the player then uses `duration`.
 * - `play()`, `pause()` and `currentTime` work as on the native `<audio>`.
 *
 * For a long sound with a transcript, a native `<audio controls>` is also good. For a video use `bk-video`.
 *
 * i18n keys: `audio` (name without `label`), `playMedia`, `play`, `pause`, `audioError`.
 *
 * @csspart button - The button to play and to pause.
 * @csspart waveform - The waveform.
 * @csspart time - The time.
 * @cssprop --bk-audio-player-gap - Space between the button, the waveform and the time (default --bk-space-inline).
 * @cssprop --bk-audio-player-button-radius - Corner radius of the button (default --bk-radius-full).
 * @cssprop --bk-audio-player-time-color - Colour of the time (default --bk-text-muted).
 * @cssprop --bk-audio-player-time-size - Text size of the time (default --bk-type-small).
 * @cssprop --bk-audio-player-error-color - Colour of the error (default --bk-danger-text).
 * @fires {Event} play - The sound starts. As on the native element, it does not bubble.
 * @fires {Event} pause - The sound stops. It does not bubble.
 * @fires {Event} ended - The sound is at its end. It does not bubble.
 * @fires {Event} error - The browser cannot play the file. It does not bubble.
 *
 * @keyboard Space, Enter - On the button: play or pause.
 * @keyboard ←, → - On the waveform: a twentieth of the sound back or forward.
 * @keyboard Home, End - On the waveform: the start or the end.
 * @a11y A `group` with the name `label`. The button says what it does and to which sound ("Play: Take 3"). The waveform is a `slider` whose value text is the time.
 * @tag bk-audio-player
 */
export declare class BkAudioPlayer extends BkElement {
    static shadowRootOptions: {
        clonable?: boolean;
        customElementRegistry?: CustomElementRegistry | null;
        mode: ShadowRootMode;
        serializable?: boolean;
        slotAssignment?: SlotAssignmentMode;
        delegatesFocus: boolean;
    };
    static properties: {
        src: {};
        label: {};
        peaks: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        marks: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        duration: {
            type: NumberConstructor;
        };
        loading: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        paused: {
            state: boolean;
        };
        failed: {
            state: boolean;
        };
        length: {
            state: boolean;
        };
        clock: {
            state: boolean;
        };
    };
    /** Address of the sound. */
    src: string;
    /** Name of the sound for assistive technology. */
    label: string;
    /** The loudness over the time, for the waveform. */
    peaks: ArrayLike<AudioPeak> | undefined;
    /** Marked parts of the sound, for the waveform. */
    marks: readonly AudioMark[];
    /** Length in seconds, for the time before the file loads. */
    duration: number;
    /** The app loads the peaks. */
    loading: boolean;
    /** Height: `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** True while the sound does not play. */
    readonly paused: boolean;
    private failed;
    /** The length that the file names. */
    private length;
    private clock;
    private i18n;
    private loader;
    private audio;
    private frame;
    private at;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The position in seconds. */
    get currentTime(): number;
    set currentTime(value: number);
    /** Plays the sound, and pauses the player that plays now. */
    play(): Promise<void>;
    /** Pauses the sound. */
    pause(): void;
    private setPaused;
    /** The native element, with the first use. */
    private load;
    private unload;
    /** As the native media events: not for the parents. */
    private tell;
    disconnectedCallback(): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** The length in use: that of the file, else `duration`. */
    private get total();
    private text;
    private get wave();
    /** Moves the waveform. Only a new text of the time renders. */
    private show;
    private tick;
    private toggle;
    private onSeek;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-audio-player": BkAudioPlayer;
    }
}
//# sourceMappingURL=bk-audio-player.d.ts.map