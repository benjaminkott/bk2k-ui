import "./look-DOEVNJBy.js";
import "./base-DaKMC_vQ.js";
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
		n = void 0, function() {
			let n = d(t), r = /* @__PURE__ */ new Map();
			for (let e of n) e.id && !r.has(e.id) && r.set(e.id, e);
			let i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = (e) => {
				let t = e.closest("bk-footnotes"), n = (i.get(t) ?? 0) + 1;
				i.set(t, n), a.set(e, n), o.set(e, []);
			}, c = [];
			for (let t of d(e)) {
				let e = t.note ? r.get(t.note) : void 0;
				e && !a.has(e) && s(e), e && o.get(e).push(t), c.push([t, e]);
			}
			for (let e of n) r.get(e.id) === e && !a.has(e) && s(e);
			for (let [e, t] of c) {
				let n = t && o.get(t);
				e.setFootnoteRef(t && n ? {
					number: a.get(t),
					index: n.indexOf(e),
					count: n.length,
					note: t
				} : void 0);
			}
			for (let e of t) e.setFootnoteState(a.get(e), o.get(e) ?? []);
		}();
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
function d(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e) t.set(n, u(n));
	return [...t.keys()].sort((e, n) => function(e, t) {
		let n = 0;
		for (; n < e.length && n < t.length && e[n] === t[n];) n++;
		if (n === e.length) return -1;
		if (n === t.length) return 1;
		let r = e[n], i = t[n];
		return r instanceof ShadowRoot ? -1 : i instanceof ShadowRoot ? 1 : r.compareDocumentPosition(i) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
	}(t.get(e), t.get(n)));
}
var f;
function p(e) {
	f?.el === e && (f.internals.states.delete("target"), f = void 0);
}
function m(e, t, n) {
	f && f.el !== e && f.internals.states.delete("target"), f = {
		el: e,
		internals: t
	}, t.states.add("target"), n?.focus({ preventScroll: !0 });
	let r = matchMedia("(prefers-reduced-motion: reduce)").matches;
	e.scrollIntoView({
		block: "nearest",
		behavior: r ? "instant" : "smooth"
	});
}
function h(e) {
	let t = "";
	for (let n = e + 1; n > 0; n = Math.floor((n - 1) / 26)) t = String.fromCharCode(97 + (n - 1) % 26) + t;
	return t;
}
function g(e) {
	return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
export { c as a, o as c, h as i, m as l, a as n, g as o, p as r, i as s, r as t, s as u };
