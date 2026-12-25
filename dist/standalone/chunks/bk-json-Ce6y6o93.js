import "./directive-CwRgozUW.js";
import "./directive-helpers-D1DWc3JQ.js";
import "./tokens-ddP0ebZQ.js";
import "./shortcuts-YgZS8YMW.js";
import "./intl-B_XMJ9rF.js";
import "./if-defined-Jy3ojgpy.js";
import "./link--LWXu_Hm.js";
import "./loading-Dq5VQUWD.js";
import "./slots-BVo3O-Mr.js";
import "./anchor-C2IuVVOp.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-CV9Kr1gS.js";
import "./../bk-spinner.js";
import "./resolve-length-HQYLQhYW.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import "./style-map-BYZZXTL2.js";
import "./drag-PeKtBzQF.js";
import "./state-CaskPMOf.js";
import "./typeahead-CTUSPo-a.js";
import "./virtual-D4NrKrUg.js";
import "./field-DvN_kc6t.js";
import "./form-control-8bjDarmA.js";
import "./toggle-control-zxBeukBO.js";
import "./chevron-right-C5EFg70Y.js";
import "./remove-DYF_4AwL.js";
import "./../bk-skeleton.js";
import { a, n as o, t as f, u } from "./lit-CE6ENMV5.js";
import { t as i } from "./repeat-DbhVnEkP.js";
import { c as e, l as t, t as s } from "./i18n-PfFKELlG.js";
import { t as c } from "./announcer-ChnNRclB.js";
import { t as l } from "./clipboard-C1puzBGv.js";
import { a as k, i as d, t as n } from "./define-WfZfIn-y.js";
import { o as p } from "./format-BNlDjox6.js";
import { n as m } from "./events-CslF_ewR.js";
import { o as h, r as g, t as _ } from "./markdown-B3jHqi0p.js";
import { t as v } from "./late-DEhj91CR.js";
import { n as y } from "./scroll-CM_RS1CY.js";
import { t as b } from "./styles-BFPFCrrC.js";
import "../bk-button.js";
import "../bk-code.js";
import "../bk-tree.js";
import "../bk-tree-item.js";
import "./account-tree-Cq33kirM.js";
import "./check-CGQetfNS.js";
import "./code-CMR2uJAM.js";
import "./copy-BSHL7J1P.js";
import "./error-CTe8j4Kh.js";
var x = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y, S = [
	["true", "boolean"],
	["false", "boolean"],
	["null", "null"]
], C = [];
function w(e) {
	let t = 0, n = () => {
		throw SyntaxError(`Unexpected ${t < e.length ? `character at position ${t}` : "end of the JSON text"}`);
	}, r = () => {
		for (; t < e.length; t++) {
			let n = e.charCodeAt(t);
			if (n !== 32 && n !== 10 && n !== 13 && n !== 9) return;
		}
	}, i = () => {
		e[t] !== "\"" && n();
		let r = t++, i = !1;
		for (; t < e.length; t++) {
			let a = e.charCodeAt(t);
			if (a === 34) return t++, i ? JSON.parse(e.slice(r, t)) : e.slice(r + 1, t - 1);
			a === 92 ? (i = !0, t++) : a < 32 && n();
		}
		return n();
	}, a = (o, s, c) => {
		if (c > 200) throw SyntaxError("The JSON text is too deep");
		let l = e[t];
		if (l === "{" || l === "[") {
			let k = l === "{", d = k ? "}" : "]", f = [], p = {
				type: k ? "object" : "array",
				key: o,
				parent: s,
				children: f,
				text: ""
			};
			if (t++, r(), e[t] === d) return t++, p;
			for (;;) {
				r();
				let o = f.length;
				k && (o = i(), r(), e[t++] !== ":" && (t--, n()), r()), f.push(a(o, p, c + 1)), r();
				let s = e[t];
				if (s !== "," && s !== d && n(), t++, s === d) return p;
			}
		}
		if (l === "\"") return {
			type: "string",
			key: o,
			parent: s,
			children: C,
			text: i()
		};
		for (let [n, r] of S) if (e.startsWith(n, t)) return t += n.length, {
			type: r,
			key: o,
			parent: s,
			children: C,
			text: n
		};
		x.lastIndex = t;
		let k = x.exec(e)?.[0];
		return k ? (t += k.length, {
			type: "number",
			key: o,
			parent: s,
			children: C,
			text: k
		}) : n();
	};
	r();
	let o = a(void 0, void 0, 0);
	return r(), t < e.length && n(), o;
}
function T(e, t) {
	if (e !== void 0) try {
		t = JSON.stringify(e) ?? String(e);
	} catch (e) {
		return String(e);
	}
	try {
		return w(t);
	} catch {
		return t;
	}
}
var E = (e) => e.type === "object" || e.type === "array";
function D(e) {
	let t = "";
	for (let n = e; n?.parent; n = n.parent) t = `/${String(n.key).replace(/~/g, "~0").replace(/\//g, "~1")}${t}`;
	return t;
}
function O(e, t) {
	if (t === "") return e;
	if (t[0] !== "/") return;
	let n = e;
	for (let e of t.slice(1).split("/")) {
		if (!n) return;
		let t = e.replace(/~1/g, "/").replace(/~0/g, "~");
		n = n.type === "array" ? /^(?:0|[1-9]\d*)$/.test(t) ? n.children[Number(t)] : void 0 : n.children.findLast((e) => e.key === t);
	}
	return n;
}
function r(e) {
	let t = [];
	for (let n = e; n; n = n.parent) t.unshift(n);
	return t;
}
var A = (e) => JSON.parse(M(e, 0));
function j(e, t, n, r) {
	if (!E(e)) {
		e.type === "string" ? r(JSON.stringify(e.text), "string") : r(e.text, e.type === "number" ? "number" : "literal");
		return;
	}
	let i = e.type === "object";
	if (!e.children.length) {
		r(i ? "{}" : "[]");
		return;
	}
	let a = n + " ".repeat(t), o = t ? "\n" : "";
	r(i ? "{" : "["), e.children.forEach((e, n) => {
		r(`${n ? "," : ""}${o}${t ? a : ""}`), i && (r(JSON.stringify(e.key), "attr"), r(t ? ": " : ":")), j(e, t, a, r);
	}), r(`${o}${t ? n : ""}${i ? "}" : "]"}`);
}
function M(e, t = 2) {
	let n = [];
	return j(e, t, "", (e) => n.push(e)), n.join("");
}
function N(e, t = 2) {
	let n = [];
	return j(e, t, "", (e, t) => n.push(t ? `<span class="hljs-${t}">${g(e)}</span>` : g(e))), n.join("");
}
var P = (e) => e.type === "string" ? e.text : M(e), F = (e, t) => {
	let n = e.length > t, r = n ? e.slice(0, t).replace(/[\ud800-\udbff]$/, "") : e;
	return `${JSON.stringify(r).slice(1, -1)}${n ? "…" : ""}`;
};
function I(e, t = 200, n = 0) {
	if (e.type === "string") return `"${F(e.text, n ? 24 : t)}"`;
	if (!E(e)) return e.text;
	let r = e.type === "object";
	if (!e.children.length) return r ? "{}" : "[]";
	if (n) return r ? "{…}" : "[…]";
	let i = e.children.slice(0, 4).map((e) => `${r ? `${F(String(e.key), 24)}: ` : ""}${I(e, t, 1)}`);
	return e.children.length > i.length && i.push("…"), r ? `{ ${i.join(", ")} }` : `[${i.join(", ")}]`;
}
// dist/internal/json-text.js
var L = (e) => /^https?:\/\/[^\s<>"]+$/i.test(e) && URL.canParse(e);
function R(e) {
	if (/^\s*[[{]/.test(e)) try {
		return w(e);
	} catch {}
}
var z = (e) => /^#{1,6} \S/m.test(e) || /^ {0,3}(?:```|~~~)/m.test(e) || /^ {0,3}(?:[-*+]|\d+\.) \S.*\n(?:.*\n)*? {0,3}(?:[-*+]|\d+\.) \S/m.test(e) || /^\|?.+\|.+\n\|?[ :|-]*-[ :|-]*$/m.test(e) || /\*\*\S(?:[^*\n]*\S)?\*\*/.test(e) || /\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/.test(e), B = /* @__PURE__ */ new WeakMap();
function V(e) {
	let t = B.get(e);
	if (t === void 0) {
		let n = e.type === "string" ? R(e.text) : void 0;
		t = n ? { json: n } : e.type === "string" && z(e.text) ? { html: function(e) {
			let t = e.replace(/\r\n?/g, "\n").split("\n"), n = [], r = [], i = () => {
				r.some((e) => e.trim()) && n.push(H(r.join("\n"))), r = [];
			};
			for (let e = 0; e < t.length; e++) {
				let a = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/.exec(t[e]);
				if (a) {
					i();
					let r = [];
					for (e++; e < t.length && (!t[e].trim().startsWith(a[1]) || t[e].trim().replace(/[`~]/g, "")); e++) r.push(t[e]);
					n.push(`<pre><code${a[2] ? ` class="language-${g(a[2])}"` : ""}>${g(r.join("\n"))}</code></pre>`);
				} else if (t[e].includes("|") && W(t[e + 1])) {
					i();
					let r = U(t[e]), a = "";
					for (e += 2; e < t.length && t[e].includes("|"); e++) {
						let n = U(t[e]);
						a += `<tr>${r.map((e, t) => `<td>${n[t] ?? ""}</td>`).join("")}</tr>`;
					}
					e--, n.push(`<table><thead><tr>${r.map((e) => `<th>${e}</th>`).join("")}</tr></thead><tbody>${a}</tbody></table>`);
				} else r.push(t[e]);
			}
			return i(), n.join("");
		}(e.text) } : null, B.set(e, t);
	}
	return t ?? void 0;
}
function H(e) {
	let t = document.createElement("template");
	t.innerHTML = h(_(e));
	for (let e of t.content.querySelectorAll("a")) L(e.getAttribute("href") ?? "") ? e.rel = "noopener noreferrer nofollow" : e.replaceWith(...e.childNodes);
	return t.innerHTML;
}
var U = (e) => e.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((e) => H(e.replace(/\\\|/g, "|").trim()).replace(/^<p>|<\/p>$/g, "")), W = (e) => !!e && e.includes("|") && /^\s*\|?(?:\s*:?-+:?\s*\|?)+\s*$/.test(e), G = 12;
function K(e) {
	if (e.type !== "array" || e.children.length < 2) return;
	let t = /* @__PURE__ */ new Map();
	for (let n of e.children) {
		if (n.type !== "object" || !n.children.length) return;
		for (let e of new Set(n.children.map((e) => String(e.key)))) t.set(e, (t.get(e) ?? 0) + 1);
		if (t.size > G) return;
	}
	return [...t.values()].filter((t) => t * 2 >= e.children.length).length * 2 >= t.size ? [...t.keys()] : void 0;
}
var q = (e, t) => e.children.every((e) => e.children.every((e) => e.key !== t || e.type === "number" || e.type === "null")) && e.children.some((e) => e.children.some((e) => e.key === t && e.type === "number")), J = (e, t) => E(e) ? e.children.findLast((e) => e.key === t) : void 0, Y = 200, X = class {
	root;
	open = /* @__PURE__ */ new Set();
	selected;
	query = "";
	matches = [];
	current = -1;
	filtering = !1;
	limits = /* @__PURE__ */ new Map();
	kept = /* @__PURE__ */ new Set();
	constructor(e) {
		this.root = e;
	}
	get top() {
		return this.root.children.length ? this.root.children : [this.root];
	}
	get match() {
		return this.matches[this.current];
	}
	get onlyMatches() {
		return this.filtering;
	}
	set onlyMatches(e) {
		this.filtering = e, this.openMatches();
	}
	openLevels(e = 1e400) {
		this.open.clear(), this.limits.clear();
		let t = this.top, n = Math.min(t.length, 100);
		for (let r = 1; r < e && t.length; r++) {
			let e = [];
			for (let r of t) {
				if (!r.children.length) continue;
				let t = Math.min(r.children.length, 100);
				if (n + t > 1e3) return;
				n += t, this.open.add(r), e.push(...r.children.slice(0, 100));
			}
			t = e;
		}
	}
	toggle(e, t) {
		t ? this.open.add(e) : this.open.delete(e);
	}
	rows(e) {
		let t = e ? e.children : this.top, n = this.filtering && this.query ? t.filter((e) => this.kept.has(e)) : t, r = this.limits.get(e ?? this.root) ?? 100;
		return {
			nodes: n.length > r ? n.slice(0, r) : n,
			more: Math.max(0, n.length - r)
		};
	}
	showMore(e) {
		let t = e ?? this.root;
		this.limits.set(t, (this.limits.get(t) ?? 100) + 100);
	}
	reveal(e) {
		for (let t = e; t?.parent; t = t.parent) {
			let e = t.parent;
			e.parent && this.open.add(e);
			let n = e.children.indexOf(t);
			n >= (this.limits.get(e) ?? 100) && this.limits.set(e, Math.ceil((n + 1) / 100) * 100);
		}
	}
	search(e) {
		this.query = e.toLowerCase();
		let t = [], n = (e) => {
			(typeof e.key == "string" && e.key.toLowerCase().includes(this.query) || !E(e) && e.text.toLowerCase().includes(this.query)) && t.push(e), e.children.forEach(n);
		};
		this.query && n(this.root), this.matches = t, this.current = -1, this.kept.clear();
		let r = (e) => {
			(!this.kept.has(e) || E(e)) && (this.kept.add(e), e.children.forEach(r));
		};
		for (let e of t) {
			for (let t = e.parent; t && !this.kept.has(t); t = t.parent) this.kept.add(t);
			r(e);
		}
		this.openMatches();
	}
	step(e) {
		let t = this.matches.length;
		if (t) return this.current = this.current < 0 ? e > 0 ? 0 : t - 1 : (this.current + e + t) % t, this.reveal(this.matches[this.current]), this.match;
	}
	openMatches() {
		if (this.filtering && this.query) for (let e of this.matches.slice(0, Y)) for (let t = e.parent; t?.parent; t = t.parent) this.open.add(t);
	}
}, 
// dist/internal/late/bk-json.js
Z = { "bk-prose": () => import("../bk-prose.js") };
// dist/i18n/parts/load/components/bk-json.js
t("en", "components/bk-json", {
	copied: "Copied",
	copy: "Copy",
	copyFailed: "Cannot copy.",
	jsonCopyPath: "Copy path",
	jsonCopyValue: "Copy value",
	jsonEntries: {
		by: "n",
		one: "{count} entry",
		other: "{count} entries"
	},
	jsonInvalid: "Not valid JSON",
	jsonItems: {
		by: "n",
		one: "{count} item",
		other: "{count} items"
	},
	jsonShowMore: "Show {count} more",
	jsonShowText: "Show as text",
	more: "More"
}), e("components/bk-json", { de: () => import("./bk-json-DXz6rzkG.js") });
// dist/components/bk-json.js
var Q = 80, ee = 24, $ = class extends f {
	static properties = {
		value: { attribute: !1 },
		variant: {
			reflect: !0,
			useDefault: !0
		},
		depth: { type: Number },
		path: {},
		copyable: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		view: { attribute: !1 },
		source: { state: !0 }
	};
	i18n = new s(this);
	clip = new l(this, void 0, (e, t) => m(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	rowClip = new l(this, void 0, (e, t) => m(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	plain = /* @__PURE__ */ new Set();
	prose = new v(Z, "bk-prose");
	late;
	rowPart = "value";
	observer = k(() => this.readText());
	state;
	invalid = "";
	target;
	constructor() {
		super(), this.variant = "block", this.depth = 2, this.copyable = !1, this.source = "", this.addEventListener("copy", this.onCopy);
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		}), this.readText();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.late, e;
	}
	readText() {
		this.source = (d(this)?.textContent ?? "").trim();
	}
	static styles = [b, u`
    :host { display: block; min-width: 0; }
    .base {
      display: flex; align-items: flex-start; gap: var(--bk-space-1);
      font-family: var(--bk-font-mono); font-size: var(--bk-json-font-size, var(--bk-text-sm));
    }
    :host(:is([variant="block"], :not([variant]))) .base {
      padding: var(--bk-json-padding, var(--bk-space-1));
      background: var(--bk-json-bg, var(--bk-code-bg, var(--bk-layer-sunken-bg)));
      border: var(--bk-border-width) solid var(--bk-json-border, var(--bk-code-border, var(--bk-line)));
      border-radius: var(--bk-json-radius, var(--bk-code-radius, var(--bk-radius-md)));
    }
    .scroll { flex: 1; min-inline-size: 0; overflow: auto; max-block-size: var(--bk-json-max-height, none); }
    .copy { flex: none; }
    /* Long keys in deep levels make the tree wider than the block: the block scrolls, and no key is cut. */
    bk-tree {
      min-inline-size: min-content; --bk-tree-item-height: var(--bk-json-row-height, var(--bk-target-min));
      --bk-tree-item-font-family: var(--bk-font-mono); --bk-tree-item-font-size: var(--bk-json-font-size, var(--bk-text-sm));
      --bk-tree-item-selected-font-weight: var(--bk-weight-regular);
    }
    bk-tree-item::part(label) { display: none; }
    .line { flex: 1; display: flex; align-items: baseline; gap: var(--bk-space-2); min-inline-size: 0; white-space: pre; }
    .key { flex: none; color: var(--bk-json-key-fg, var(--bk-text)); }
    .key.index { color: var(--bk-json-index-fg, var(--bk-text-muted)); }
    /* The size 0 with a minimum: the text of a value does not widen the tree. */
    .value { flex: 1; inline-size: 0; min-inline-size: 4ch; overflow: hidden; text-overflow: ellipsis; }
    .value.open { min-inline-size: 0; }
    .string { color: var(--bk-json-string-fg, var(--bk-code-token-string, var(--bk-success-text))); }
    .number { color: var(--bk-json-number-fg, var(--bk-code-token-number, var(--bk-warning-text))); }
    .boolean, .null { color: var(--bk-json-literal-fg, var(--bk-code-token-keyword, var(--bk-accent-text))); }
    .object, .array { color: var(--bk-json-muted-fg, var(--bk-text-muted)); }
    .count { flex: none; color: var(--bk-json-muted-fg, var(--bk-text-muted)); font-family: var(--bk-font); font-size: var(--bk-text-xs); }
    /* The colours of a selected row can be a strong fill: its text has the colour of the row. */
    bk-tree-item[selected] > .line :is(.key, .value, .count) { color: inherit; }
    .text {
      flex: 1; inline-size: 0; min-inline-size: var(--bk-measure-min); white-space: pre-wrap; overflow-wrap: anywhere; line-height: var(--bk-line-height-body);
      color: var(--bk-json-string-fg, var(--bk-code-token-string, var(--bk-success-text))); user-select: text; cursor: auto;
    }
    /* A readable form: the text of a page, or a tree of its own. */
    .text.readable { font-family: var(--bk-font); color: var(--bk-text); white-space: normal; padding-block: var(--bk-space-1); }
    /* The first column of the inner tree starts below the key of the text. */
    .text > bk-json { margin-inline-start: calc(-1 * (var(--bk-icon-sm) + var(--bk-row-pad-inline))); }
    bk-prose:not(:defined) { display: none; }
    /* The user reads and selects in the text: its row does not react to the pointer. */
    .full { --bk-tree-item-hover-bg: transparent; --bk-tree-item-pressed-bg: transparent; }
    /* The buttons are higher than a row: they use the space of the padding, so a selected row keeps its height. */
    .actions { display: flex; gap: var(--bk-space-0); margin-block: calc(-1 * var(--bk-space-1)); }
    mark { background: var(--bk-json-mark-bg, var(--bk-accent-soft)); color: var(--bk-json-mark-fg, var(--bk-accent-text)); border-radius: var(--bk-radius-xs); }
    .current mark { outline: var(--bk-border-width) solid currentColor; }
    pre { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; font: inherit; }
    @media (forced-colors: active) {
      .base { border-color: CanvasText; }
      mark { background: Mark; color: MarkText; forced-color-adjust: none; }
    }
  `];
	willUpdate(e) {
		let t = !this.view;
		if (e.has("view") && this.view && (this.state = this.view), t && (e.has("value") || e.has("source") || e.has("view")) && this.read(), t && e.has("depth") && !e.has("value") && !e.has("source") && this.state?.openLevels(this.depth), t && this.state && (e.has("path") || !this.state.selected)) {
			let e = this.path === void 0 ? void 0 : O(this.state.root, this.path);
			e !== this.state.selected && (this.state.selected = e, e && this.show(e));
		}
	}
	read() {
		let e = T(this.value, this.source);
		this.state = typeof e == "string" ? void 0 : new X(e), this.state?.openLevels(this.depth), this.invalid = typeof e == "string" ? e : "";
	}
	updated() {
		let e = this.target;
		if (!e) return;
		this.target = void 0;
		let t = [...this.renderRoot.querySelectorAll("bk-tree-item")].find((t) => t.row?.kind === "value" && t.row.node === e)?.querySelector(".line");
		t && requestAnimationFrame(() => y(t, this.view ? this.getRootNode().host : this));
	}
	show(e) {
		this.state?.reveal(e), this.target = e, this.requestUpdate();
	}
	expandAll() {
		this.state?.openLevels(), this.requestUpdate();
	}
	collapseAll() {
		this.state?.openLevels(1), this.requestUpdate();
	}
	async copy() {
		await this.clip.copy(this.state ? M(this.state.root) : this.invalid), this.clip.copied && c(this.i18n.t("copied"), { source: this });
	}
	focus(e) {
		this.renderRoot.querySelector("bk-tree")?.focus(e);
	}
	async copyPart(e, t, n) {
		e.stopPropagation(), this.rowPart = t, await this.rowClip.copy(n) && c(this.i18n.t("copied"), { source: this });
	}
	onCopy = (e) => {
		let t = e.composedPath().find((e) => e instanceof Element && e.localName === "bk-tree-item")?.row;
		e.defaultPrevented || !t || t.kind === "more" || String(getSelection() ?? "") || (e.clipboardData?.setData("text/plain", P(t.node)), e.preventDefault(), c(this.i18n.t("copied"), { source: this }));
	};
	onSelect = (e) => {
		e.stopPropagation(), e.preventDefault();
		let { row: t } = e.detail.item;
		if (t?.kind === "more" && (this.state?.showMore(t.node), this.requestUpdate()), t?.kind !== "value" || !this.state) return;
		let { node: n } = t;
		m(this, "select", {
			path: D(n),
			value: A(n)
		}, !0) && (this.state.selected = n, this.view || (this.path = D(n)), this.requestUpdate());
	};
	onToggle = (e) => {
		let t = e.target.row;
		t && (this.state?.toggle(t.node, e.newState === "open"), this.requestUpdate());
	};
	marked(e) {
		let t = this.state?.query;
		if (!t) return e;
		let n = e.toLowerCase();
		if (n.length !== e.length) return e;
		let r = [], i = 0;
		for (let o = n.indexOf(t); o >= 0; o = n.indexOf(t, i)) r.push(e.slice(i, o), a`<mark>${e.slice(o, o + t.length)}</mark>`), i = o + t.length;
		return r.length ? [...r, e.slice(i)] : e;
	}
	preview(e) {
		if (E(e)) return I(e);
		let t = this.state?.query, n = t ? e.text.toLowerCase().indexOf(t) : -1;
		return n <= Q || e.type !== "string" ? this.marked(I(e)) : this.marked(`"…${I({
			...e,
			text: e.text.slice(n - ee, n + 160)
		}).slice(1)}`);
	}
	renderNode(e, t) {
		let n = E(e), r = !this.view && e.type === "string" && (e.text.length > Q || e.text.includes("\n") || !!R(e.text)), i = n ? e.children.length > 0 && e !== t.root : r, s = i && t.open.has(e), c = t.selected === e, l = typeof e.key == "number", k = e.children.length, d = n ? this.i18n.t(e.type === "object" ? "jsonEntries" : "jsonItems", {
			n: k,
			count: p(k, { locale: this.i18n.locale })
		}) : "", f = String(e.key ?? "");
		return a`<bk-tree-item label=${f} .row=${{
			kind: "value",
			node: e
		}} .hasChildren=${i} .expanded=${s} .selected=${c} @toggle=${this.onToggle}>
      <span slot="start" class="line ${t.match === e ? "current" : ""}">
        ${e.key === void 0 ? o : a`<span class="key ${l ? "index" : ""}" part="key">${l ? f : this.marked(f)}:</span>`}
        <span class="value ${e.type} ${s && n ? "open" : ""}" part="value">${s && n ? o : this.preview(e)}</span>
        ${n ? a`<span class="count">${d}</span>` : o}
      </span>
      ${c && !this.view ? a`<span slot="end" class="actions">${s && r && V(e) ? this.renderPlain(e) : o}${this.renderCopyPart("value", "copy", P(e))}${this.renderCopyPart("path", "account-tree", D(e))}</span>` : o}
      ${s ? n ? this.renderRows(t, e) : a`<bk-tree-item label=${f} class="full" .row=${{
			kind: "text",
			node: e
		}}>${this.renderText(e)}</bk-tree-item>` : o}
    </bk-tree-item>`;
	}
	renderCopyPart(e, t, n) {
		let r = this.rowClip.copied && this.rowPart === e;
		return a`<bk-button size="sm" variant="ghost" icon=${r ? "check" : t} label=${this.i18n.t(r ? "copied" : e === "value" ? "jsonCopyValue" : "jsonCopyPath")}
      @click=${(t) => this.copyPart(t, e, n)}></bk-button>`;
	}
	renderPlain(e) {
		let t = this.plain.has(e);
		return a`<bk-button size="sm" variant="ghost" icon="code" label=${this.i18n.t("jsonShowText")} .pressed=${t} @click=${(n) => {
			n.stopPropagation(), t ? this.plain.delete(e) : this.plain.add(e), this.requestUpdate();
		}}></bk-button>`;
	}
	renderText(e) {
		let t = this.plain.has(e) ? void 0 : V(e);
		t?.html !== void 0 && (this.late = this.prose.start());
		let n = (e) => e.stopPropagation();
		return a`<div slot="start" class="text ${t ? "readable" : ""}" part="text" @click=${n}>${t?.json ? a`<bk-json variant="plain" .textContent=${e.text} @select=${n}></bk-json>` : t ? a`<bk-prose .html=${t.html ?? ""}></bk-prose>` : e.text}</div>`;
	}
	renderRows(e, t) {
		let { nodes: n, more: r } = e.rows(t), s = r ? this.i18n.t("jsonShowMore", { count: Math.min(r, 100) }) : "";
		return a`${i(n, (e) => e, (t) => this.renderNode(t, e))}${r ? a`<bk-tree-item class="more" label=${s} .row=${{
			kind: "more",
			node: t ?? e.root
		}}><span slot="start">${s}</span></bk-tree-item>` : o}`;
	}
	render() {
		let e = this.state;
		if (!e) return this.invalid ? a`<bk-code part="base" variant=${this.variant} verbatim wrap ?copyable=${this.copyable} language=${this.i18n.t("jsonInvalid")} .textContent=${this.invalid}></bk-code>` : o;
		let { copied: t, failed: n } = this.clip;
		return a`<div class="base" part="base">
      <div class="scroll"><bk-tree part="tree" aria-label=${this.label || "JSON"} translate="no" dir="ltr" @select=${this.onSelect}>${this.renderRows(e)}</bk-tree></div>
      ${this.copyable ? a`<bk-button class="copy" part="copy" size="sm" variant="ghost" tone=${n ? "danger" : "neutral"} icon=${n ? "error" : t ? "check" : "copy"}
            label=${this.i18n.t(n ? "copyFailed" : t ? "copied" : "copy")} @click=${() => this.copy()}></bk-button>` : o}
    </div>`;
	}
};
n("bk-json", $);
export { A as _, L as a, P as c, O as d, D as f, N as g, M as h, q as i, E as l, T as m, X as n, V as o, I as p, J as r, K as s, $ as t, r as u };
