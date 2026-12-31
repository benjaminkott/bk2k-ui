import "./lit-CE6ENMV5.js";
import { c as e, d } from "./i18n-B_REup1t.js";
// dist/i18n/parts/en/shortcuts.js
e("en", "shortcuts", {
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
});
// dist/shortcuts.js
var l = /* @__PURE__ */ new Map(), c = [], i = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Map(), o;
function s() {
	if (o !== void 0) return o;
	let e = globalThis.navigator;
	return e ? /mac|iphone|ipad|ipod/i.test(e.userAgentData?.platform || e.platform || e.userAgent || "") : !1;
}
function t(e) {
	o = e === "auto" ? void 0 : e === "apple", u();
}
function n(e) {
	return i.add(e), () => i.delete(e);
}
function u() {
	i.forEach((e) => e());
}
function r(e) {
	for (let t of e) l.set(t.id, { ...t });
	return u(), () => {
		for (let t of e) l.get(t.id)?.keys === t.keys && l.delete(t.id);
		u();
	};
}
function f() {
	return [...l.values()];
}
function p(e) {
	return l.get(e);
}
function m(e, t) {
	!c.length && typeof window < "u" && window.addEventListener("keydown", H, !0);
	let n = {
		id: e,
		run: t
	};
	return c.push(n), () => {
		let e = c.indexOf(n);
		e < 0 || (c.splice(e, 1), !c.length && typeof window < "u" && window.removeEventListener("keydown", H, !0));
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
function y(e, t = s()) {
	let n = `${t}|${e}`, r = a.get(n);
	if (r) return r;
	let i = e.trim().replace(/\+\+$/, "+plus").split("+").map((e) => e.trim()).filter(Boolean), o = i.pop() ?? "", d = {
		ctrl: !1,
		meta: !1,
		alt: !1,
		shift: !1,
		key: ""
	};
	for (let e of i) {
		let n = e.toLowerCase();
		n === "mod" ? t ? d.meta = !0 : d.ctrl = !0 : n === "ctrl" || n === "control" ? d.ctrl = !0 : n === "meta" || n === "cmd" || n === "command" || n === "super" || n === "win" ? d.meta = !0 : n === "alt" || n === "option" || n === "opt" ? d.alt = !0 : n === "shift" && (d.shift = !0);
	}
	return d.key = h[o.toLowerCase()] ?? (/^f\d{1,2}$/i.test(o) ? o.toUpperCase() : _(o)), a.set(n, d), d;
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
]), ee = /* @__PURE__ */ new Set([
	"button",
	"checkbox",
	"radio",
	"switch",
	"tab"
]), P = /* @__PURE__ */ new Set(["button", "link"]), F = /^(button|submit|reset|image|file|color)$/, I = !1, L;
function R(e) {
	let t = e.composedPath()[0];
	I ? L = t : L !== t && (L = void 0), I = !1;
}
typeof window < "u" && (window.addEventListener("pointerdown", () => {
	I = !0;
}, !0), window.addEventListener("keydown", R, !0));
var z = (e) => e !== L && e.matches(":focus");
function B(e, t) {
	if (!(e instanceof HTMLElement)) return !1;
	let n = t?.key;
	if (n === " " && !t.shiftKey && e.hasAttribute(D)) return !1;
	if (e instanceof HTMLInputElement && k.test(e.type || "text") || e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable) return !0;
	let r = (e.getAttribute("role") ?? M[e.localName]) || (e instanceof HTMLInputElement ? e.type === "range" ? "slider" : F.test(e.type) ? "button" : e.type : e instanceof HTMLButtonElement || e.localName === "summary" ? "button" : e.matches("a[href], area[href]") ? "link" : "");
	return A.has(r) ? !0 : n === " " && ee.has(r) || n === "Enter" && P.has(r) ? z(e) : n === " " && (r === "slider" || r === "separator") ? e.hasAttribute(O) : j.has(r) && (r !== "separator" || e.tabIndex >= 0) && (n === void 0 || N.has(n));
}
function V(e) {
	return e.type === "keydown" && R(e), B(e.composedPath()[0], e);
}
function H(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = e.composedPath()[0];
	if (t instanceof Element && t.hasAttribute("data-bk-records-keys")) return;
	let n = /* @__PURE__ */ new Set();
	for (let t of l.values()) b(e, t.keys) && n.add(t.id);
	if (!n.size) return;
	let r = e.composedPath(), i = r.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), a = B(r[0], e);
	for (let t = c.length - 1; t >= 0; t--) {
		let r = c[t];
		if (!r || !n.has(r.id)) continue;
		let o = l.get(r.id);
		if ((!i || o?.global) && (!a || o?.global || o?.fields) && r.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function U(e, t) {
	return d(e, t);
}
function W() {
	return globalThis.document?.documentElement.lang || "en";
}
var G = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, K = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, q = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function J(e) {
	return l.get(e)?.keys ?? e;
}
function Y(e, t = {}) {
	let n = J(e);
	if (!n) return [];
	let r = t.apple ?? s(), i = t.locale ?? W(), a = y(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(U(i, "keyCtrl")), a.alt && o.push(U(i, "keyAlt")), a.shift && o.push(U(i, "keyShift")), a.meta && o.push(U(i, "keyMeta"))), a.key && o.push(function(e, t, n) {
		return G[e] ? G[e] : t && K[e] ? K[e] : q[e] ? U(n, q[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
	}(a.key, r, i)), o;
}
function X(e, t = {}) {
	let n = t.apple ?? s();
	return Y(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function Z(e, t = {}) {
	let n = t.apple ?? s();
	if (!n) return Y(e, t).join(" ");
	let r = t.locale ?? W(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = J(e), o = y(a, n), d = G[o.key] ? o.key.replace("Arrow", "") : q[o.key] ? U(r, q[o.key]) : o.key;
	return [...Y(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => U(r, i[e] ?? e)), d].join(" ");
}
function Q(e) {
	let t = J(e);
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
function te(e, t, n = {}) {
	let r = t ? X(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function ne(e) {
	if ($(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in h && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function $(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
export { r as _, X as a, n as b, s as c, ne as d, T as f, y as g, m as h, Y as i, V as l, w as m, Q as n, p as o, b as p, Z as r, f as s, E as t, $ as u, t as v, te as y };
