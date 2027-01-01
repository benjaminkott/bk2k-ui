import { readSoon } from "./layout.js";
import { css, html } from "lit";
import { announce } from "./announcer.js";
import { styleMap } from "./style-map.js";
import "#bk/i18n/parts/en/internal/dictation.js";
import "#bk/i18n/parts/de/internal/dictation.js";
function dictationRecording(state) {
  return state === "recording" || state === "finishing";
}
function dictateLabel(i18n, state, start, stop) {
  return dictationRecording(state) ? stop || i18n.t("dictateStop") : start || i18n.t("dictate");
}
function announceRecording(i18n) {
  announce(i18n.t("dictationRecording"));
}
const waveformStyles = css`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;
function waveformTemplate(levels, most) {
  const shown = most ? (levels ?? []).slice(-most) : levels ?? [];
  return html`<div class="waveform" part="waveform" aria-hidden="true">${shown.map((level) => html`<i style=${styleMap({ height: `${Math.round(Math.min(1, Math.max(0, level || 0)) * 80)}%` })}></i>`)}</div>`;
}
function showDictationEnd(el) {
  if (!(el instanceof HTMLTextAreaElement))
    return;
  readSoon(() => {
    const end = el.scrollHeight;
    return () => {
      el.scrollTop = end;
    };
  });
}
function keepDictationPlace(el, value, rendered, starts = false) {
  if (!el || el.value === value)
    return;
  const { selectionStart: start, selectionEnd: end, selectionDirection: direction, scrollTop: top } = el;
  if (start === null || end === null)
    return;
  const before = el.value;
  const stays = end < before.length && before.slice(0, end) === value.slice(0, end);
  const follows = starts || top + el.clientHeight >= el.scrollHeight - 2;
  rendered.then(() => {
    if (stays)
      el.setSelectionRange(start, end, direction ?? void 0);
    el.scrollTop = follows ? el.scrollHeight : top;
  });
}
export {
  announceRecording,
  dictateLabel,
  dictationRecording,
  keepDictationPlace,
  showDictationEnd,
  waveformStyles,
  waveformTemplate
};
//# sourceMappingURL=dictation.js.map
