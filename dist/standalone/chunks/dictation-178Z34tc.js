import "./directive-CwRgozUW.js";
import { a, u } from "./lit-CE6ENMV5.js";
import { t } from "./announcer-6tMlCOq1.js";
import { t as r } from "./style-map-BYZZXTL2.js";
import { c, l } from "./i18n-D3y5_9G0.js";
// dist/i18n/parts/load/internal/dictation.js
l("en", "internal/dictation", {
	dictate: "Dictate",
	dictateStop: "Stop dictation",
	dictationRecording: "Recording"
}), c("internal/dictation", { de: () => import("./dictation-CrVuUOMg.js") });
// dist/internal/dictation.js
function o(a) {
	return a === "recording" || a === "finishing";
}
function s(a, u, t, r) {
	return o(u) ? r || a.t("dictateStop") : t || a.t("dictate");
}
function i(a) {
	t(a.t("dictationRecording"));
}
var e = u`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;
function n(u, t) {
	let c = t ? (u ?? []).slice(-t) : u ?? [];
	return a`<div class="waveform" part="waveform" aria-hidden="true">${c.map((u) => a`<i style=${r({ height: `${Math.round(Math.min(1, Math.max(0, u || 0)) * 80)}%` })}></i>`)}</div>`;
}
function d(a, u, t) {
	if (!a || a.value === u) return;
	let { selectionStart: r, selectionEnd: c, selectionDirection: l, scrollTop: o } = a;
	if (r === null || c === null) return;
	let s = a.value, i = c < s.length && s.slice(0, c) === u.slice(0, c), e = o + a.clientHeight >= a.scrollHeight - 2;
	t.then(() => {
		i && a.setSelectionRange(r, c, l ?? void 0), a.scrollTop = e ? a.scrollHeight : o;
	});
}
export { e as a, d as i, s as n, n as o, o as r, i as t };
