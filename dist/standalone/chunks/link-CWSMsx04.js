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
var a = /* @__PURE__ */ new WeakMap();
function o(e) {
	for (let t of e) {
		let e = t.getAttribute("href");
		if (e === null) continue;
		let n = t.getAttribute("data-bk-href"), r = n !== null && a.get(t) === e ? n : e, o = i(r);
		o === r ? (t.removeAttribute("data-bk-href"), a.delete(t)) : (n !== r && t.setAttribute("data-bk-href", r), a.set(t, o)), e !== o && t.setAttribute("href", o);
	}
}
var s = /* @__PURE__ */ new WeakSet();
function c(t, n, r = t) {
	if (n.defaultPrevented || s.has(n) || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
	let i = t.getAttribute("href");
	if (i === null || t.hasAttribute("download")) return;
	let a = t.getAttribute("target");
	a && a.toLowerCase() !== "_self" || (s.add(n), e(r, "navigate", { href: i }, !0) || n.preventDefault());
}
function l(e) {
	return e.composedPath().find((e) => e instanceof HTMLAnchorElement);
}
function u(e, t) {
	let n = t.currentTarget instanceof HTMLAnchorElement ? t.currentTarget : l(t);
	n && c(n, t, e);
}
var d, f = (e) => {
	let t = l(e);
	t?.hasAttribute("data-bk-link") && c(t, e);
};
function p() {
	return d || (d = document, d.addEventListener("click", f)), () => {
		d?.removeEventListener("click", f), d = void 0;
	};
}
var m = class {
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
	click = (e) => u(this.host, e);
};
export { u as a, r as c, c as i, l as n, o, p as r, i as s, m as t };
