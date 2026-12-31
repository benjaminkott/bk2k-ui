// dist/internal/first-focus.js
function* e(e) {
	for (let n of e.children) yield* t(n);
}
function* t(r) {
	if (yield r, !n(r)) {
		if (r instanceof HTMLSlotElement) for (let e of r.assignedElements({ flatten: !0 })) yield* t(e);
		else r.shadowRoot ? yield* e(r.shadowRoot) : yield* e(r);
	}
}
function n(e) {
	return e instanceof HTMLInputElement ? e.type !== "hidden" : e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement || e.constructor.formAssociated === !0 && "validity" in e;
}
function r(e) {
	return e.hasAttribute("autofocus") || e.autofocus === !0;
}
function i(e) {
	return e instanceof HTMLElement && !e.matches(":disabled") && !e.closest("[inert]") && e.checkVisibility();
}
function a(t) {
	let a = null;
	for (let o of e(t)) {
		if (r(o) && i(o)) return o;
		!a && n(o) && i(o) && (a = o);
	}
	return a;
}
function o(t) {
	let n = [];
	for (let r of e(t)) {
		let e = r;
		e.isUpdatePending && n.push(e);
	}
	return n;
}
export { r as n, o as r, a as t };
