import "./lit-CE6ENMV5.js";
import { c as e, f, l as t } from "./i18n-CkStqZHT.js";
// dist/i18n/parts/load/shortcuts.js
t("en", "shortcuts", {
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
}), e("shortcuts", { de: () => import("./shortcuts-0JFvScUP.js") });
// dist/shortcuts.js
var u = /* @__PURE__ */ new Map(), i = [], a = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Map(), s;
function c() {
	if (s !== void 0) return s;
	let e = globalThis.navigator;
	return e ? /mac|iphone|ipad|ipod/i.test(e.userAgentData?.platform || e.platform || e.userAgent || "") : !1;
}
function n(e) {
	s = e === "auto" ? void 0 : e === "apple", d();
}
function r(e) {
	return a.add(e), () => a.delete(e);
}
function d() {
	a.forEach((e) => e());
}
function l(e) {
	for (let t of e) u.set(t.id, { ...t });
	return d(), () => {
		for (let t of e) u.get(t.id)?.keys === t.keys && u.delete(t.id);
		d();
	};
}
function ee() {
	return [...u.values()];
}
function p(e) {
	return u.get(e);
}
function m(e, t) {
	!i.length && typeof window < "u" && window.addEventListener("keydown", U, !0);
	let n = {
		id: e,
		run: t
	};
	return i.push(n), () => {
		let e = i.indexOf(n);
		e < 0 || (i.splice(e, 1), !i.length && typeof window < "u" && window.removeEventListener("keydown", U, !0));
	};
}
var h = {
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
}, g = {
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
function _(e) {
	let t = e.length === 1 ? e.toUpperCase() : e;
	return t.length === 1 ? t : e;
}
var v = (e) => /^[a-z0-9]$/i.test(e.key) ? e.key.toUpperCase() : void 0;
function y(e, t = c()) {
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
	return s.key = h[a.toLowerCase()] ?? (/^f\d{1,2}$/i.test(a) ? a.toUpperCase() : _(a)), o.set(n, s), s;
}
function b(e, t) {
	var n;
	let r = y(t);
	if (e.ctrlKey !== r.ctrl || e.metaKey !== r.meta || e.altKey !== r.alt) return !1;
	let i = (n = r.key, /^[A-Z]$/.test(n) ? `Key${n}` : /^\d$/.test(n) ? `Digit${n}` : n === "+" ? "Equal" : g[n] ?? n);
	if (e.code && e.code !== "Unidentified") {
		let t = /^[A-Z0-9]$/.test(r.key) ? v(e) : void 0;
		return t ? t === r.key && e.shiftKey === r.shift : e.code === i && e.shiftKey === r.shift || r.key.length === 1 && !/^[A-Z0-9]$/.test(r.key) && _(e.key) === r.key && (!r.shift || e.shiftKey);
	}
	return e.shiftKey !== r.shift && (r.key.length !== 1 || /^[A-Z0-9]$/.test(r.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === r.key;
}
var x = /* @__PURE__ */ new Set([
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
]), S = {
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
}, C = () => /^win/i.test(globalThis.navigator?.userAgentData?.platform || globalThis.navigator?.platform || "");
function w(e, t = {}) {
	let n = !e.ctrlKey && !e.altKey && e.getModifierState("AltGraph") && (t.windows ?? C());
	return [
		[e.ctrlKey || n, "Ctrl"],
		[e.altKey || n, "Alt"],
		[e.shiftKey, "Shift"],
		[e.metaKey, "Meta"]
	].filter(([e]) => e).map(([, e]) => e);
}
function T(e, t = {}) {
	if (e.isComposing) return;
	let n = w(e, t);
	if (e.getModifierState("AltGraph") && !n.includes("Alt")) return;
	let r = function(e) {
		let t = e.key;
		if (t === " " || e.code === "Space") return "Space";
		if (x.has(t) || /^F([1-9]|1\d|2[0-4])$/.test(t)) return t;
		let n = v(e);
		if (n) return n;
		let r = /^Digit(\d)$/.exec(e.code)?.[1];
		if (r) return r;
		let i = e.altKey || e.getModifierState("AltGraph"), a = /^Key([A-Z])$/.exec(e.code)?.[1];
		if (a && (i || t === "Dead" || !/^\p{Script=Latin}$/u.test(t))) return a;
		if ([...t].length !== 1) return;
		let o = Object.keys(g).find((t) => g[t] === e.code);
		return e.shiftKey && o && S[o] === t ? o : _(t);
	}(e);
	return r && [...n, r].join("+");
}
var E = "data-bk-records-keys", D = "data-bk-leaves-space", O = "data-bk-uses-space", k = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i, A = /* @__PURE__ */ new Set([
	"combobox",
	"listbox",
	"option",
	"searchbox",
	"spinbutton",
	"textbox"
]), j = /* @__PURE__ */ new Set([
	"gridcell",
	"menuitem",
	"menuitemcheckbox",
	"menuitemradio",
	"radio",
	"separator",
	"slider",
	"tab",
	"treeitem"
]), M = {
	"bk-radio": "radio",
	"bk-tree-item": "treeitem"
}, N = /* @__PURE__ */ new Set([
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
]), P = /* @__PURE__ */ new Set([
	"button",
	"checkbox",
	"radio",
	"switch",
	"tab"
]), F = /* @__PURE__ */ new Set(["button", "link"]), I = /^(button|submit|reset|image|file|color)$/, L = !1, R;
function z(e) {
	let t = e.composedPath()[0];
	L ? R = t : R !== t && (R = void 0), L = !1;
}
typeof window < "u" && (window.addEventListener("pointerdown", () => {
	L = !0;
}, !0), window.addEventListener("keydown", z, !0));
var B = (e) => e !== R && e.matches(":focus");
function V(e, t) {
	if (!(e instanceof HTMLElement)) return !1;
	let n = t?.key;
	if (n === " " && !t.shiftKey && e.hasAttribute(D)) return !1;
	if (e instanceof HTMLInputElement && k.test(e.type || "text") || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable) return !0;
	let r = (e.getAttribute("role") ?? M[e.localName]) || (e instanceof HTMLInputElement ? e.type === "range" ? "slider" : I.test(e.type) ? "button" : e.type : e instanceof HTMLButtonElement || e.localName === "summary" ? "button" : e.matches("a[href], area[href]") ? "link" : "");
	return A.has(r) ? !0 : n === " " && P.has(r) || n === "Enter" && F.has(r) ? B(e) : n === " " && (r === "slider" || r === "separator") ? e.hasAttribute(O) : j.has(r) && (r !== "separator" || e.tabIndex >= 0) && (n === void 0 || N.has(n));
}
function H(e) {
	return e.type === "keydown" && z(e), V(e.composedPath()[0], e);
}
function U(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = e.composedPath()[0];
	if (t instanceof Element && t.hasAttribute("data-bk-records-keys")) return;
	let n = /* @__PURE__ */ new Set();
	for (let t of u.values()) b(e, t.keys) && n.add(t.id);
	if (!n.size) return;
	let r = e.composedPath(), a = r.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), o = V(r[0], e);
	for (let t = i.length - 1; t >= 0; t--) {
		let r = i[t];
		if (!r || !n.has(r.id)) continue;
		let s = u.get(r.id);
		if ((!a || s?.global) && (!o || s?.global || s?.fields) && r.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function W(e, t) {
	return f(e, t);
}
function G() {
	return globalThis.document?.documentElement.lang || "en";
}
var K = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, q = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, J = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function Y(e) {
	return u.get(e)?.keys ?? e;
}
function X(e, t = {}) {
	let n = Y(e);
	if (!n) return [];
	let r = t.apple ?? c(), i = t.locale ?? G(), a = y(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(W(i, "keyCtrl")), a.alt && o.push(W(i, "keyAlt")), a.shift && o.push(W(i, "keyShift")), a.meta && o.push(W(i, "keyMeta"))), a.key && o.push(function(e, t, n) {
		return K[e] ? K[e] : t && q[e] ? q[e] : J[e] ? W(n, J[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
	}(a.key, r, i)), o;
}
function Z(e, t = {}) {
	let n = t.apple ?? c();
	return X(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function Q(e, t = {}) {
	let n = t.apple ?? c();
	if (!n) return X(e, t).join(" ");
	let r = t.locale ?? G(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = Y(e), o = y(a, n), s = K[o.key] ? o.key.replace("Arrow", "") : J[o.key] ? W(r, J[o.key]) : o.key;
	return [...X(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => W(r, i[e] ?? e)), s].join(" ");
}
function te(e) {
	let t = Y(e);
	if (!t) return "";
	let n = y(t), r = n.key === "Space" ? "Space" : n.key === "+" ? "Plus" : n.key;
	return [
		n.ctrl && "Control",
		n.alt && "Alt",
		n.shift && "Shift",
		n.meta && "Meta",
		r
	].filter(Boolean).join("+");
}
function ne(e, t, n = {}) {
	let r = t ? Z(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function re(e) {
	if ($(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in h && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function $(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { l as _, Z as a, r as b, c, re as d, T as f, y as g, m as h, X as i, H as l, w as m, te as n, p as o, b as p, Q as r, ee as s, E as t, $ as u, n as v, ne as y };
