// dist/internal/submit.js
var e = Symbol.for("bk.submitButton"), t = (t) => typeof t[e] == "function" && t[e]() !== null, n = (e) => e instanceof HTMLButtonElement && e.type === "submit" || e instanceof HTMLInputElement && (e.type === "submit" || e.type === "image");
function r(e) {
	for (let r of e.elements) if (n(r) || t(r)) return r;
	return null;
}
function i(r) {
	return n(r) ? r.matches(":disabled") : !t(r) || r[e]() === !0;
}
function a(e) {
	if (!e || !e.isConnected) return;
	let t = r(e);
	t ? i(t) || t.click() : e.requestSubmit();
}
var o = /* @__PURE__ */ new WeakMap();
function s(e, t) {
	o.set(e, e.defaultPrevented), t && setTimeout(() => o.has(e) && a(t));
}
function c(e) {
	return e.defaultPrevented && !o.get(e) ? !1 : (o.delete(e), e.preventDefault(), !0);
}
var l = /* @__PURE__ */ new Set([
	"text",
	"search",
	"url",
	"tel",
	"email",
	"password",
	"date",
	"month",
	"week",
	"time",
	"datetime-local",
	"number"
]);
function u(e) {
	if (e.key !== "Enter" || e.defaultPrevented || e.isComposing) return;
	let n = e.composedPath()[0];
	if (!(n instanceof HTMLInputElement) || !l.has(n.type)) return;
	let a = n.form;
	if (!a) return;
	let o = r(a);
	o && t(o) && (e.preventDefault(), i(o) || setTimeout(() => o.isConnected && o.click()));
}
var d = !1;
function f() {
	d || typeof document > "u" || (d = !0, document.addEventListener("keydown", u));
}
export { c as a, s as i, f as n, a as r, e as t };
