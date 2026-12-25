import type { LocalizeController } from "../i18n.js";
import "#bk/i18n/parts/en/internal/dictation.js";
import "#bk/i18n/parts/de/internal/dictation.js";
import "#bk/i18n/parts/load/internal/dictation.js";
/** The state of a dictation: `ready` offers it, `starting` waits for the microphone, `recording` runs, `finishing` waits for the last words. */
export type DictationState = "ready" | "starting" | "recording" | "finishing";
/** The detail of `dictate`. */
export interface DictateDetail {
    /** True: the user starts the dictation. False: the user stops it and keeps the text. */
    active: boolean;
}
/** The app records, or it waits for the last words of a recording. */
export declare function dictationRecording(state: DictationState | undefined): state is "finishing" | "recording";
/** The name of the dictation button: it starts a dictation, or it stops the recording. */
export declare function dictateLabel(i18n: LocalizeController, state: DictationState | undefined, start: string | undefined, stop: string | undefined): string;
/** Says that the recording runs. Call it when the state changes to `recording`. */
export declare function announceRecording(i18n: LocalizeController): void;
/**
 * The waveform of a recording (class="waveform"): one line for each level, the newest at the end. The component sets the
 * size of the box. It sets the colour with `--_bk-dictation-waveform-fg` and the space between two lines with
 * `--_bk-dictation-waveform-gap`.
 */
export declare const waveformStyles: import("lit").CSSResult;
/** The waveform of `levels` (0 to 1 for each line, the newest last). `most` limits it to the newest lines. */
export declare function waveformTemplate(levels: readonly number[] | undefined, most?: number): import("lit-html").TemplateResult<1>;
/**
 * Dictated text goes after the text that is there. A recording that starts shows the end of the text, also in a field that
 * the user scrolled up before. Call it when the state changes to `recording`. The caret stays.
 */
export declare function showDictationEnd(el: HTMLInputElement | HTMLTextAreaElement | null | undefined): void;
/**
 * Dictated text arrives while the user reads or edits the text. The caret and the selection stay on their text, and a caret
 * at the end moves with the end. The field shows the newest words, unless the user scrolled up.
 * Call it in `willUpdate`, before the control gets `value`. `rendered` resolves when the control has it. `starts`: the recording starts with this update (`showDictationEnd`).
 */
export declare function keepDictationPlace(el: HTMLInputElement | HTMLTextAreaElement | null | undefined, value: string, rendered: Promise<unknown>, starts?: boolean): void;
//# sourceMappingURL=dictation.d.ts.map