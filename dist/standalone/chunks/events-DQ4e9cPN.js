// dist/internal/events.js
function e(e, t) {
	return e.dispatchEvent(new Event(t, {
		bubbles: !0,
		composed: !0
	}));
}
function t(e, t, n, r = !1) {
	return e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !0,
		cancelable: r
	}));
}
function n(e, t, n = !1) {
	return e.dispatchEvent(new Event(t, { cancelable: n }));
}
function r(e, t) {
	return e.dispatchEvent(new ToggleEvent("toggle", {
		oldState: t ? "closed" : "open",
		newState: t ? "open" : "closed"
	}));
}
export { r as i, t as n, n as r, e as t };
