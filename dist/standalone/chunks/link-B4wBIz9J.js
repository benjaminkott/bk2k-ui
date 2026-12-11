import { n as e } from "./events-CslF_ewR.js";
// dist/internal/link.js
var t;
function n(e) {
	if (!e) return "";
	try {
		return new URL(e, globalThis.location?.href).hostname.replace(/^www\./, "");
	} catch {
		return "";
	}
}
var r = /* @__PURE__ */ new Set();
function i(e) {
	t = e;
	for (let e of r) e.requestUpdate();
}
function a(e) {
	return e === void 0 || !t ? e : t(e);
}
var o = /* @__PURE__ */ new WeakMap();
function s(e) {
	for (let t of e) {
		let e = t.getAttribute("href");
		if (e === null) continue;
		let n = t.getAttribute("data-bk-href"), r = n !== null && o.get(t) === e ? n : e, i = a(r);
		i === r ? (t.removeAttribute("data-bk-href"), o.delete(t)) : (n !== r && t.setAttribute("data-bk-href", r), o.set(t, i)), e !== i && t.setAttribute("href", i);
	}
}
var c = /* @__PURE__ */ new WeakSet();
function l(t, n, r = t) {
	if (n.defaultPrevented || c.has(n) || n.button !== 0 || n.ctrlKey || n.metaKey || n.shiftKey || n.altKey) return;
	let i = t.getAttribute("href");
	if (i === null || t.hasAttribute("download")) return;
	let a = t.getAttribute("target");
	a && a.toLowerCase() !== "_self" || (c.add(n), e(r, "navigate", { href: i }, !0) || n.preventDefault());
}
function u(e) {
	return e.composedPath().find((e) => e instanceof HTMLAnchorElement);
}
function d(e, t) {
	let n = t.currentTarget instanceof HTMLAnchorElement ? t.currentTarget : u(t);
	n && l(n, t, e);
}
var f, p = (e) => {
	let t = u(e);
	t?.hasAttribute("data-bk-link") && l(t, e);
};
function m() {
	return f || (f = document, f.addEventListener("click", p)), () => {
		f?.removeEventListener("click", p), f = void 0;
	};
}
var h = class {
	host;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		r.add(this.host);
	}
	hostDisconnected() {
		r.delete(this.host);
	}
	href(e) {
		return a(e);
	}
	click = (e) => d(this.host, e);
};
export { d as a, i as c, l as i, n as l, u as n, s as o, m as r, a as s, h as t };
