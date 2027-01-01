import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { type AudioPeak } from "../internal/audio.js";
import type { AudioMark } from "./bk-audio-waveform.js";
import "./bk-audio-level.js";
import "./bk-audio-waveform.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-kbd.js";
import "../icons/set/check-circle.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/mic.js";
import "../icons/set/mic-off.js";
import "../icons/set/stop.js";
import "#bk/i18n/parts/en/components/bk-audio-recorder.js";
import "#bk/i18n/parts/de/components/bk-audio-recorder.js";
/** What the recorder does now. The app sets it. */
export type AudioRecorderState = "idle" | "starting" | "refused" | "countdown" | "recording" | "recorded" | "checking" | "accepted" | "rejected";
/**
 * The controls of a recording: what to say, the waveform, the level, and one button to start and to stop. It shows
 * each step from the question for the microphone to the result of a check.
 *
 * ```html
 * <bk-audio-recorder take="7" takes="20" duration="2" low="0.2" high="0.9" shortcut="Space">Say “Open the door”.</bk-audio-recorder>
 * <script type="module">
 *   const recorder = document.querySelector("bk-audio-recorder");
 *   recorder.addEventListener("start", () => { recorder.state = "recording"; });
 *   recorder.addEventListener("stop", () => { recorder.state = "checking"; });
 *   // For each value of the app, up to 60 times in a second:
 *   recorder.push(0.42);
 * </script>
 * ```
 *
 * - The element does not use the microphone: the sound can also come from a server. The app records, sets `state` and calls
 *   `push()` with the loudness (0 to 1). The element fires `start`, `stop` and `cancel`.
 * - The states: `idle`, `starting` (the app waits for the microphone), `refused` (no permission), `countdown` (with the number in
 *   `countdown`), `recording`, `recorded`, `checking`, `accepted` and `rejected`. `reason` says why, under the result.
 * - `recorded` is a take that the user decides about: it shows the length of the take, and the button records again. The app
 *   puts the button that keeps the take in the `actions` slot and a `bk-audio-player` with the take below the recorder. An
 *   app that checks or saves each take at once goes from `recording` to `checking`.
 * - A recording with a known length has `duration` (seconds) and `rate` (values in a second): the picture fills from the
 *   start. Without it, the picture moves.
 * - A series: `take` and `takes` show "Take 7 of 20". The app sets the next `take` and the state `countdown` to go on without a click.
 * - `shortcut` names a key that starts and stops from anywhere on the page, for example `Space`. Esc cancels while the focus
 *   is in the recorder.
 *
 * It is content without a surface: put it in a `bk-card` or on the page. The recorded takes are a list of `bk-audio-player`.
 *
 * i18n keys: `recorder`, `recordStart`, `recordAgain`, `recordStop`, `cancel`, `recordReady`, `recordStarting`, `recordRefused`,
 * `recordRefusedHint`, `recordSoon`, `recordOn`, `recordRecorded`, `recordChecking`, `recordAccepted`, `recordRejected`, `recordTake`, `recordTakeOf`.
 *
 * @slot - What the user says or does.
 * @slot actions - More buttons beside the button of the recording, for example to skip a take or to save a recorded one. Without enough room there, they are on a line of their own below it. A `bk-button` with `block` also wraps a label that is longer than this line.
 * @csspart prompt - The text of the default slot.
 * @csspart status - The line of the state.
 * @csspart stage - The area of the waveform and of the countdown.
 * @csspart result - The reason of the result.
 * @csspart footer - The row of the buttons, with the button of the recording in the middle.
 * @cssprop --bk-audio-recorder-gap - Space between the parts (default --bk-space-flow).
 * @cssprop --bk-audio-recorder-prompt-size - Text size of the prompt (default --bk-text-2xl).
 * @cssprop --bk-audio-recorder-countdown-size - Text size of the countdown (default --bk-space-12).
 * @cssprop --bk-audio-recorder-button-size - Diameter of the button of the recording (default --bk-space-16).
 * @cssprop --bk-audio-recorder-live - Colour of the point and of the halo while it records (default --bk-danger-solid).
 * @fires {Event} start - The user starts a recording.
 * @fires {Event} stop - The user ends the recording and keeps it.
 * @fires {Event} cancel - The user stops the countdown or the recording and does not keep it. It does not bubble.
 *
 * @keyboard Space, Enter - On the button: start or stop.
 * @keyboard Escape - While the countdown or the recording runs: cancel.
 * @a11y A `group` named by `label`. A change of the state is announced, the time and the level are not. The button keeps its place and the focus when it changes from start to stop. The point of the recording has a text beside it. The halo of the button does not move with reduced motion.
 * @tag bk-audio-recorder
 */
