import { o as e } from "./i18n-DFfGgd3d.js";
// dist/shortcuts.js
var t = /* @__PURE__ */ new Map(), n = [], r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a;
function o() {
	if (a !== void 0) return a;
	let e = globalThis.navigator;
	return e ? /mac|iphone|ipad|ipod/i.test(e.userAgentData?.platform || e.platform || e.userAgent || "") : !1;
}
function s(e) {
	a = e === "auto" ? void 0 : e === "apple", l();
}
function c(e) {
	return r.add(e), () => r.delete(e);
}
function l() {
	r.forEach((e) => e());
}
function u(e) {
	for (let n of e) t.set(n.id, { ...n });
	return l(), () => {
		for (let n of e) t.get(n.id)?.keys === n.keys && t.delete(n.id);
		l();
	};
}
function d() {
	return [...t.values()];
}
function f(e) {
	return t.get(e);
}
function p(e, t) {
	!n.length && typeof window < "u" && window.addEventListener("keydown", x, !0);
	let r = {
		id: e,
		run: t
	};
	return n.push(r), () => {
		let e = n.indexOf(r);
		e < 0 || (n.splice(e, 1), !n.length && typeof window < "u" && window.removeEventListener("keydown", x, !0));
	};
}
var m = {
	esc: "Escape",
	escape: "Escape",
	enter: "Enter",
	return: "Enter",
	space: "Space",
	spacebar: "Space",
	tab: "Tab",
	backspace: "Backspace",
	delete: "Delete",
	del: "Delete",
	insert: "Insert",
	up: "ArrowUp",
	down: "ArrowDown",
	left: "ArrowLeft",
	right: "ArrowRight",
	arrowup: "ArrowUp",
	arrowdown: "ArrowDown",
	arrowleft: "ArrowLeft",
	arrowright: "ArrowRight",
	home: "Home",
	end: "End",
	pageup: "PageUp",
	pagedown: "PageDown",
	plus: "+"
}, h = {
	"/": "Slash",
	",": "Comma",
	".": "Period",
	";": "Semicolon",
	"'": "Quote",
	"[": "BracketLeft",
	"]": "BracketRight",
	"-": "Minus",
	"=": "Equal",
	"\\": "Backslash",
	"`": "Backquote"
};
function g(e, t = o()) {
	let n = `${t}|${e}`, r = i.get(n);
	if (r) return r;
	let a = e.trim().replace(/\+\+$/, "+plus").split("+").map((e) => e.trim()).filter(Boolean), s = a.pop() ?? "", c = {
		ctrl: !1,
		meta: !1,
		alt: !1,
		shift: !1,
		key: ""
	};
	for (let e of a) {
		let n = e.toLowerCase();
		n === "mod" ? t ? c.meta = !0 : c.ctrl = !0 : n === "ctrl" || n === "control" ? c.ctrl = !0 : n === "meta" || n === "cmd" || n === "command" || n === "super" || n === "win" ? c.meta = !0 : n === "alt" || n === "option" || n === "opt" ? c.alt = !0 : n === "shift" && (c.shift = !0);
	}
	return c.key = m[s.toLowerCase()] ?? (/^f\d{1,2}$/i.test(s) || s.length === 1 ? s.toUpperCase() : s), i.set(n, c), c;
}
function _(e) {
	return /^[A-Z]$/.test(e) ? `Key${e}` : /^\d$/.test(e) ? `Digit${e}` : e === "+" ? "Equal" : h[e] ?? e;
}
function v(e, t) {
	let n = g(t);
	if (e.ctrlKey !== n.ctrl || e.metaKey !== n.meta || e.altKey !== n.alt) return !1;
	let r = _(n.key);
	return e.code && e.code !== "Unidentified" ? e.code === r && e.shiftKey === n.shift || n.key.length === 1 && !/^[A-Z0-9]$/.test(n.key) && e.key === n.key && (!n.shift || e.shiftKey) : e.shiftKey !== n.shift && (n.key.length !== 1 || /^[A-Z0-9]$/.test(n.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === n.key;
}
var y = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i;
function b(e) {
	return e instanceof HTMLElement ? e instanceof HTMLInputElement ? y.test(e.type || "text") : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable : !1;
}
function x(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let r = /* @__PURE__ */ new Set();
	for (let n of t.values()) v(e, n.keys) && r.add(n.id);
	if (!r.size) return;
	let i = e.composedPath(), a = i.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), o = b(i[0]);
	for (let i = n.length - 1; i >= 0; i--) {
		let s = n[i];
		if (!s || !r.has(s.id)) continue;
		let c = t.get(s.id);
		if ((!a || c?.global) && (!o || c?.global || c?.fields) && s.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function S(t, n) {
	return e(t, n);
}
function C() {
	return globalThis.document?.documentElement.lang || "en";
}
var w = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, T = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, E = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function D(e) {
	return t.get(e)?.keys ?? e;
}
function O(e, t, n) {
	return w[e] ? w[e] : t && T[e] ? T[e] : E[e] ? S(n, E[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
}
function k(e, t = {}) {
	let n = D(e);
	if (!n) return [];
	let r = t.apple ?? o(), i = t.locale ?? C(), a = g(n, r), s = [];
	return r ? (a.ctrl && s.push("⌃"), a.alt && s.push("⌥"), a.shift && s.push("⇧"), a.meta && s.push("⌘")) : (a.ctrl && s.push(S(i, "keyCtrl")), a.alt && s.push(S(i, "keyAlt")), a.shift && s.push(S(i, "keyShift")), a.meta && s.push(S(i, "keyMeta"))), a.key && s.push(O(a.key, r, i)), s;
}
function A(e, t = {}) {
	let n = t.apple ?? o();
	return k(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function j(e, t = {}) {
	let n = t.apple ?? o();
	if (!n) return k(e, t).join(" ");
	let r = t.locale ?? C(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = D(e), s = g(a, n), c = w[s.key] ? s.key.replace("Arrow", "") : E[s.key] ? S(r, E[s.key]) : s.key;
	return [...k(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => S(r, i[e] ?? e)), c].join(" ");
}
function M(e) {
	let t = D(e);
	if (!t) return "";
	let n = g(t), r = n.key === "Space" ? "Space" : n.key === "+" ? "Plus" : n.key;
	return [
		n.ctrl && "Control",
		n.alt && "Alt",
		n.shift && "Shift",
		n.meta && "Meta",
		r
	].filter(Boolean).join("+");
}
function N(e, t, n = {}) {
	let r = t ? A(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function P(e) {
	if (F(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in m && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function F(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { f as a, F as c, p as d, g as f, c as g, N as h, A as i, P as l, s as m, j as n, d as o, u as p, k as r, o as s, M as t, v as u };
