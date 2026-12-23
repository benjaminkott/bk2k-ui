import "./lit-DhzMfPbw.js";
// dist/internal/footnotes.js
var e = /* @__PURE__ */ new Set(), t = /* @__PURE__ */ new Set(), n;
function r(t) {
	e.add(t), s();
}
function i(t) {
	e.delete(t), s();
}
function a(e) {
	t.add(e), s();
}
function o(e) {
	t.delete(e), s();
}
function s() {
	n ||= Promise.resolve().then(() => {
		n = void 0, p();
	});
}
function c() {
	return n ?? Promise.resolve();
}
function l(e) {
	return e instanceof Element && e.assignedSlot ? e.assignedSlot : e instanceof ShadowRoot ? e.host : e.parentNode;
}
function u(e) {
	let t = [];
	for (let n = e; n; n = l(n)) t.push(n);
	return t.reverse();
}
function d(e, t) {
	let n = 0;
	for (; n < e.length && n < t.length && e[n] === t[n];) n++;
	if (n === e.length) return -1;
	if (n === t.length) return 1;
	let r = e[n], i = t[n];
	return r instanceof ShadowRoot ? -1 : i instanceof ShadowRoot ? 1 : r.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
}
function f(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n, u(n));
	return [...t.keys()].sort((e, n) => d(t.get(e), t.get(n)));
}
function p() {
	let n = f(t), r = /* @__PURE__ */ new Map();
	for (let e of n) e.id && !r.has(e.id) && r.set(e.id, e);
	let i = (e) => e.closest("bk-footnotes"), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), c = (e) => {
		let t = i(e), n = (a.get(t) ?? 0) + 1;
		a.set(t, n), o.set(e, n), s.set(e, []);
	}, l = [];
	for (let t of f(e)) {
		let e = t.note ? r.get(t.note) : void 0;
		e && !o.has(e) && c(e), e && s.get(e).push(t), l.push([t, e]);
	}
	for (let e of n) r.get(e.id) === e && !o.has(e) && c(e);
	for (let [e, t] of l) {
		let n = t && s.get(t);
		e.setFootnoteRef(t && n ? {
			number: o.get(t),
			index: n.indexOf(e),
			count: n.length,
			note: t
		} : void 0);
	}
	for (let e of t) e.setFootnoteState(o.get(e), s.get(e) ?? []);
}
var m;
function h(e) {
	m?.el === e && (m.internals.states.delete("target"), m = void 0);
}
function g(e, t, n) {
	(function(e, t) {
		m && m.el !== e && m.internals.states.delete("target"), m = {
			el: e,
			internals: t
		}, t.states.add("target");
	})(e, t), n?.focus({ preventScroll: !0 });
	let r = matchMedia("(prefers-reduced-motion: reduce)").matches;
	e.scrollIntoView({
		block: "nearest",
		behavior: r ? "instant" : "smooth"
	});
}
function _(e) {
	let t = "";
	for (let n = e + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(97 + (n - 1) % 26) + t;
	return t;
}
function v(e) {
	return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
export { c as a, o as c, _ as i, g as l, a as n, v as o, h as r, i as s, r as t, s as u };
