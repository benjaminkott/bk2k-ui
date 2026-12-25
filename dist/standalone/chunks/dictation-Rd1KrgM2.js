import "./directive-CwRgozUW.js";
import { a as e, u } from "./lit-CE6ENMV5.js";
import { t } from "./announcer-ChnNRclB.js";
import { t as r } from "./style-map-BYZZXTL2.js";
import { c, l } from "./i18n-PfFKELlG.js";
// dist/i18n/parts/load/internal/dictation.js
l("en", "internal/dictation", {
	dictate: "Dictate",
	dictateStop: "Stop dictation",
	dictationRecording: "Recording"
}), c("internal/dictation", { de: () => import("./dictation-DD2FuVka.js") });
// dist/internal/dictation.js
function o(e) {
	return e === "recording" || e === "finishing";
}
function s(e, u, t, r) {
	return o(u) ? r || e.t("dictateStop") : t || e.t("dictate");
}
function i(e) {
	t(e.t("dictationRecording"));
}
var a = u`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;
function n(u, t) {
	let c = t ? (u ?? []).slice(-t) : u ?? [];
	return e`<div class="waveform" part="waveform" aria-hidden="true">${c.map((u) => e`<i style=${r({ height: `${Math.round(Math.min(1, Math.max(0, u || 0)) * 80)}%` })}></i>`)}</div>`;
}
function d(e) {
	e instanceof HTMLTextAreaElement && (e.scrollTop = e.scrollHeight);
}
function f(e, u, t, r = !1) {
	if (!e || e.value === u) return;
	let { selectionStart: c, selectionEnd: l, selectionDirection: o, scrollTop: s } = e;
	if (c === null || l === null) return;
	let i = e.value, a = l < i.length && i.slice(0, l) === u.slice(0, l), n = r || s + e.clientHeight >= e.scrollHeight - 2;
	t.then(() => {
		a && e.setSelectionRange(c, l, o ?? void 0), e.scrollTop = n ? e.scrollHeight : s;
	});
}
export { d as a, f as i, s as n, a as o, o as r, n as s, i as t };
