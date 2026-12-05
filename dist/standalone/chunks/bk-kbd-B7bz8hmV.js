import { a as e, n as t, t as n, u as r } from "./lit-D8x-qXgH.js";
import { t as i } from "./define-CzVPD4Zi.js";
import { a, t as o } from "./i18n-CNsBRNPu.js";
import { t as s, x as c } from "./styles-DwSR-9a3.js";
// dist/shortcuts.js
var l = /* @__PURE__ */ new Map(), u = [], d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Map(), p;
function m() {
	if (p !== void 0) return p;
	let e = globalThis.navigator;
	return e ? /mac|iphone|ipad|ipod/i.test(e.userAgentData?.platform || e.platform || e.userAgent || "") : !1;
}
function h(e) {
	p = e === "auto" ? void 0 : e === "apple", _();
}
function g(e) {
	return d.add(e), () => d.delete(e);
}
function _() {
	d.forEach((e) => e());
}
function v(e) {
	for (let t of e) l.set(t.id, { ...t });
	return _(), () => {
		for (let t of e) l.get(t.id)?.keys === t.keys && l.delete(t.id);
		_();
	};
}
function y() {
	return [...l.values()];
}
function b(e) {
	return l.get(e);
}
function x(e, t) {
	!u.length && typeof window < "u" && window.addEventListener("keydown", k, !0);
	let n = {
		id: e,
		run: t
	};
	return u.push(n), () => {
		let e = u.indexOf(n);
		e < 0 || (u.splice(e, 1), !u.length && typeof window < "u" && window.removeEventListener("keydown", k, !0));
	};
}
var S = {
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
}, C = {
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
function w(e, t = m()) {
	let n = `${t}|${e}`, r = f.get(n);
	if (r) return r;
	let i = e.trim().replace(/\+\+$/, "+plus").split("+").map((e) => e.trim()).filter(Boolean), a = i.pop() ?? "", o = {
		ctrl: !1,
		meta: !1,
		alt: !1,
		shift: !1,
		key: ""
	};
	for (let e of i) {
		let n = e.toLowerCase();
		n === "mod" ? t ? o.meta = !0 : o.ctrl = !0 : n === "ctrl" || n === "control" ? o.ctrl = !0 : n === "meta" || n === "cmd" || n === "command" || n === "super" || n === "win" ? o.meta = !0 : n === "alt" || n === "option" || n === "opt" ? o.alt = !0 : n === "shift" && (o.shift = !0);
	}
	return o.key = S[a.toLowerCase()] ?? (/^f\d{1,2}$/i.test(a) || a.length === 1 ? a.toUpperCase() : a), f.set(n, o), o;
}
function T(e) {
	return /^[A-Z]$/.test(e) ? `Key${e}` : /^\d$/.test(e) ? `Digit${e}` : e === "+" ? "Equal" : C[e] ?? e;
}
function E(e, t) {
	let n = w(t);
	if (e.ctrlKey !== n.ctrl || e.metaKey !== n.meta || e.altKey !== n.alt) return !1;
	let r = T(n.key);
	return e.code && e.code !== "Unidentified" ? e.code === r && e.shiftKey === n.shift || n.key.length === 1 && !/^[A-Z0-9]$/.test(n.key) && e.key === n.key && (!n.shift || e.shiftKey) : e.shiftKey !== n.shift && (n.key.length !== 1 || /^[A-Z0-9]$/.test(n.key)) ? !1 : (e.key === " " ? "Space" : e.key.length === 1 ? e.key.toUpperCase() : e.key) === n.key;
}
var D = /^(text|search|email|url|tel|password|number|date|datetime-local|month|week|time)$/i;
function O(e) {
	return e instanceof HTMLElement ? e instanceof HTMLInputElement ? D.test(e.type || "text") : e instanceof HTMLTextAreaElement || e instanceof HTMLSelectElement || e.isContentEditable : !1;
}
function k(e) {
	if (e.repeat || e.isComposing || e.defaultPrevented) return;
	let t = /* @__PURE__ */ new Set();
	for (let n of l.values()) E(e, n.keys) && t.add(n.id);
	if (!t.size) return;
	let n = e.composedPath(), r = n.some((e) => e instanceof Element && e.hasAttribute("data-own-keys")), i = O(n[0]);
	for (let n = u.length - 1; n >= 0; n--) {
		let a = u[n];
		if (!a || !t.has(a.id)) continue;
		let o = l.get(a.id);
		if ((!r || o?.global) && (!i || o?.global || o?.fields) && a.run(e) !== !1) {
			e.preventDefault(), e.stopPropagation();
			return;
		}
	}
}
function A(e, t) {
	return a(e, t);
}
function j() {
	return globalThis.document?.documentElement.lang || "en";
}
var M = {
	ArrowUp: "↑",
	ArrowDown: "↓",
	ArrowLeft: "←",
	ArrowRight: "→"
}, N = {
	Enter: "↩",
	Tab: "⇥",
	Backspace: "⌫",
	Delete: "⌦",
	PageUp: "⇞",
	PageDown: "⇟",
	Home: "↖",
	End: "↘"
}, P = {
	Enter: "keyEnter",
	Escape: "keyEscape",
	Space: "keySpace",
	Tab: "keyTab",
	Backspace: "keyBackspace",
	Delete: "keyDelete"
};
function F(e) {
	return l.get(e)?.keys ?? e;
}
function I(e, t, n) {
	return M[e] ? M[e] : t && N[e] ? N[e] : P[e] ? A(n, P[e]) : e === "PageUp" ? "PgUp" : e === "PageDown" ? "PgDn" : e;
}
function L(e, t = {}) {
	let n = F(e);
	if (!n) return [];
	let r = t.apple ?? m(), i = t.locale ?? j(), a = w(n, r), o = [];
	return r ? (a.ctrl && o.push("⌃"), a.alt && o.push("⌥"), a.shift && o.push("⇧"), a.meta && o.push("⌘")) : (a.ctrl && o.push(A(i, "keyCtrl")), a.alt && o.push(A(i, "keyAlt")), a.shift && o.push(A(i, "keyShift")), a.meta && o.push(A(i, "keyMeta"))), a.key && o.push(I(a.key, r, i)), o;
}
function R(e, t = {}) {
	let n = t.apple ?? m();
	return L(e, {
		...t,
		apple: n
	}).join(n ? "" : "+");
}
function z(e, t = {}) {
	let n = t.apple ?? m();
	if (!n) return L(e, t).join(" ");
	let r = t.locale ?? j(), i = {
		"⌃": "keyControl",
		"⌥": "keyOption",
		"⇧": "keyShift",
		"⌘": "keyCommand"
	}, a = F(e), o = w(a, n), s = M[o.key] ? o.key.replace("Arrow", "") : P[o.key] ? A(r, P[o.key]) : o.key;
	return [...L(a, {
		...t,
		apple: n
	}).slice(0, -1).map((e) => A(r, i[e] ?? e)), s].join(" ");
}
function B(e) {
	let t = F(e);
	if (!t) return "";
	let n = w(t), r = n.key === "Space" ? "Space" : n.key === "+" ? "Plus" : n.key;
	return [
		n.ctrl && "Control",
		n.alt && "Alt",
		n.shift && "Shift",
		n.meta && "Meta",
		r
	].filter(Boolean).join("+");
}
function V(e, t, n = {}) {
	let r = t ? R(t, n) : "";
	return r ? `${e} (${r})` : e;
}
function H(e) {
	if (U(e)) return !0;
	let t = e?.trim().toLowerCase() ?? "";
	return t in S && t.length > 1 && t !== "plus" || /^f([1-9]|1[0-9]|2[0-4])$/.test(t);
}
function U(e) {
	return !!e && /^\s*(mod|ctrl|control|cmd|command|meta|alt|option|opt|shift|super|win)\s*\+\s*\S/i.test(e);
}
// dist/components/bk-kbd.js
var W = class extends n {
	static properties = {
		keys: {},
		shortcut: {},
		size: {
			reflect: !0,
			useDefault: !0
		}
	};
	i18n = new o(this);
	internals = this.attachInternals();
	unsubscribe;
	constructor() {
		super(), this.size = "md";
	}
	connectedCallback() {
		super.connectedCallback(), this.unsubscribe = g(() => this.requestUpdate());
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unsubscribe?.();
	}
	static styles = [
		s,
		c,
		r`
    :host {
      display: inline-flex; align-items: center; vertical-align: middle; gap: var(--bk-kbd-gap, var(--bk-space-0));
      font-size: var(--bk-kbd-font-size, var(--bk-text-xs)); white-space: nowrap;
    }
    :host(:state(empty)) { display: none; }
    :host([size="sm"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-2xs)); }
    :host([size="lg"]) { font-size: var(--bk-kbd-font-size, var(--bk-text-sm)); }
    kbd {
      display: inline-grid; place-items: center; box-sizing: border-box;
      min-width: var(--bk-kbd-height, 1.75em); height: var(--bk-kbd-height, 1.75em); padding: 0 var(--bk-kbd-padding, var(--bk-space-1));
      font-family: var(--bk-kbd-font, var(--bk-font)); font-size: inherit; font-weight: var(--bk-kbd-font-weight, var(--bk-weight-medium));
      line-height: 1; color: var(--bk-kbd-fg, var(--bk-text-muted)); background: var(--bk-kbd-bg, var(--bk-surface-2));
      border: var(--bk-border-width) solid var(--bk-kbd-border, var(--bk-line-mid)); border-bottom-width: 2px;
      border-radius: var(--bk-kbd-radius, var(--bk-radius-xs));
    }
    .caps { display: contents; }
    @media (forced-colors: active) { kbd { border-color: CanvasText; } }
  `
	];
	get source() {
		let e = this.shortcut?.trim();
		return e ? b(e)?.keys ?? "" : (this.keys ?? "").trim();
	}
	willUpdate(e) {
		super.willUpdate(e), this.shortcut?.trim() && !this.source ? this.internals.states.add("empty") : this.internals.states.delete("empty");
	}
	render() {
		let n = this.source;
		if (!n && this.shortcut?.trim()) return t;
		if (!n) return e`<kbd part="key" translate="no"><slot></slot></kbd>`;
		let r = this.i18n.locale, i = L(n, { locale: r });
		return i.length ? e`<span class="caps" aria-hidden="true" translate="no">${i.map((t) => e`<kbd part="key">${t}</kbd>`)}</span><span
      class="sr-only">${z(n, { locale: r })}</span>` : t;
	}
};
i("bk-kbd", W);
export { g as _, R as a, m as c, E as d, x as f, V as g, h, L as i, U as l, v as m, B as n, b as o, w as p, z as r, y as s, W as t, H as u };
