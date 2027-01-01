import "./look-DOEVNJBy.js";
import { it as e } from "./base-s3v2ML2a.js";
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
var o = /* @__PURE__ */ new Set([
	"en",
	"de",
	"fr",
	"es",
	"it",
	"nl",
	"pt",
	"sv",
	"da",
	"nb",
	"fi",
	"pl",
	"cs"
]), s = (e) => /^[a-z0-9 ]*$/i.test(e), c = (e) => e.match(/\P{M}\p{M}*/gu) ?? [], l = (e) => e.trim().split(/\s+/).filter(Boolean);
function u(e, t, n) {
	return a(e.trim(), t.trim(), n);
}
function d(e, t, n) {
	let r = l(t);
	if (!r.length) return [];
	if (s(e) && s(t) && o.has((n || "").split("-")[0].toLowerCase())) {
		let t = e.toLowerCase(), n = [];
		for (let e of r) {
			let r = t.indexOf(e.toLowerCase());
			if (r < 0) return null;
			n.push([r, r + e.length]);
		}
		return f(n);
	}
	let i = c(e), u = [0];
	for (let e of i) u.push(u[u.length - 1] + e.length);
	let d = [];
	for (let t of r) {
		let r = c(t).length, o = [
			r,
			r - 1,
			r + 1
		].filter((e) => e > 0), s = null;
		for (let r = 0; r < i.length && !s; r++) for (let c of o) if (!(r + c > i.length) && a(e.slice(u[r], u[r + c]), t, n)) {
			s = [u[r], u[r + c]];
			break;
		}
		if (!s) return null;
		d.push(s);
	}
	return f(d);
}
function f(e) {
	e.sort((e, t) => e[0] - t[0]);
	let t = [];
	for (let n of e) {
		let e = t.at(-1);
		e && n[0] <= e[1] ? e[1] = Math.max(e[1], n[1]) : t.push([...n]);
	}
	return t;
}
function p(e, t, n) {
	return d(e, t, n) !== null;
}
function m(t, n, r) {
	let i = d(t, n, r);
	if (!i?.length) return t;
	let a = [], o = 0;
	for (let [n, r] of i) a.push(t.slice(o, n), e`<mark>${t.slice(n, r)}</mark>`), o = r;
	return a.push(t.slice(o)), a;
}
export { u as i, d as n, p as r, m as t };
