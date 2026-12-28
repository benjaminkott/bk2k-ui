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
// dist/internal/command.js
var s = !1, c = () => typeof window < "u" && "CommandEvent" in window, l = /* @__PURE__ */ new WeakMap();
function u() {
	s || typeof document > "u" || (s = !0, document.addEventListener("click", (e) => {
		if (e.defaultPrevented) return;
		let t = e.composedPath().find((e) => e instanceof HTMLElement && !!e.getAttribute("commandfor"));
		if (!t || t.disabled) return;
		let n = t.getRootNode().getElementById?.(t.getAttribute("commandfor") ?? ""), r = t.getAttribute("command");
		if (!n || !r || c() && (r.startsWith("--") || !n.localName.includes("-"))) return;
		let i = new Event("command", { cancelable: !0 });
		Object.defineProperties(i, {
			command: { value: r },
			source: { value: t }
		}), l.set(t, performance.now()), n.dispatchEvent(i);
	}));
}
function d(e) {
	let { command: t, source: n } = e, r = n instanceof HTMLElement ? n : null, i = r && e.isTrusted ? l.get(r) : void 0;
	return i !== void 0 && performance.now() - i < 100 ? {
		command: "",
		source: r
	} : {
		command: String(t ?? ""),
		source: r
	};
}
export { o as a, r as i, u as n, a as r, d as t };
