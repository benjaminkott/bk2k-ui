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
var o = /* @__PURE__ */ new Set([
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
function s(e) {
	if (e.key !== "Enter" || e.defaultPrevented || e.isComposing) return;
	let n = e.composedPath()[0];
	if (!(n instanceof HTMLInputElement) || !o.has(n.type)) return;
	let a = n.form;
	if (!a) return;
	let s = r(a);
	s && t(s) && (e.preventDefault(), i(s) || setTimeout(() => s.isConnected && s.click()));
}
var c = !1;
function l() {
	c || typeof document > "u" || (c = !0, document.addEventListener("keydown", s));
}
export { l as n, a as r, e as t };
