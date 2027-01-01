// dist/internal/events.js
function e(e) {
	return e !== "change";
}
function t(t, n) {
	return t.dispatchEvent(new Event(n, {
		bubbles: !0,
		composed: e(n)
	}));
}
function n(t, n, r, i = !1) {
	return t.dispatchEvent(new CustomEvent(n, {
		detail: r,
		bubbles: !0,
		composed: e(n),
		cancelable: i
	}));
}
function r(e, t, n = !1) {
	return e.dispatchEvent(new Event(t, { cancelable: n }));
}
function i(e, t) {
	return e.dispatchEvent(new ToggleEvent("toggle", {
		oldState: t ? "closed" : "open",
		newState: t ? "open" : "closed"
	}));
}
// dist/internal/link.js
var a;
function o(e) {
	if (!e) return "";
	try {
		return new URL(e, globalThis.location?.href).hostname.replace(/^www\./, "");
	} catch {
		return "";
	}
}
var s = /* @__PURE__ */ new Set();
function c(e) {
	a = e;
	for (let e of s) e.requestUpdate();
}
function l(e) {
	return e === void 0 || !a ? e : a(e);
}
var u = /* @__PURE__ */ new WeakMap();
function d(e) {
	for (let t of e) {
		let e = t.getAttribute("href");
		if (e === null) continue;
		let n = t.getAttribute("data-bk-href"), r = n !== null && u.get(t) === e ? n : e, i = l(r);
		i === r ? (t.removeAttribute("data-bk-href"), u.delete(t)) : (n !== r && t.setAttribute("data-bk-href", r), u.set(t, i)), e !== i && t.setAttribute("href", i);
	}
}
var f = /* @__PURE__ */ new WeakSet();
function p(e, t, r = e) {
	if (t.defaultPrevented || f.has(t) || t.button !== 0 || t.ctrlKey || t.metaKey || t.shiftKey || t.altKey) return;
	let i = e.getAttribute("href");
	if (i === null || e.hasAttribute("download")) return;
	let a = e.getAttribute("target");
	a && a.toLowerCase() !== "_self" || (f.add(t), n(r, "navigate", { href: i }, !0) || t.preventDefault());
}
function m(e) {
	return e.composedPath().find((e) => e instanceof HTMLAnchorElement);
}
function h(e, t) {
	let n = t.currentTarget instanceof HTMLAnchorElement ? t.currentTarget : m(t);
	n && p(n, t, e);
}
var g, _ = (e) => {
	let t = m(e);
	t?.hasAttribute("data-bk-link") && p(t, e);
};
function v() {
	return g || (g = document).addEventListener("click", _), () => {
		g?.removeEventListener("click", _), g = void 0;
	};
}
var y = class {
	host;
	constructor(e) {
		this.host = e, e.addController(this);
	}
	hostConnected() {
		s.add(this.host);
	}
	hostDisconnected() {
		s.delete(this.host);
	}
	href(e) {
		return l(e);
	}
	click = (e) => h(this.host, e);
}, 
// dist/internal/announcer.js
b = [], x = /* @__PURE__ */ new Set();
function S(e, t) {
	let n = b.indexOf(e);
	n >= 0 && b.splice(n, 1), t && b.push(e);
	for (let e of [...x]) e();
}
function C(e) {
	if (e.target instanceof HTMLDialogElement) for (let e of [...x]) e();
}
function w(e) {
	if (!x.size) for (let e of ["toggle", "close"]) document.addEventListener(e, C, !0);
	return x.add(e), () => {
		if (x.delete(e), !x.size) for (let e of ["toggle", "close"]) document.removeEventListener(e, C, !0);
	};
}
function T() {
	for (let e = b.length - 1; e >= 0; e--) {
		let t = b[e];
		if (t.isConnected && t.matches(":modal")) return t;
	}
	let e;
	for (let t of document.querySelectorAll("dialog")) t.matches(":modal") && (e = t);
	return e;
}
var E = {
	polite: { pending: [] },
	assertive: { pending: [] }
};
function D(e, t = {}) {
	if (!e || typeof document > "u") return;
	let n = t.assertive ? "assertive" : "polite", r = E[n];
	if (!r.el) {
		let e = r.el = document.createElement("div");
		e.setAttribute("aria-live", n), e.setAttribute("aria-atomic", "true"), e.setAttribute("data-bk-announcer", n === "polite" ? "" : n), e.style.cssText = "position:fixed;inline-size:1px;block-size:1px;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;";
	}
	let i = r.el, a = T() ?? document.body;
	i.parentNode !== a && a.append(i);
	let o = r.pending.findIndex((e) => e.source === t.source);
	o >= 0 && r.pending.splice(o, 1), r.pending.push({
		text: e,
		source: t.source
	}), i.textContent = "", clearTimeout(r.timer), r.timer = setTimeout(() => {
		i.replaceChildren(...r.pending.map((e) => Object.assign(document.createElement("div"), { textContent: e.text }))), r.pending = [];
	}, 50);
}
// dist/modal.js
function O() {
	return typeof document < "u" && T() !== void 0;
}
function k(e) {
	let t = O();
	return w(() => {
		let n = O();
		n !== t && (t = n, e(n));
	});
}
export { n as _, S as a, m as c, h as d, d as f, t as g, o as h, T as i, v as l, c as m, k as n, w as o, l as p, D as r, y as s, O as t, p as u, r as v, i as y };
