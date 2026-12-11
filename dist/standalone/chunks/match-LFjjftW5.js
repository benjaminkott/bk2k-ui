import { a as e } from "./lit-D8x-qXgH.js";
// dist/internal/match.js
var t = /* @__PURE__ */ new Map();
function n(e) {
	let n = e || "", r = t.get(n);
	return r || (r = new Intl.Collator(e || void 0, {
		sensitivity: "base",
		usage: "search"
	}), t.set(n, r)), r;
}
var r = /* @__PURE__ */ new Set(["de"]), i = new Intl.Collator("en", { sensitivity: "base" }), a = (e) => e.normalize("NFD").replace(/\p{M}/gu, "");
function o(e, t, o) {
	if (n(o).compare(e, t) === 0) return !0;
	let s = (o || "").split("-")[0].toLowerCase();
	return r.has(s) && i.compare(a(e), a(t)) === 0;
}
var s = (e) => e.match(/\P{M}\p{M}*/gu) ?? [], c = (e) => e.trim().split(/\s+/).filter(Boolean);
function l(e, t, n) {
	return o(e.trim(), t.trim(), n);
}
function u(e, t, n) {
	let r = c(t);
	if (!r.length) return [];
	let i = s(e), a = [0];
	for (let e of i) a.push(a[a.length - 1] + e.length);
	let l = [];
	for (let t of r) {
		let r = s(t).length, c = [
			r,
			r - 1,
			r + 1
		].filter((e) => e > 0), u = null;
		for (let r = 0; r < i.length && !u; r++) for (let s of c) if (!(r + s > i.length) && o(e.slice(a[r], a[r + s]), t, n)) {
			u = [a[r], a[r + s]];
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
function d(e, t, n) {
	return u(e, t, n) !== null;
}
function f(t, n, r) {
	let i = u(t, n, r);
	if (!i?.length) return t;
	let a = [], o = 0;
	for (let [n, r] of i) a.push(t.slice(o, n), e`<mark>${t.slice(n, r)}</mark>`), o = r;
	return a.push(t.slice(o)), a;
}
export { l as i, u as n, d as r, f as t };
