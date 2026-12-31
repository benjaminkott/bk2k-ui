import "./directive-CwRgozUW.js";
import { n as e } from "./layout-C9YVmIWa.js";
import { a, u } from "./lit-CE6ENMV5.js";
import { t } from "./announcer-ChnNRclB.js";
import { t as i } from "./style-map-BYZZXTL2.js";
import { c } from "./i18n-B_REup1t.js";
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
function s(e, a, u, t) {
	return o(a) ? t || e.t("dictateStop") : u || e.t("dictate");
}
function r(e) {
	t(e.t("dictationRecording"));
}
var l = u`
  .waveform {
    min-width: 0; overflow: hidden; display: flex; align-items: center; justify-content: flex-end;
    gap: var(--_bk-dictation-waveform-gap, var(--bk-space-1)); color: var(--_bk-dictation-waveform-fg, var(--bk-text-muted));
  }
  .waveform i { flex: none; width: 2px; min-height: 2px; border-radius: var(--bk-radius-full); background: currentColor; }
  @media (forced-colors: active) { .waveform i { background: CanvasText; } }
`;
function n(e, u) {
	let t = u ? (e ?? []).slice(-u) : e ?? [];
	return a`<div class="waveform" part="waveform" aria-hidden="true">${t.map((e) => a`<i style=${i({ height: `${Math.round(Math.min(1, Math.max(0, e || 0)) * 80)}%` })}></i>`)}</div>`;
}
function d(a) {
	a instanceof HTMLTextAreaElement && e(() => {
		let e = a.scrollHeight;
		return () => {
			a.scrollTop = e;
		};
	});
}
function f(e, a, u, t = !1) {
	if (!e || e.value === a) return;
	let { selectionStart: i, selectionEnd: c, selectionDirection: o, scrollTop: s } = e;
	if (i === null || c === null) return;
	let r = e.value, l = c < r.length && r.slice(0, c) === a.slice(0, c), n = t || s + e.clientHeight >= e.scrollHeight - 2;
	u.then(() => {
		l && e.setSelectionRange(i, c, o ?? void 0), e.scrollTop = n ? e.scrollHeight : s;
	});
}
export { d as a, f as i, s as n, l as o, o as r, n as s, r as t };
