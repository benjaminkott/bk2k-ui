// dist/internal/events.js
function e(e) {
	return e !== "change";
}
function t(t, n) {
	return t.dispatchEvent(new Event(n, {
		bubbles: !0,
		composed: e(n)
	}));
}
function n(t, n, r, i = !1) {
	return t.dispatchEvent(new CustomEvent(n, {
		detail: r,
		bubbles: !0,
		composed: e(n),
		cancelable: i
	}));
}
function r(e, t, n = !1) {
	return e.dispatchEvent(new Event(t, { cancelable: n }));
}
function i(e, t) {
	return e.dispatchEvent(new ToggleEvent("toggle", {
		oldState: t ? "closed" : "open",
		newState: t ? "open" : "closed"
	}));
}
export { i, n, r, t };
