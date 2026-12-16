import "./lit-DhzMfPbw.js";
import { c as e, f as t, l as n } from "./i18n-DfLHF1bm.js";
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
}), e("shortcuts", { de: () => import("./shortcuts-CKKHUf4y.js") });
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
	!i.length && typeof window < "u" && window.addEventListener("keydown", D, !0);
	let n = {
		id: e,
		run: t
	};
	return i.push(n), () => {
		let e = i.indexOf(n);
		e < 0 || (i.splice(e, 1), !i.length && typeof window < "u" && window.removeEventListener("keydown", D, !0));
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
function y(e, t) {
	var n;
	let r = v(t);
	if (e.ctrlKey !== r.ctrl || e.metaKey !== r.meta || e.altKey !== r.alt) return !1;
	let i = (n = r.key, /^[A-Z]$/.test(n) ? `Key${n}` : /^\d$/.test(n) ? `Digit${n}` : n === "+" ? "Equal" : _[n] ?? n);
	return e.code && e.code !== "Unidentified" ? e.code === i && e.shiftKey === r.shift || r.key.length === 1 && !/^[A-Z0-9]$/.test(r.key) && e.key === r.key && (!r.shift || e.shiftKey) : e.shiftKey !== r.shift && (r.key.length !== 1 || /^[A-Z0-9]$/.test(r.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === r.key;
}
var b = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i, x = /* @__PURE__ */ new Set([
	"combobox",
	"listbox",
	"option",
	"searchbox",
	"spinbutton",
	"textbox"
]), S = /* @__PURE__ */ new Set([
	"gridcell",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"radio",
	"separator",
	"slider",
	"tab",
	"treeitem"
]), C = /* @__PURE__ */ new Set(["bk-radio", "bk-tree-item"]), w = /* @__PURE__ */ new Set([
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	" ",
	"Enter"
]);
function T(e, t) {
	if (!(e instanceof HTMLElement)) return !1;
	if (e instanceof HTMLInputElement) return b.test(e.type || "text") ? !0 : e.type === "range" && (t === void 0 || w.has(t));
	if (e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable) return !0;
	let n = e.getAttribute("role") ?? "";
	return x.has(n) ? !0 : (C.has(e.localName) || S.has(n) && (n !== "separator" || e.tabIndex >= 0)) && (t === void 0 || w.has(t));
}
function E(e) {
	return T(e.composedPath()[0], e.key);
}
function D(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = /* @__PURE__ */ new Set();
	for (let n of r.values()) y(e, n.keys) && t.add(n.id);
	if (!t.size) return;
	let n = e.composedPath(), a = n.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), o = T(n[0], e.key);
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
function O(e, n) {
	return t(e, n);
}
function k() {
	return globalThis.document?.documentElement.lang || "en";
}
var A = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, j = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, M = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function N(e) {
	return r.get(e)?.keys ?? e;
}
function P(e, t, n) {
	return A[e] ? A[e] : t && j[e] ? j[e] : M[e] ? O(n, M[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
}
function F(e, t = {}) {
	let n = N(e);
	if (!n) return [];
	let r = t.apple ?? c(), i = t.locale ?? k(), a = v(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(O(i, "keyCtrl")), a.alt && o.push(O(i, "keyAlt")), a.shift && o.push(O(i, "keyShift")), a.meta && o.push(O(i, "keyMeta"))), a.key && o.push(P(a.key, r, i)), o;
}
function I(e, t = {}) {
	let n = t.apple ?? c();
	return F(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function L(e, t = {}) {
	let n = t.apple ?? c();
	if (!n) return F(e, t).join(" ");
	let r = t.locale ?? k(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = N(e), o = v(a, n), s = A[o.key] ? o.key.replace("Arrow", "") : M[o.key] ? O(r, M[o.key]) : o.key;
	return [...F(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => O(r, i[e] ?? e)), s].join(" ");
}
function R(e) {
	let t = N(e);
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
function z(e, t, n = {}) {
	let r = t ? I(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function B(e) {
	if (V(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in g && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function V(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { u as _, m as a, E as c, y as d, h as f, z as g, l as h, I as i, V as l, f as m, L as n, p as o, v as p, F as r, c as s, R as t, B as u };
