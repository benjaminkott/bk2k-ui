import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./drag-DfZO4OpH.js";
import "./typeahead-CTUSPo-a.js";
import "./virtual-FZzlTFGF.js";
import "./toggle-control-CeOegglg.js";
import "./../bk-skeleton.js";
import { K as e, Q as t, Y as n, Z as r, _ as i, c as a, ct as m, it as s, t as c, tt as l } from "./base-s3v2ML2a.js";
import { t as y } from "./repeat-D851wR_X.js";
import { _, r as f } from "./state-C5jUTwtS.js";
import { t as p } from "./clipboard-BPSI4Y_K.js";
import { o } from "./format-CkjYRFng.js";
import { o as h, r as g, t as d } from "./markdown-B3jHqi0p.js";
import { D, u } from "./parts-Dij-JSZL.js";
import "./common-_JV9Pund.js";
import "../bk-code.js";
import "../bk-tree.js";
import "../bk-tree-item.js";
import "./icons-shared-p8-lX0Ir.js";
var b = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y, x = [
	["true", "boolean"],
	["false", "boolean"],
	["null", "null"]
], S = [];
function C(e) {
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
	}, a = (m, s, c) => {
		if (c > 200) throw SyntaxError("The JSON text is too deep");
		let l = e[t];
		if (l === "{" || l === "[") {
			let y = l === "{", _ = y ? "}" : "]", f = [], p = {
				type: y ? "object" : "array",
				key: m,
				parent: s,
				children: f,
				text: ""
			};
			if (t++, r(), e[t] === _) return t++, p;
			for (;;) {
				r();
				let m = f.length;
				y && (m = i(), r(), e[t++] !== ":" && (t--, n()), r()), f.push(a(m, p, c + 1)), r();
				let s = e[t];
				if (s !== "," && s !== _ && n(), t++, s === _) return p;
			}
		}
		if (l === "\"") return {
			type: "string",
			key: m,
			parent: s,
			children: S,
			text: i()
		};
		for (let [n, r] of x) if (e.startsWith(n, t)) return t += n.length, {
			type: r,
			key: m,
			parent: s,
			children: S,
			text: n
		};
		b.lastIndex = t;
		let y = b.exec(e)?.[0];
		return y ? (t += y.length, {
			type: "number",
			key: m,
			parent: s,
			children: S,
			text: y
		}) : n();
	};
	r();
	let m = a(void 0, void 0, 0);
	return r(), t < e.length && n(), m;
}
function w(e, t) {
	if (e !== void 0) try {
		t = JSON.stringify(e) ?? String(e);
	} catch (e) {
		return String(e);
	}
	try {
		return C(t);
	} catch {
		return t;
	}
}
var T = (e) => e.type === "object" || e.type === "array";
function E(e) {
	let t = "";
	for (let n = e; n?.parent; n = n.parent) t = `/${String(n.key).replace(/~/g, "~0").replace(/\//g, "~1")}${t}`;
	return t;
}
function v(e, t) {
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
function O(e) {
	let t = [];
	for (let n = e; n; n = n.parent) t.unshift(n);
	return t;
}
var k = (e) => JSON.parse(j(e, 0));
function A(e, t, n, r) {
	if (!T(e)) {
		e.type === "string" ? r(JSON.stringify(e.text), "string") : r(e.text, e.type === "number" ? "number" : "literal");
		return;
	}
	let i = e.type === "object";
	if (!e.children.length) {
		r(i ? "{}" : "[]");
		return;
	}
	let a = n + " ".repeat(t), m = t ? "\n" : "";
	r(i ? "{" : "["), e.children.forEach((e, n) => {
		r(`${n ? "," : ""}${m}${t ? a : ""}`), i && (r(JSON.stringify(e.key), "attr"), r(t ? ": " : ":")), A(e, t, a, r);
	}), r(`${m}${t ? n : ""}${i ? "}" : "]"}`);
}
function j(e, t = 2) {
	let n = [];
	return A(e, t, "", (e) => n.push(e)), n.join("");
}
function M(e, t = 2) {
	let n = [];
	return A(e, t, "", (e, t) => n.push(t ? `<span class="hljs-${t}">${g(e)}</span>` : g(e))), n.join("");
}
var N = (e) => e.type === "string" ? e.text : j(e), P = (e, t) => {
	let n = e.length > t, r = n ? e.slice(0, t).replace(/[\ud800-\udbff]$/, "") : e;
	return `${JSON.stringify(r).slice(1, -1)}${n ? "…" : ""}`;
};
function F(e, t = 200, n = 0) {
	if (e.type === "string") return `"${P(e.text, n ? 24 : t)}"`;
	if (!T(e)) return e.text;
	let r = e.type === "object";
	if (!e.children.length) return r ? "{}" : "[]";
	if (n) return r ? "{…}" : "[…]";
	let i = e.children.slice(0, 4).map((e) => `${r ? `${P(String(e.key), 24)}: ` : ""}${F(e, t, 1)}`);
	return e.children.length > i.length && i.push("…"), r ? `{ ${i.join(", ")} }` : `[${i.join(", ")}]`;
}
// dist/internal/json-text.js
var I = (e) => /^https?:\/\/[^\s<>"]+$/i.test(e) && URL.canParse(e);
function L(e) {
	if (/^\s*[[{]/.test(e)) try {
		return C(e);
	} catch {}
}
var R = (e) => /^#{1,6} \S/m.test(e) || /^ {0,3}(?:```|~~~)/m.test(e) || /^ {0,3}(?:[-*+]|\d+\.) \S.*\n(?:.*\n)*? {0,3}(?:[-*+]|\d+\.) \S/m.test(e) || /^\|?.+\|.+\n\|?[ :|-]*-[ :|-]*$/m.test(e) || /\*\*\S(?:[^*\n]*\S)?\*\*/.test(e) || /\[[^\]\n]+\]\(https?:\/\/[^)\s]+\)/.test(e), z = /* @__PURE__ */ new WeakMap();
function B(e) {
	let t = z.get(e);
	if (t === void 0) {
		let n = e.type === "string" ? L(e.text) : void 0;
		t = n ? { json: n } : e.type === "string" && R(e.text) ? { html: function(e) {
			let t = e.replace(/\r\n?/g, "\n").split("\n"), n = [], r = [], i = () => {
				r.some((e) => e.trim()) && n.push(V(r.join("\n"))), r = [];
			};
			for (let e = 0; e < t.length; e++) {
				let a = /^ {0,3}(`{3,}|~{3,})\s*([\w+#.-]*)/.exec(t[e]);
				if (a) {
					i();
					let r = [];
					for (e++; e < t.length && (!t[e].trim().startsWith(a[1]) || t[e].trim().replace(/[`~]/g, "")); e++) r.push(t[e]);
					n.push(`<pre><code${a[2] ? ` class="language-${g(a[2])}"` : ""}>${g(r.join("\n"))}</code></pre>`);
				} else if (t[e].includes("|") && U(t[e + 1])) {
					i();
					let r = H(t[e]), a = "";
					for (e += 2; e < t.length && t[e].includes("|"); e++) {
						let n = H(t[e]);
						a += `<tr>${r.map((e, t) => `<td>${n[t] ?? ""}</td>`).join("")}</tr>`;
					}
					e--, n.push(`<table><thead><tr>${r.map((e) => `<th>${e}</th>`).join("")}</tr></thead><tbody>${a}</tbody></table>`);
				} else r.push(t[e]);
			}
			return i(), n.join("");
		}(e.text) } : null, z.set(e, t);
	}
	return t ?? void 0;
}
function V(e) {
	let t = document.createElement("template");
	t.innerHTML = h(d(e));
	for (let e of t.content.querySelectorAll("a")) I(e.getAttribute("href") ?? "") ? e.rel = "noopener noreferrer nofollow" : e.replaceWith(...e.childNodes);
	return t.innerHTML;
}
var H = (e) => e.trim().replace(/^\||\|$/g, "").split(/(?<!\\)\|/).map((e) => V(e.replace(/\\\|/g, "|").trim()).replace(/^<p>|<\/p>$/g, "")), U = (e) => !!e && e.includes("|") && /^\s*\|?(?:\s*:?-+:?\s*\|?)+\s*$/.test(e), W = 12;
function G(e) {
	if (e.type !== "array" || e.children.length < 2) return;
	let t = /* @__PURE__ */ new Map();
	for (let n of e.children) {
		if (n.type !== "object" || !n.children.length) return;
		for (let e of new Set(n.children.map((e) => String(e.key)))) t.set(e, (t.get(e) ?? 0) + 1);
		if (t.size > W) return;
	}
	return [...t.values()].filter((t) => t * 2 >= e.children.length).length * 2 >= t.size ? [...t.keys()] : void 0;
}
var K = (e, t) => e.children.every((e) => e.children.every((e) => e.key !== t || e.type === "number" || e.type === "null")) && e.children.some((e) => e.children.some((e) => e.key === t && e.type === "number")), q = (e, t) => T(e) ? e.children.findLast((e) => e.key === t) : void 0, J = 200, Y = class {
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
			(typeof e.key == "string" && e.key.toLowerCase().includes(this.query) || !T(e) && e.text.toLowerCase().includes(this.query)) && t.push(e), e.children.forEach(n);
		};
		this.query && n(this.root), this.matches = t, this.current = -1, this.kept.clear();
		let r = (e) => {
			(!this.kept.has(e) || T(e)) && (this.kept.add(e), e.children.forEach(r));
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
		if (this.filtering && this.query) for (let e of this.matches.slice(0, J)) for (let t = e.parent; t?.parent; t = t.parent) this.open.add(t);
	}
}, 
// dist/internal/late/bk-json.js
X = { "bk-prose": () => import("../bk-prose.js") };
// dist/i18n/parts/en/components/bk-json.js
a("en", "components/bk-json", {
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
});
// dist/components/bk-json.js
var Z = 80, Q = 24, $ = class extends n {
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
	i18n = new c(this);
	clip = new p(this, void 0, (e, t) => _(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	rowClip = new p(this, void 0, (e, t) => _(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	plain = /* @__PURE__ */ new Set();
	prose = new u(X, "bk-prose");
	late;
	rowPart = "value";
	observer = t(() => this.readText());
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
	async settling() {
		await this.late;
	}
	readText() {
		this.source = (r(this)?.textContent ?? "").trim();
	}
	static styles = [i, m`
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
			let e = this.path === void 0 ? void 0 : v(this.state.root, this.path);
			e !== this.state.selected && (this.state.selected = e, e && this.show(e));
		}
	}
	read() {
		let e = w(this.value, this.source);
		this.state = typeof e == "string" ? void 0 : new Y(e), this.state?.openLevels(this.depth), this.invalid = typeof e == "string" ? e : "";
	}
	updated() {
		let e = this.target;
		if (!e) return;
		this.target = void 0;
		let t = [...this.renderRoot.querySelectorAll("bk-tree-item")].find((t) => t.row?.kind === "value" && t.row.node === e)?.querySelector(".line");
		t && requestAnimationFrame(() => D(t, this.view ? this.getRootNode().host : this));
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
		await this.clip.copy(this.state ? j(this.state.root) : this.invalid), this.clip.copied && f(this.i18n.t("copied"), { source: this });
	}
	focus(e) {
		this.renderRoot.querySelector("bk-tree")?.focus(e);
	}
	async copyPart(e, t, n) {
		e.stopPropagation(), this.rowPart = t, await this.rowClip.copy(n) && f(this.i18n.t("copied"), { source: this });
	}
	onCopy = (e) => {
		let t = e.composedPath().find((e) => e instanceof Element && e.localName === "bk-tree-item")?.row;
		e.defaultPrevented || !t || t.kind === "more" || String(getSelection() ?? "") || (e.clipboardData?.setData("text/plain", N(t.node)), e.preventDefault(), f(this.i18n.t("copied"), { source: this }));
	};
	onSelect = (e) => {
		e.stopPropagation(), e.preventDefault();
		let { row: t } = e.detail.item;
		if (t?.kind === "more" && (this.state?.showMore(t.node), this.requestUpdate()), t?.kind !== "value" || !this.state) return;
		let { node: n } = t;
		_(this, "select", {
			path: E(n),
			value: k(n)
		}, !0) && (this.state.selected = n, this.view || (this.path = E(n)), this.requestUpdate());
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
		for (let a = n.indexOf(t); a >= 0; a = n.indexOf(t, i)) r.push(e.slice(i, a), s`<mark>${e.slice(a, a + t.length)}</mark>`), i = a + t.length;
		return r.length ? [...r, e.slice(i)] : e;
	}
	preview(e) {
		if (T(e)) return F(e);
		let t = this.state?.query, n = t ? e.text.toLowerCase().indexOf(t) : -1;
		return n <= Z || e.type !== "string" ? this.marked(F(e)) : this.marked(`"…${F({
			...e,
			text: e.text.slice(n - Q, n + 160)
		}).slice(1)}`);
	}
	renderNode(e, t) {
		let n = T(e), r = !this.view && e.type === "string" && (e.text.length > Z || e.text.includes("\n") || !!L(e.text)), i = n ? e.children.length > 0 && e !== t.root : r, a = i && t.open.has(e), m = t.selected === e, c = typeof e.key == "number", y = e.children.length, _ = n ? this.i18n.t(e.type === "object" ? "jsonEntries" : "jsonItems", {
			n: y,
			count: o(y, { locale: this.i18n.locale })
		}) : "", f = String(e.key ?? "");
		return s`<bk-tree-item label=${f} .row=${{
			kind: "value",
			node: e
		}} .hasChildren=${i} .expanded=${a} .selected=${m} @toggle=${this.onToggle}>
      <span slot="start" class="line ${t.match === e ? "current" : ""}">
        ${e.key === void 0 ? l : s`<span class="key ${c ? "index" : ""}" part="key">${c ? f : this.marked(f)}:</span>`}
        <span class="value ${e.type} ${a && n ? "open" : ""}" part="value">${a && n ? l : this.preview(e)}</span>
        ${n ? s`<span class="count">${_}</span>` : l}
      </span>
      ${m && !this.view ? s`<span slot="end" class="actions">${a && r && B(e) ? this.renderPlain(e) : l}${this.renderCopyPart("value", "copy", N(e))}${this.renderCopyPart("path", "account-tree", E(e))}</span>` : l}
      ${a ? n ? this.renderRows(t, e) : s`<bk-tree-item label=${f} class="full" .row=${{
			kind: "text",
			node: e
		}}>${this.renderText(e)}</bk-tree-item>` : l}
    </bk-tree-item>`;
	}
	renderCopyPart(e, t, n) {
		let r = this.rowClip.copied && this.rowPart === e;
		return s`<bk-button size="sm" variant="ghost" icon=${r ? "check" : t} label=${this.i18n.t(r ? "copied" : e === "value" ? "jsonCopyValue" : "jsonCopyPath")}
      @click=${(t) => this.copyPart(t, e, n)}></bk-button>`;
	}
	renderPlain(e) {
		let t = this.plain.has(e);
		return s`<bk-button size="sm" variant="ghost" icon="code" label=${this.i18n.t("jsonShowText")} .pressed=${t} @click=${(n) => {
			n.stopPropagation(), t ? this.plain.delete(e) : this.plain.add(e), this.requestUpdate();
		}}></bk-button>`;
	}
	renderText(e) {
		let t = this.plain.has(e) ? void 0 : B(e);
		t?.html !== void 0 && (this.late = this.prose.start());
		let n = (e) => e.stopPropagation();
		return s`<div slot="start" class="text ${t ? "readable" : ""}" part="text" @click=${n}>${t?.json ? s`<bk-json variant="plain" .textContent=${e.text} @select=${n}></bk-json>` : t ? s`<bk-prose .html=${t.html ?? ""}></bk-prose>` : e.text}</div>`;
	}
	renderRows(e, t) {
		let { nodes: n, more: r } = e.rows(t), i = r ? this.i18n.t("jsonShowMore", { count: Math.min(r, 100) }) : "";
		return s`${y(n, (e) => e, (t) => this.renderNode(t, e))}${r ? s`<bk-tree-item class="more" label=${i} .row=${{
			kind: "more",
			node: t ?? e.root
		}}><span slot="start">${i}</span></bk-tree-item>` : l}`;
	}
	render() {
		let e = this.state;
		if (!e) return this.invalid ? s`<bk-code part="base" variant=${this.variant} verbatim wrap ?copyable=${this.copyable} language=${this.i18n.t("jsonInvalid")} .textContent=${this.invalid}></bk-code>` : l;
		let { copied: t, failed: n } = this.clip;
		return s`<div class="base" part="base">
      <div class="scroll"><bk-tree part="tree" aria-label=${this.label || "JSON"} translate="no" dir="ltr" @select=${this.onSelect}>${this.renderRows(e)}</bk-tree></div>
      ${this.copyable ? s`<bk-button class="copy" part="copy" size="sm" variant="ghost" tone=${n ? "danger" : "neutral"} icon=${n ? "error" : t ? "check" : "copy"}
            label=${this.i18n.t(n ? "copyFailed" : t ? "copied" : "copy")} @click=${() => this.copy()}></bk-button>` : l}
    </div>`;
	}
};
e("bk-json", $);
export { k as _, I as a, N as c, v as d, E as f, M as g, j as h, K as i, T as l, w as m, Y as n, B as o, F as p, q as r, G as s, $ as t, O as u };
