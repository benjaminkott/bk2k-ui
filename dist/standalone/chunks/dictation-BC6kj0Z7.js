import "./directive-CwRgozUW.js";
import { a as e, u as t } from "./lit-DhzMfPbw.js";
import { t as n } from "./announcer-6tMlCOq1.js";
import { t as r } from "./style-map-B97Ikipr.js";
import { c as i, l as a } from "./i18n-Bmm0-lrE.js";
// dist/i18n/parts/load/internal/dictation.js
a("en", "internal/dictation", {
	dictate: "Dictate",
	dictateStop: "Stop dictation",
	dictationRecording: "Recording"
}), i("internal/dictation", { de: () => import("./dictation-rrjjjrD6.js") });
// dist/internal/dictation.js
function o(e) {
	return e === "recording" || e === "finishing";
}
function s(e, t, n, r) {
	return o(t) ? r || e.t("dictateStop") : n || e.t("dictate");
}
function c(e) {
	n(e.t("dictationRecording"));
}
var l = t`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;
function u(t, n) {
	let i = n ? (t ?? []).slice(-n) : t ?? [];
	return e`<div class="waveform" part="waveform" aria-hidden="true">${i.map((t) => e`<i style=${r({ height: `${Math.round(Math.min(1, Math.max(0, t || 0)) * 80)}%` })}></i>`)}</div>`;
}
function d(e, t, n) {
	if (!e || e.value === t) return;
	let { selectionStart: r, selectionEnd: i, selectionDirection: a, scrollTop: o } = e;
	if (r === null || i === null) return;
	let s = e.value, c = i < s.length && s.slice(0, i) === t.slice(0, i), l = o + e.clientHeight >= e.scrollHeight - 2;
	n.then(() => {
		c && e.setSelectionRange(r, i, a ?? void 0), e.scrollTop = l ? e.scrollHeight : o;
	});
}
export { l as a, d as i, s as n, u as o, o as r, c as t };
