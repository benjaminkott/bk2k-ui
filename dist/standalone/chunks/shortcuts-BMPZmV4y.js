import { c as e, f as t, l as n } from "./i18n-BpRq73k0.js";
// dist/i18n/parts/load/shortcuts.js
n("en", "shortcuts", {
	keyAlt: "Alt",
	keyBackspace: "Backspace",
	keyCommand: "Command",
	keyControl: "Control",
	keyCtrl: "Ctrl",
	keyDelete: "Del",
	keyEnter: "Enter",
	keyEscape: "Esc",
	keyMeta: "Win",
	keyOption: "Option",
	keyShift: "Shift",
	keySpace: "Space",
	keyTab: "Tab"
}), e("shortcuts", { de: () => import("./shortcuts-D5EX3fhw.js") });
// dist/shortcuts.js
var r = /* @__PURE__ */ new Map(), i = [], a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), s;
function c() {
	if (s !== void 0) return s;
	let e = globalThis.navigator;
	return e ? /mac|iphone|ipad|ipod/i.test(e.userAgentData?.platform || e.platform || e.userAgent || "") : !1;
}
function l(e) {
	s = e === "auto" ? void 0 : e === "apple", d();
}
function u(e) {
	return a.add(e), () => a.delete(e);
}
function d() {
	a.forEach((e) => e());
}
function f(e) {
	for (let t of e) r.set(t.id, { ...t });
	return d(), () => {
		for (let t of e) r.get(t.id)?.keys === t.keys && r.delete(t.id);
		d();
	};
}
function p() {
	return [...r.values()];
}
function m(e) {
	return r.get(e);
}
function h(e, t) {
	!i.length && typeof window < "u" && window.addEventListener("keydown", T, !0);
	let n = {
		id: e,
		run: t
	};
	return i.push(n), () => {
		let e = i.indexOf(n);
		e < 0 || (i.splice(e, 1), !i.length && typeof window < "u" && window.removeEventListener("keydown", T, !0));
	};
}
var g = {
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
}, _ = {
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
function v(e, t = c()) {
	let n = `${t}|${e}`, r = o.get(n);
	if (r) return r;
	let i = e.trim().replace(/\+\+$/, "+plus").split("+").map((e) => e.trim()).filter(Boolean), a = i.pop() ?? "", s = {
		ctrl: !1,
		meta: !1,
		alt: !1,
		shift: !1,
		key: ""
	};
	for (let e of i) {
		let n = e.toLowerCase();
		n === "mod" ? t ? s.meta = !0 : s.ctrl = !0 : n === "ctrl" || n === "control" ? s.ctrl = !0 : n === "meta" || n === "cmd" || n === "command" || n === "super" || n === "win" ? s.meta = !0 : n === "alt" || n === "option" || n === "opt" ? s.alt = !0 : n === "shift" && (s.shift = !0);
	}
	return s.key = g[a.toLowerCase()] ?? (/^f\d{1,2}$/i.test(a) || a.length === 1 ? a.toUpperCase() : a), o.set(n, s), s;
}
function y(e) {
	return /^[A-Z]$/.test(e) ? `Key${e}` : /^\d$/.test(e) ? `Digit${e}` : e === "+" ? "Equal" : _[e] ?? e;
}
function b(e, t) {
	let n = v(t);
	if (e.ctrlKey !== n.ctrl || e.metaKey !== n.meta || e.altKey !== n.alt) return !1;
	let r = y(n.key);
	return e.code && e.code !== "Unidentified" ? e.code === r && e.shiftKey === n.shift || n.key.length === 1 && !/^[A-Z0-9]$/.test(n.key) && e.key === n.key && (!n.shift || e.shiftKey) : e.shiftKey !== n.shift && (n.key.length !== 1 || /^[A-Z0-9]$/.test(n.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === n.key;
}
var x = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i, S = /* @__PURE__ */ new Set([
	"combobox",
	"listbox",
	"option",
	"searchbox",
	"slider",
	"spinbutton",
	"textbox"
]);
function C(e) {
	return e instanceof HTMLElement ? e instanceof HTMLInputElement ? x.test(e.type || "text") || e.type === "range" : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable ? !0 : S.has(e.getAttribute("role") ?? "") : !1;
}
function w(e) {
	return C(e.composedPath()[0]);
}
function T(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = /* @__PURE__ */ new Set();
	for (let n of r.values()) b(e, n.keys) && t.add(n.id);
	if (!t.size) return;
	let n = e.composedPath(), a = n.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), o = C(n[0]);
	for (let n = i.length - 1; n >= 0; n--) {
		let s = i[n];
		if (!s || !t.has(s.id)) continue;
		let c = r.get(s.id);
		if ((!a || c?.global) && (!o || c?.global || c?.fields) && s.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function E(e, n) {
	return t(e, n);
}
function D() {
	return globalThis.document?.documentElement.lang || "en";
}
var O = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, k = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, A = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function j(e) {
	return r.get(e)?.keys ?? e;
}
function M(e, t, n) {
	return O[e] ? O[e] : t && k[e] ? k[e] : A[e] ? E(n, A[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
}
function N(e, t = {}) {
	let n = j(e);
	if (!n) return [];
	let r = t.apple ?? c(), i = t.locale ?? D(), a = v(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(E(i, "keyCtrl")), a.alt && o.push(E(i, "keyAlt")), a.shift && o.push(E(i, "keyShift")), a.meta && o.push(E(i, "keyMeta"))), a.key && o.push(M(a.key, r, i)), o;
}
function P(e, t = {}) {
	let n = t.apple ?? c();
	return N(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function F(e, t = {}) {
	let n = t.apple ?? c();
	if (!n) return N(e, t).join(" ");
	let r = t.locale ?? D(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = j(e), o = v(a, n), s = O[o.key] ? o.key.replace("Arrow", "") : A[o.key] ? E(r, A[o.key]) : o.key;
	return [...N(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => E(r, i[e] ?? e)), s].join(" ");
}
function I(e) {
	let t = j(e);
	if (!t) return "";
	let n = v(t), r = n.key === "Space" ? "Space" : n.key === "+" ? "Plus" : n.key;
	return [
		n.ctrl && "Control",
		n.alt && "Alt",
		n.shift && "Shift",
		n.meta && "Meta",
		r
	].filter(Boolean).join("+");
}
function L(e, t, n = {}) {
	let r = t ? P(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function R(e) {
	if (z(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in g && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function z(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { u as _, m as a, w as c, b as d, h as f, L as g, l as h, P as i, z as l, f as m, F as n, p as o, v as p, N as r, c as s, I as t, R as u };
