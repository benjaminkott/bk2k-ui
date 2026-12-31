var e = (e) => {
	let t = Object.getPrototypeOf(e);
	return t === Object.prototype || t === null;
};
function t(n, r) {
	if (!(--r.left < 0)) return typeof n != "object" || !n || Object.isFrozen(n) ? n : n instanceof Date ? new Date(n) : Array.isArray(n) ? n.map((e) => t(e, r)) : e(n) ? Object.fromEntries(Object.entries(n).map(([e, n]) => [e, t(n, r)])) : n;
}
function n(t, r) {
	if (Object.is(t, r)) return !0;
	if (typeof t != "object" || typeof r != "object" || !t || !r) return !1;
	if (t instanceof Date) return r instanceof Date && t.getTime() === r.getTime();
	if (Array.isArray(t)) return Array.isArray(r) && t.length === r.length && t.every((e, t) => n(e, r[t]));
	if (!e(t) || !e(r)) return !1;
	let i = Object.keys(t);
	return i.length === Object.keys(r).length && i.every((e) => e in r && n(t[e], r[e]));
}
var r = /* @__PURE__ */ new WeakMap(), i = (e, i) => {
	let a = typeof i == "object" && i ? r.get(i) : i;
	if (typeof e == "object" && e) {
		if (e === i) return !1;
		let o = { left: 2e3 }, s = t(e, o);
		return o.left < 0 || (r.set(e, s), a === void 0 || !n(s, a));
	}
	return !Object.is(e, i);
};
export { n, i as t };
