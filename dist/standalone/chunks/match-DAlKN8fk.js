import { a as e } from "./lit-DhzMfPbw.js";
// dist/internal/match.js
var t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(["de"]), r = new Intl.Collator("en", { sensitivity: "base" }), i = (e) => e.normalize("NFD").replace(/\p{M}/gu, "");
function a(e, a, o) {
	var s, c;
	if ((s = o || "", (c = t.get(s)) || (c = new Intl.Collator(o || void 0, {
		sensitivity: "base",
		usage: "search"
	}), t.set(s, c)), c).compare(e, a) === 0) return !0;
	let l = (o || "").split("-")[0].toLowerCase();
	return n.has(l) && r.compare(i(e), i(a)) === 0;
}
var o = (e) => e.match(/\P{M}\p{M}*/gu) ?? [], s = (e) => e.trim().split(/\s+/).filter(Boolean);
function c(e, t, n) {
	return a(e.trim(), t.trim(), n);
}
function l(e, t, n) {
	let r = s(t);
	if (!r.length) return [];
	let i = o(e), c = [0];
	for (let e of i) c.push(c[c.length - 1] + e.length);
	let l = [];
	for (let t of r) {
		let r = o(t).length, s = [
			r,
			r - 1,
			r + 1
		].filter((e) => e > 0), u = null;
		for (let r = 0; r < i.length && !u; r++) for (let o of s) if (!(r + o > i.length) && a(e.slice(c[r], c[r + o]), t, n)) {
			u = [c[r], c[r + o]];
			break;
		}
		if (!u) return null;
		l.push(u);
	}
	l.sort((e, t) => e[0] - t[0]);
	let u = [];
	for (let e of l) {
		let t = u.at(-1);
		t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : u.push([...e]);
	}
	return u;
}
function u(e, t, n) {
	return l(e, t, n) !== null;
}
function d(t, n, r) {
	let i = l(t, n, r);
	if (!i?.length) return t;
	let a = [], o = 0;
	for (let [n, r] of i) a.push(t.slice(o, n), e`<mark>${t.slice(n, r)}</mark>`), o = r;
	return a.push(t.slice(o)), a;
}
export { c as i, l as n, u as r, d as t };
