import "./lit-D8x-qXgH.js";
import { c as e, f as t, l as n } from "./i18n-D71puL-b.js";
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
}), e("shortcuts", { de: () => import("./shortcuts-DnIyc0mi.js") });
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
	!i.length && typeof window < "u" && window.addEventListener("keydown", O, !0);
	let n = {
		id: e,
		run: t
	};
	return i.push(n), () => {
		let e = i.indexOf(n);
		e < 0 || (i.splice(e, 1), !i.length && typeof window < "u" && window.removeEventListener("keydown", O, !0));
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
	"spinbutton",
	"textbox"
]), C = /* @__PURE__ */ new Set([
	"gridcell",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"radio",
	"separator",
	"slider",
	"tab",
	"treeitem"
]), w = /* @__PURE__ */ new Set(["bk-radio", "bk-tree-item"]), T = /* @__PURE__ */ new Set([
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
function E(e, t) {
	if (!(e instanceof HTMLElement)) return !1;
	if (e instanceof HTMLInputElement) return x.test(e.type || "text") ? !0 : e.type === "range" && (t === void 0 || T.has(t));
	if (e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable) return !0;
	let n = e.getAttribute("role") ?? "";
	return S.has(n) ? !0 : (w.has(e.localName) || C.has(n) && (n !== "separator" || e.tabIndex >= 0)) && (t === void 0 || T.has(t));
}
function D(e) {
	return E(e.composedPath()[0], e.key);
}
function O(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = /* @__PURE__ */ new Set();
	for (let n of r.values()) b(e, n.keys) && t.add(n.id);
	if (!t.size) return;
	let n = e.composedPath(), a = n.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), o = E(n[0], e.key);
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
function k(e, n) {
	return t(e, n);
}
function A() {
	return globalThis.document?.documentElement.lang || "en";
}
var j = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, M = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, N = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function P(e) {
	return r.get(e)?.keys ?? e;
}
function F(e, t, n) {
	return j[e] ? j[e] : t && M[e] ? M[e] : N[e] ? k(n, N[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
}
function I(e, t = {}) {
	let n = P(e);
	if (!n) return [];
	let r = t.apple ?? c(), i = t.locale ?? A(), a = v(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(k(i, "keyCtrl")), a.alt && o.push(k(i, "keyAlt")), a.shift && o.push(k(i, "keyShift")), a.meta && o.push(k(i, "keyMeta"))), a.key && o.push(F(a.key, r, i)), o;
}
function L(e, t = {}) {
	let n = t.apple ?? c();
	return I(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function R(e, t = {}) {
	let n = t.apple ?? c();
	if (!n) return I(e, t).join(" ");
	let r = t.locale ?? A(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = P(e), o = v(a, n), s = j[o.key] ? o.key.replace("Arrow", "") : N[o.key] ? k(r, N[o.key]) : o.key;
	return [...I(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => k(r, i[e] ?? e)), s].join(" ");
}
function z(e) {
	let t = P(e);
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
function B(e, t, n = {}) {
	let r = t ? L(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function V(e) {
	if (H(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in g && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function H(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { u as _, m as a, D as c, b as d, h as f, B as g, l as h, L as i, H as l, f as m, R as n, p as o, v as p, I as r, c as s, z as t, V as u };
