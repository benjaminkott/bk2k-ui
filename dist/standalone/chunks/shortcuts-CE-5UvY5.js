import "./lit-CE6ENMV5.js";
import { c as e, f as t, l as n } from "./i18n-D3y5_9G0.js";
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
}), e("shortcuts", { de: () => import("./shortcuts-CJQ-_OTW.js") });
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
	!i.length && typeof window < "u" && window.addEventListener("keydown", F, !0);
	let n = {
		id: e,
		run: t
	};
	return i.push(n), () => {
		let e = i.indexOf(n);
		e < 0 || (i.splice(e, 1), !i.length && typeof window < "u" && window.removeEventListener("keydown", F, !0));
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
function v(e) {
	let t = e.length === 1 ? e.toUpperCase() : e;
	return t.length === 1 ? t : e;
}
var y = (e) => /^[a-z0-9]$/i.test(e.key) ? e.key.toUpperCase() : void 0;
function b(e, t = c()) {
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
	return s.key = g[a.toLowerCase()] ?? (/^f\d{1,2}$/i.test(a) ? a.toUpperCase() : v(a)), o.set(n, s), s;
}
function x(e, t) {
	var n;
	let r = b(t);
	if (e.ctrlKey !== r.ctrl || e.metaKey !== r.meta || e.altKey !== r.alt) return !1;
	let i = (n = r.key, /^[A-Z]$/.test(n) ? `Key${n}` : /^\d$/.test(n) ? `Digit${n}` : n === "+" ? "Equal" : _[n] ?? n);
	if (e.code && e.code !== "Unidentified") {
		let t = /^[A-Z0-9]$/.test(r.key) ? y(e) : void 0;
		return t ? t === r.key && e.shiftKey === r.shift : e.code === i && e.shiftKey === r.shift || r.key.length === 1 && !/^[A-Z0-9]$/.test(r.key) && v(e.key) === r.key && (!r.shift || e.shiftKey);
	}
	return e.shiftKey !== r.shift && (r.key.length !== 1 || /^[A-Z0-9]$/.test(r.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === r.key;
}
var S = /* @__PURE__ */ new Set([
	"Enter",
	"Tab",
	"Escape",
	"Backspace",
	"Delete",
	"Insert",
	"Home",
	"End",
	"PageUp",
	"PageDown",
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight"
]), C = {
	"/": "?",
	",": "<",
	".": ">",
	";": ":",
	"'": "\"",
	"[": "{",
	"]": "}",
	"-": "_",
	"=": "+",
	"\\": "|",
	"`": "~"
}, w = () => /^win/i.test(globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || "");
function T(e, t = {}) {
	let n = !e.ctrlKey && !e.altKey && e.getModifierState("AltGraph") && (t.windows ?? w());
	return [
		[e.ctrlKey || n, "Ctrl"],
		[e.altKey || n, "Alt"],
		[e.shiftKey, "Shift"],
		[e.metaKey, "Meta"]
	].filter(([e]) => e).map(([, e]) => e);
}
function E(e, t = {}) {
	if (e.isComposing) return;
	let n = T(e, t);
	if (e.getModifierState("AltGraph") && !n.includes("Alt")) return;
	let r = function(e) {
		let t = e.key;
		if (t === " " || e.code === "Space") return "Space";
		if (S.has(t) || /^F([1-9]|1\d|2[0-4])$/.test(t)) return t;
		let n = y(e);
		if (n) return n;
		let r = /^Digit(\d)$/.exec(e.code)?.[1];
		if (r) return r;
		let i = e.altKey || e.getModifierState("AltGraph"), a = /^Key([A-Z])$/.exec(e.code)?.[1];
		if (a && (i || t === "Dead" || !/^\p{Script=Latin}$/u.test(t))) return a;
		if ([...t].length !== 1) return;
		let o = Object.keys(_).find((t) => _[t] === e.code);
		return e.shiftKey && o && C[o] === t ? o : v(t);
	}(e);
	return r && [...n, r].join("+");
}
var D = "data-bk-records-keys", O = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i, k = /* @__PURE__ */ new Set([
	"combobox",
	"listbox",
	"option",
	"searchbox",
	"spinbutton",
	"textbox"
]), A = /* @__PURE__ */ new Set([
	"gridcell",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"radio",
	"separator",
	"slider",
	"tab",
	"treeitem"
]), j = /* @__PURE__ */ new Set(["bk-radio", "bk-tree-item"]), M = /* @__PURE__ */ new Set([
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
function N(e, t) {
	if (!(e instanceof HTMLElement)) return !1;
	if (e instanceof HTMLInputElement) return O.test(e.type || "text") ? !0 : e.type === "range" && (t === void 0 || M.has(t));
	if (e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable) return !0;
	let n = e.getAttribute("role") ?? "";
	return k.has(n) ? !0 : (j.has(e.localName) || A.has(n) && (n !== "separator" || e.tabIndex >= 0)) && (t === void 0 || M.has(t));
}
function P(e) {
	return N(e.composedPath()[0], e.key);
}
function F(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = e.composedPath()[0];
	if (t instanceof Element && t.hasAttribute("data-bk-records-keys")) return;
	let n = /* @__PURE__ */ new Set();
	for (let t of r.values()) x(e, t.keys) && n.add(t.id);
	if (!n.size) return;
	let a = e.composedPath(), o = a.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), s = N(a[0], e.key);
	for (let t = i.length - 1; t >= 0; t--) {
		let a = i[t];
		if (!a || !n.has(a.id)) continue;
		let c = r.get(a.id);
		if ((!o || c?.global) && (!s || c?.global || c?.fields) && a.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function I(e, n) {
	return t(e, n);
}
function L() {
	return globalThis.document?.documentElement.lang || "en";
}
var R = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, z = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, B = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function V(e) {
	return r.get(e)?.keys ?? e;
}
function H(e, t = {}) {
	let n = V(e);
	if (!n) return [];
	let r = t.apple ?? c(), i = t.locale ?? L(), a = b(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(I(i, "keyCtrl")), a.alt && o.push(I(i, "keyAlt")), a.shift && o.push(I(i, "keyShift")), a.meta && o.push(I(i, "keyMeta"))), a.key && o.push(function(e, t, n) {
		return R[e] ? R[e] : t && z[e] ? z[e] : B[e] ? I(n, B[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
	}(a.key, r, i)), o;
}
function U(e, t = {}) {
	let n = t.apple ?? c();
	return H(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function W(e, t = {}) {
	let n = t.apple ?? c();
	if (!n) return H(e, t).join(" ");
	let r = t.locale ?? L(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = V(e), o = b(a, n), s = R[o.key] ? o.key.replace("Arrow", "") : B[o.key] ? I(r, B[o.key]) : o.key;
	return [...H(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => I(r, i[e] ?? e)), s].join(" ");
}
function G(e) {
	let t = V(e);
	if (!t) return "";
	let n = b(t), r = n.key === "Space" ? "Space" : n.key === "+" ? "Plus" : n.key;
	return [
		n.ctrl && "Control",
		n.alt && "Alt",
		n.shift && "Shift",
		n.meta && "Meta",
		r
	].filter(Boolean).join("+");
}
function K(e, t, n = {}) {
	let r = t ? U(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function q(e) {
	if (J(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in g && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function J(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { f as _, U as a, u as b, c, q as d, E as f, b as g, h, H as i, P as l, T as m, G as n, m as o, x as p, W as r, p as s, D as t, J as u, l as v, K as y };
