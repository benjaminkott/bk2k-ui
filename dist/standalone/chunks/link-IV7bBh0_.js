import { n as e } from "./events-DQ4e9cPN.js";
// dist/internal/link.js
var t, n = /* @__PURE__ */ new Set();
function r(e) {
	t = e;
	for (let e of n) e.requestUpdate();
}
function i(e) {
	return e === void 0 || !t ? e : t(e);
}
var a = /* @__PURE__ */ new WeakSet();
function o(t, n, r = t) {
	if (n.defaultPrevented || a.has(n) || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
	let i = t.getAttribute("href");
	if (i === null || t.hasAttribute("download")) return;
	let o = t.getAttribute("target");
	o && o.toLowerCase() !== "_self" || (a.add(n), e(r, "navigate", { href: i }, !0) || n.preventDefault());
}
function s(e) {
	return e.composedPath().find((e) => e instanceof HTMLAnchorElement);
}
function c(e, t) {
	let n = t.currentTarget instanceof HTMLAnchorElement ? t.currentTarget : s(t);
	n && o(n, t, e);
}
var l, u = (e) => {
	let t = s(e);
	t?.hasAttribute("data-bk-link") && o(t, e);
};
function d() {
	return l || (l = document, l.addEventListener("click", u)), () => {
		l?.removeEventListener("click", u), l = void 0;
	};
}
var f = class {
	host;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		n.add(this.host);
	}
	hostDisconnected() {
		n.delete(this.host);
	}
	href(e) {
		return i(e);
	}
	click = (e) => c(this.host, e);
};
export { c as a, o as i, s as n, i as o, d as r, r as s, f as t };