export declare class BkAudioRecorder extends BkElement {
    static shadowRootOptions: {
        clonable?: boolean;
        customElementRegistry?: CustomElementRegistry | null;
        mode: ShadowRootMode;
        serializable?: boolean;
        slotAssignment?: SlotAssignmentMode;
        delegatesFocus: boolean;
    };
    static properties: {
        state: {
            reflect: boolean;
            useDefault: boolean;
        };
        reason: {};
        countdown: {
            type: NumberConstructor;
        };
        take: {
            type: NumberConstructor;
        };
        takes: {
            type: NumberConstructor;
        };
        duration: {
            type: NumberConstructor;
        };
        rate: {
            type: NumberConstructor;
        };
        low: {
            type: NumberConstructor;
        };
        high: {
            type: NumberConstructor;
        };
        peaks: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        marks: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        shortcut: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        elapsed: {
            state: boolean;
        };
        zone: {
            state: boolean;
        };
        below: {
            state: boolean;
        };
        shortCancel: {
            state: boolean;
        };
    };
    /** What the recorder does now. */
    state: AudioRecorderState;
    /** Why the app accepted or rejected the take, or how the user gives the permission. */
    reason: string;
    /** The number of the countdown. */
    countdown: number;
    /** Number of the take, from 1. */
    take: number | undefined;
    /** Number of takes in the series. */
    takes: number | undefined;
    /** Length of a take in seconds, when it is known. */
    duration: number;
    /** Values in a second that the app adds with `push()` (default 30). */
    rate: number;
    /** Under this loudness (0 to 1) the sound is too quiet. */
    low: number | undefined;
    /** From this loudness (0 to 1) on the sound is too loud. */
    high: number | undefined;
    /** The loudness of the finished take. Without it, the picture of the recording stays. */
    peaks: ArrayLike<AudioPeak> | undefined;
    /** Marked parts of the finished take. */
    marks: readonly AudioMark[];
    /** Name of the recorder for assistive technology. */
    label: string;
    /** A key that starts and stops from anywhere on the page, as `bk-kbd` writes it (`Space`, `Mod+R`). */
    shortcut: string | undefined;
    /** The user cannot record. */
    disabled: boolean;
    private elapsed;
    private zone;
    /** What has no room beside the button and goes below it: nothing, the actions, or also the key. */
    private below;
    /** The button to cancel has room for its icon only. */
    private shortCancel;
    private i18n;
    private slots;
    private clock;
    private since;
    private sizes;
    private watched;
    /** The width of the button to cancel with its text, and that text. */
    private cancelWidth;
    private cancelText;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Adds the loudness now (0 to 1) to the picture and to the level. It does not render. */
    push(...levels: number[]): void;
    /** The loudness of the last recording, for `peaks` of a `bk-audio-player`. */
    get samples(): readonly number[];
    /** The halo of the button grows with the loudness, through a custom property. */
    private halo;
    private get wave();
    private get meter();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Listens on the page only with a `shortcut`. */
    private listen;
    /** Observes the width of the recorder and of all that is beside the button. */
    private watch;
    private get actions();
    /** Finds what has room beside the button. Layout read: only after a change of a size or of the actions. */
    private fit;
    private run;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** The states in which the sound runs, or starts soon. */
    private get live();
    private get waits();
    private toggle;
    private cancel;
    private onKeydown;
    private onPageKey;
    private text;
    private reasonText;
    private takeText;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-audio-recorder": BkAudioRecorder;
    }
}
//# sourceMappingURL=bk-audio-recorder.d.ts.map