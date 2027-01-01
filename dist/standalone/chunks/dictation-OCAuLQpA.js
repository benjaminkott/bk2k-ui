import "./rolldown-runtime-BMBA7GOT.js";
import "./look-DOEVNJBy.js";
import { lt as e, t } from "./common-CB91Ehn2.js";
import { c, ct as a, it as i } from "./base-BmP-RTiA.js";
import { r } from "./state-C5jUTwtS.js";
// dist/i18n/parts/en/internal/dictation.js
c("en", "internal/dictation", {
	dictate: "Dictate",
	dictateStop: "Stop dictation",
	dictationRecording: "Recording"
});
// dist/internal/dictation.js
function o(e) {
	return e === "recording" || e === "finishing";
}
function s(e, t, c, a) {
	return o(t) ? a || e.t("dictateStop") : c || e.t("dictate");
}
function n(e) {
	r(e.t("dictationRecording"));
}
var l = a`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;
function u(e, c) {
	let a = c ? (e ?? []).slice(-c) : e ?? [];
	return i`<div class="waveform" part="waveform" aria-hidden="true">${a.map((e) => i`<i style=${t({ height: `${Math.round(Math.min(1, Math.max(0, e || 0)) * 80)}%` })}></i>`)}</div>`;
}
function d(t) {
	t instanceof HTMLTextAreaElement && e(() => {
		let e = t.scrollHeight;
		return () => {
			t.scrollTop = e;
		};
	});
}
function f(e, t, c, a = !1) {
	if (!e || e.value === t) return;
	let { selectionStart: i, selectionEnd: r, selectionDirection: o, scrollTop: s } = e;
	if (i === null || r === null) return;
	let n = e.value, l = r < n.length && n.slice(0, r) === t.slice(0, r), u = a || s + e.clientHeight >= e.scrollHeight - 2;
	c.then(() => {
		l && e.setSelectionRange(i, r, o ?? void 0), e.scrollTop = u ? e.scrollHeight : s;
	});
}
export { d as a, f as i, s as n, l as o, o as r, u as s, n as t };
