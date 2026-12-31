import { readSoon } from "./layout.js";
import { css, html } from "lit";
import type { LocalizeController } from "../i18n.js";
import { announce } from "./announcer.js";
import { styleMap } from "./style-map.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/internal/dictation.js";
import "#bk/i18n/parts/de/internal/dictation.js";
import "#bk/i18n/parts/load/internal/dictation.js";
// end of texts

// The dictation of a text field (`bk-composer`, `bk-input-text`): the states, the labels of the button, the waveform
// and the place of the caret. The field shows the state and fires `dictate`. The app uses the microphone.

/** The state of a dictation: `ready` offers it, `starting` waits for the microphone, `recording` runs, `finishing` waits for the last words. */
export type DictationState = "ready" | "starting" | "recording" | "finishing";

/** The detail of `dictate`. */
export interface DictateDetail {
  /** True: the user starts the dictation. False: the user stops it and keeps the text. */
  active: boolean;
}

/** The app records, or it waits for the last words of a recording. */
export function dictationRecording(state: DictationState | undefined) {
  return state === "recording" || state === "finishing";
}

/** The name of the dictation button: it starts a dictation, or it stops the recording. */
export function dictateLabel(i18n: LocalizeController, state: DictationState | undefined, start: string | undefined, stop: string | undefined) {
  return dictationRecording(state) ? stop || i18n.t("dictateStop") : start || i18n.t("dictate");
}

/** Says that the recording runs. Call it when the state changes to `recording`. */
export function announceRecording(i18n: LocalizeController) {
  announce(i18n.t("dictationRecording"));
}

/**
 * The waveform of a recording (class="waveform"): one line for each level, the newest at the end. The component sets the
 * size of the box. It sets the colour with `--_bk-dictation-waveform-fg` and the space between two lines with
 * `--_bk-dictation-waveform-gap`.
 */
export const waveformStyles = css`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;

/** The waveform of `levels` (0 to 1 for each line, the newest last). `most` limits it to the newest lines. */
export function waveformTemplate(levels: readonly number[] | undefined, most?: number) {
  const shown = most ? (levels ?? []).slice(-most) : levels ?? [];
  return html`<div class="waveform" part="waveform" aria-hidden="true">${shown.map((level) =>
    html`<i style=${styleMap({ height: `${Math.round(Math.min(1, Math.max(0, level || 0)) * 80)}%` })}></i>`)}</div>`;
}

/**
 * Dictated text goes after the text that is there. A recording that starts shows the end of the text, also in a field that
 * the user scrolled up before. Call it when the state changes to `recording`. The caret stays.
 */
export function showDictationEnd(el: HTMLInputElement | HTMLTextAreaElement | null | undefined) {
  if (!(el instanceof HTMLTextAreaElement)) return;
  readSoon(() => {
    const end = el.scrollHeight;
    return () => { el.scrollTop = end; };
  });
}

/**
 * Dictated text arrives while the user reads or edits the text. The caret and the selection stay on their text, and a caret
 * at the end moves with the end. The field shows the newest words, unless the user scrolled up.
 * Call it in `willUpdate`, before the control gets `value`. `rendered` resolves when the control has it. `starts`: the recording starts with this update (`showDictationEnd`).
 */
export function keepDictationPlace(el: HTMLInputElement | HTMLTextAreaElement | null | undefined, value: string, rendered: Promise<unknown>, starts = false) {
  if (!el || el.value === value) return;
  const { selectionStart: start, selectionEnd: end, selectionDirection: direction, scrollTop: top } = el;
  if (start === null || end === null) return;
  const before = el.value;
  const stays = end < before.length && before.slice(0, end) === value.slice(0, end);
  const follows = starts || top + el.clientHeight >= el.scrollHeight - 2;
  rendered.then(() => {
    if (stays) el.setSelectionRange(start, end, direction ?? undefined);
    el.scrollTop = follows ? el.scrollHeight : top;
  });
}
