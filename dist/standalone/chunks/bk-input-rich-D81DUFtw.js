import { a as e, l as t, n } from "./lit-CWIsG8Ds.js";
import { t as r } from "./if-defined-C45FBiZz.js";
import { t as i } from "./i18n-CHlNIJFG.js";
import { t as a } from "./define-WVebaTDP.js";
import { t as o } from "./events-DQ4e9cPN.js";
import { n as s, t as c } from "./field-dAlgJprB.js";
import { t as l } from "./form-control-Dd_oJi2q.js";
import { t as u } from "./prose-CKwwLqJh.js";
import { r as d, s as f, t as p } from "./styles-QDmRJ8kG.js";
import "../bk-button.js";
import "../bk-divider.js";
import "./bk-input-text-0ivpAcXD.js";
import "../bk-select.js";
import "../bk-toolbar.js";
import "./code-B6B8vZ_X.js";
import "./format-bold-Cdft8TBm.js";
import "./format-italic-DPn9S2bX.js";
import "./format-list-bulleted-Q0pRxRJL.js";
import "./format-list-numbered-AD6jZ7Rn.js";
import "./format-quote-BMN2b-AN.js";
import "./link-CIun9N24.js";
// dist/internal/rich-text.js
var m = /* @__PURE__ */ new Set([
	"strong",
	"em",
	"code",
	"a",
	"br"
]), h = /* @__PURE__ */ new Set([
	"p",
	"h2",
	"h3",
	"ul",
	"ol",
	"li",
	"blockquote"
]), g = {
	b: "strong",
	i: "em",
	tt: "code",
	kbd: "code",
	samp: "code",
	h1: "h2",
	h4: "h3",
	h5: "h3",
	h6: "h3",
	div: "p",
	pre: "p",
	dt: "p",
	dd: "p",
	figcaption: "p",
	address: "p",
	summary: "p",
	tr: "p",
	center: "p",
	section: "p",
	article: "p",
	header: "p",
	footer: "p",
	main: "p",
	aside: "p",
	nav: "p",
	figure: "p",
	dl: "p",
	table: "p",
	thead: "p",
	tbody: "p",
	tfoot: "p",
	details: "p",
	hgroup: "p",
	form: "p",
	fieldset: "p"
}, _ = /* @__PURE__ */ new Set(/* @__PURE__ */ "script.style.template.iframe.object.embed.noscript.svg.math.head.title.meta.link.base.img.picture.video.audio.source.track.canvas.input.button.select.textarea.option.datalist.dialog.map.area.frame.frameset.slot".split(".")), v = /* @__PURE__ */ new Set(["td", "th"]);
function y(e) {
	let t = e.replace(/[\u0000- \u007f]/g, "");
	return t ? /^(?:https?|mailto|tel):/i.test(t) ? !0 : !/^[a-z][a-z0-9+.-]*:/i.test(t) : !1;
}
function b(e) {
	let t = e.trim();
	if (!t) return "";
	let n = t;
	return /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(t) ? n = `mailto:${t}` : /^(?:www\.)?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}(?::\d+)?(?:[/?#]|$)/u.test(t) && (n = `https://${t}`), y(n) ? n : "";
}
var x = (e) => e?.nodeType === 1, S = (e) => x(e) && h.has(e.localName), C = (e) => e.nodeType === 3 && !e.data.trim();
function w(e, t) {
	for (let n of e.childNodes) {
		if (n.nodeType === 3) {
			t.appendChild(document.createTextNode(n.data.replace(/[\s\u00a0]+/g, " ")));
			continue;
		}
		if (!x(n)) continue;
		let e = n.localName, r = g[e] ?? e;
		if (!_.has(r)) {
			if (m.has(r) || h.has(r)) {
				if (r === "a") {
					let e = n.getAttribute("href")?.trim();
					if (!e || !y(e)) {
						w(n, t);
						continue;
					}
				}
				let e = document.createElement(r);
				r === "a" && e.setAttribute("href", n.getAttribute("href").trim()), w(n, e), t.appendChild(e);
			} else w(n, t), v.has(r) && t.appendChild(document.createTextNode(" "));
		}
	}
}
function T(e) {
	for (let t of [...e.childNodes]) x(t) && T(t);
	if (!x(e)) return;
	let t = e.localName;
	if ((t === "p" || t === "h2" || t === "h3" || m.has(t)) && [...e.children].some(S)) e.replaceWith(...e.childNodes);
	else if (t === "code" && (e.textContent = e.textContent), t === "a") for (let t of e.querySelectorAll("a")) t.replaceWith(...t.childNodes);
}
function E(e, t, n) {
	let r = [], i = (t) => {
		if (r.some((e) => !C(e))) {
			let i = document.createElement(n);
			e.insertBefore(i, t), i.append(...r);
		} else for (let e of r) e.parentNode?.removeChild(e);
		r = [];
	};
	for (let n of [...e.childNodes]) t(n) ? i(n) : r.push(n);
	i(null);
}
function D(e) {
	for (let t of [...e.childNodes]) if (x(t) && (t.localName === "ul" || t.localName === "ol")) {
		let e = t.previousElementSibling;
		if (e?.localName === "li") e.append(t);
		else {
			let e = document.createElement("li");
			t.replaceWith(e), e.append(t);
		}
	}
	E(e, (e) => x(e) && e.localName === "li", "li");
	for (let t of [...e.children]) {
		for (let e of [...t.children]) {
			if (e.localName === "ul" || e.localName === "ol") {
				D(e);
				continue;
			}
			if (!h.has(e.localName)) continue;
			e.localName === "blockquote" && O(e, !0);
			let t = [...e.childNodes];
			e.nextSibling && !(x(e.nextSibling) && /^(ul|ol)$/.test(e.nextSibling.localName)) && t.push(document.createElement("br")), e.replaceWith(...t);
		}
		for (let e of [...t.children]) e.localName === "p" && e.replaceWith(...e.childNodes);
	}
}
function O(e, t) {
	for (let n of [...e.childNodes]) {
		if (!x(n)) continue;
		let e = n.localName;
		if (e === "li") {
			let e = document.createElement("ul");
			n.replaceWith(e), e.append(n), D(e);
		} else e === "ul" || e === "ol" ? D(n) : e === "blockquote" && (O(n, !0), t && n.replaceWith(...n.childNodes));
	}
	E(e, S, "p");
}
function k(e) {
	for (let t of [...e.querySelectorAll("p, h2, h3, li")].reverse()) {
		for (; t.lastChild && (C(t.lastChild) || x(t.lastChild) && t.lastChild.localName === "br");) t.lastChild.remove();
		for (; t.firstChild && x(t.firstChild) && t.firstChild.localName === "br";) t.firstChild.remove();
	}
	for (let t of [...e.querySelectorAll("strong, em, code, a, p, h2, h3, li")].reverse()) !t.textContent?.trim() && !t.querySelector("ul, ol") && t.remove();
	for (let t of [...e.querySelectorAll("ul, ol, blockquote")].reverse()) t.children.length || t.remove();
}
function A(e) {
	if (!e.trim()) return "";
	let t = document.createElement("template");
	t.innerHTML = e;
	let n = document.createElement("div");
	return w(t.content, n), T(n), O(n, !1), k(n), n.innerHTML;
}
function j(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function M(e) {
	return e.replace(/\r\n?/g, "\n").split(/\n\s*\n/).filter((e) => e.trim()).map((e) => `<p>${j(e).replace(/\n/g, "<br>")}</p>`).join("");
}
// dist/internal/markdown.js
var N = /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/, P = /^ {0,3}(#{1,6})(?: +(.*?))?(?: +#+)? *$/, F = /^ {0,3}> ?(.*)$/, I = /^ {0,3}(`{3,}|~{3,})/, L = /^ {0,3}([-*_])(?: *\1){2,} *$/;
function R(e, t = !0) {
	let n = [], r = (e) => `\u0000${n.push(e) - 1}\u0000`, i = e.replace(/\u0000/g, "");
	i = i.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (e, t, n) => {
		let i = /^ .* $/.test(n) && n.trim() ? n.slice(1, -1) : n;
		return r(`<code>${j(i)}</code>`);
	}), i = i.replace(/\\([!-/:-@[-`{-~])/g, (e, t) => r(j(t))), t && (i = i.replace(/\[((?:[^\]\\]|\\.)*)\]\(\s*(<[^>]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+"[^"]*")?\s*\)/g, (e, t, n) => {
		let i = n.replace(/^<|>$/g, "");
		return r(`<a href="${j(i)}">${R(t, !1)}</a>`);
	}), i = i.replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, (e, t) => r(`<a href="${j(t)}">${j(t)}</a>`))), i = j(i), i = i.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "<strong>$2</strong>"), i = i.replace(/\*(?=\S)([\s\S]*?\S)\*/g, "<em>$1</em>"), i = i.replace(/(^|[^\p{L}\p{N}_])_(?=\S)([\s\S]*?\S)_(?![\p{L}\p{N}_])/gu, "$1<em>$2</em>"), i = i.replace(/(?:\\| {2,})\n/g, "<br>").replace(/ *\n */g, " ");
	for (let e = 0; e < 3 && i.includes("\0"); e++) i = i.replace(/\u0000(\d+)\u0000/g, (e, t) => n[Number(t)]);
	return i;
}
var z = (e) => /^ */.exec(e)[0].length, B = (e) => !e.trim();
function ee(e, t) {
	let n = N.exec(e[t]), r = n[1].length, i = /\d/.test(n[2]), a = [], o = t;
	for (; o < e.length;) {
		let t = N.exec(e[o]);
		if (!t || t[1].length !== r || /\d/.test(t[2]) !== i) break;
		let n = r + t[2].length + Math.max(1, Math.min(t[3].length, 4)), s = [t[4]];
		for (o++; o < e.length;) {
			let t = e[o];
			if (B(t)) {
				let t = e.slice(o + 1).find((e) => !B(e));
				if (t === void 0 || z(t) < n) break;
				s.push(""), o++;
				continue;
			}
			if (z(t) >= n) {
				s.push(t.slice(n)), o++;
				continue;
			}
			let i = N.exec(t);
			if (i && i[1].length > r) s.push(t.slice(Math.min(z(t), n))), o++;
			else if (!i && !P.test(t) && !F.test(t) && !I.test(t) && s[s.length - 1] !== "") s.push(t.trim()), o++;
			else break;
		}
		for (a.push(s); o < e.length && B(e[o]);) {
			let t = e.slice(o).find((e) => !B(e)), n = t ? N.exec(t) : null;
			if (n && n[1].length === r) o++;
			else break;
		}
	}
	return {
		ordered: i,
		items: a,
		end: o,
		start: i ? Number(/\d+/.exec(n[2])[0]) : 1
	};
}
function V(e) {
	let t = "", n = [], r = () => {
		n.length && (t += `<p>${R(n.join("\n").trim())}</p>`), n = [];
	}, i = 0;
	for (; i < e.length;) {
		let a = e[i];
		if (B(a)) {
			r(), i++;
			continue;
		}
		let o = I.exec(a);
		if (o) {
			r();
			let n = [];
			for (i++; i < e.length && !e[i].trimStart().startsWith(o[1]); i++) n.push(e[i]);
			i++, n.length && (t += `<p>${n.map((e) => e ? `<code>${j(e)}</code>` : "").join("<br>")}</p>`);
			continue;
		}
		let s = P.exec(a);
		if (s) {
			r();
			let e = s[1].length <= 2 ? 2 : 3;
			t += `<h${e}>${R(s[2] ?? "")}</h${e}>`, i++;
		} else if (L.test(a)) r(), i++;
		else if (F.test(a)) {
			r();
			let n = [];
			for (; i < e.length && (F.test(e[i]) || !B(e[i]) && n.length && !B(n[n.length - 1]) && !N.test(e[i]));) n.push(F.exec(e[i])?.[1] ?? e[i]), i++;
			t += `<blockquote>${V(n)}</blockquote>`;
		} else if (N.test(a) && (!n.length || /^ *(?:[-*+]|1[.)]) +\S/.test(a))) {
			r();
			let n = ee(e, i), a = n.ordered ? "ol" : "ul";
			t += `<${a}>${n.items.map((e) => `<li>${V(e)}</li>`).join("")}</${a}>`, i = n.end;
		} else n.push(a), i++;
	}
	return r(), t;
}
function H(e) {
	return V(e.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"));
}
function U(e) {
	return e.replace(/[\\`*_[\]]/g, "\\$&");
}
function W(e) {
	return e.replace(/^(\s*)([#>+-])(?= |$)/gm, "$1\\$2").replace(/^(\s*\d+)([.)])(?= |$)/gm, "$1\\$2");
}
function G(e) {
	let t = "";
	for (let n of e.childNodes) {
		if (n.nodeType === 3) {
			t += U(n.data.replace(/\s+/g, " "));
			continue;
		}
		if (n.nodeType !== 1) continue;
		let e = n;
		switch (e.localName) {
			case "strong":
				t += K(G(e), "**");
				break;
			case "em":
				t += K(G(e), "*");
				break;
			case "code": {
				let n = e.textContent ?? "", r = "`".repeat(Math.max(0, ...[...n.matchAll(/`+/g)].map((e) => e[0].length)) + 1), i = /^`|`$/.test(n) ? " " : "";
				t += `${r}${i}${n}${i}${r}`;
				break;
			}
			case "a": {
				let n = e.getAttribute("href") ?? "";
				t += `[${G(e)}](${/[\s()<>]/.test(n) ? `<${n}>` : n})`;
				break;
			}
			case "br":
				t += "\\\n";
				break;
			default: t += G(e);
		}
	}
	return t;
}
function K(e, t) {
	let n = /^(\s*)([\s\S]*?)(\s*)$/.exec(e);
	return n[2] ? `${n[1]}${t}${n[2]}${t}${n[3]}` : e;
}
function q(e) {
	let t = [];
	for (let n of e.children) switch (n.localName) {
		case "h2":
			t.push(`## ${G(n)}`);
			break;
		case "h3":
			t.push(`### ${G(n)}`);
			break;
		case "blockquote":
			t.push(q(n).join("\n\n").split("\n").map((e) => e ? `> ${e}` : ">").join("\n"));
			break;
		case "ul":
		case "ol":
			t.push(J(n));
			break;
		default: t.push(W(G(n)));
	}
	return t;
}
function J(e) {
	let t = 1;
	return [...e.children].map((n) => {
		let r = e.localName === "ol" ? `${t++}.` : "-", i = " ".repeat(r.length + 1), a = [], o = [], s = document.createElement("div");
		for (let e of [...n.childNodes]) e.nodeType === 1 && /^(ul|ol)$/.test(e.localName) ? o.push(J(e)) : s.append(e.cloneNode(!0));
		return a.push(W(G(s))), `${r} ${[...a, ...o].join("\n").split("\n").map((e, t) => t ? e && i + e : e).join("\n")}`;
	}).join("\n");
}
function Y(e) {
	if (!e) return "";
	let t = document.createElement("template");
	t.innerHTML = e;
	let n = document.createElement("div");
	return n.append(t.content), q(n).join("\n\n");
}
// dist/components/bk-input-rich.js
var X = /* @__PURE__ */ new Set([
	"bold",
	"italic",
	"code",
	"link",
	"p",
	"h2",
	"h3",
	"quote",
	"ul",
	"ol"
]), Z = /* @__PURE__ */ new Set([
	"p",
	"h2",
	"h3"
]), Q = [[
	{
		command: "bold",
		icon: "format-bold",
		label: "richTextBold"
	},
	{
		command: "italic",
		icon: "format-italic",
		label: "richTextItalic"
	},
	{
		command: "code",
		icon: "code",
		label: "richTextCode"
	},
	{
		command: "link",
		icon: "link",
		label: "richTextLink"
	}
], [
	{
		command: "quote",
		icon: "format-quote",
		label: "richTextQuote"
	},
	{
		command: "ul",
		icon: "format-list-bulleted",
		label: "richTextBulletedList"
	},
	{
		command: "ol",
		icon: "format-list-numbered",
		label: "richTextNumberedList"
	}
]], te = {
	strong: "bold",
	b: "bold",
	em: "italic",
	i: "italic",
	code: "code",
	a: "link",
	h2: "h2",
	h3: "h3",
	blockquote: "quote"
}, ne = [
	[/^##$/, "h2"],
	[/^###$/, "h3"],
	[/^[-*]$/, "ul"],
	[/^1[.)]$/, "ol"],
	[/^>$/, "quote"]
], re = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform), $ = class extends l {
	static properties = {
		...l.properties,
		value: {},
		label: {},
		hint: {},
		error: {},
		optional: {
			type: Boolean,
			reflect: !0
		},
		placeholder: {},
		readonly: {
			type: Boolean,
			reflect: !0
		},
		size: { reflect: !0 },
		format: { reflect: !0 },
		toolbarLabel: { attribute: "toolbar-label" },
		active: { state: !0 },
		linking: { state: !0 },
		linkHref: { state: !0 },
		linkError: { state: !0 }
	};
	defaultValue = "";
	i18n = new i(this);
	shown;
	saved = null;
	focusValue = "";
	focused = !1;
	constructor() {
		super(), this.value = "", this.label = "", this.hint = "", this.error = "", this.optional = !1, this.readonly = !1, this.size = "md", this.format = "html", this.active = /* @__PURE__ */ new Set(), this.linking = !1, this.linkHref = "", this.linkError = "", this.addEventListener("focusin", this.onFocusin), this.addEventListener("focusout", this.onFocusout), this.addEventListener("pointerdown", this.onCommandPointerdown), this.addEventListener("click", this.onCommandClick), this.addEventListener("input", this.onBlockEvent), this.addEventListener("change", this.onBlockEvent);
	}
	static styles = [
		p,
		f,
		d,
		u,
		t`
    :host {
      display: block;
      --_bk-input-rich-fs: var(--bk-input-rich-font-size, var(--bk-type-body));
      --_bk-input-rich-pad-inline: var(--bk-input-rich-padding-inline, var(--bk-field-padding-md, var(--bk-space-3)));
    }
    :host([size="sm"]) {
      --_bk-input-rich-fs: var(--bk-input-rich-font-size, var(--bk-type-small));
      --_bk-input-rich-pad-inline: var(--bk-input-rich-padding-inline, var(--bk-field-padding-sm, var(--bk-space-2)));
    }
    :host([size="lg"]) {
      --_bk-input-rich-fs: var(--bk-input-rich-font-size, var(--bk-type-lead));
      --_bk-input-rich-pad-inline: var(--bk-input-rich-padding-inline, var(--bk-field-padding-lg, var(--bk-space-4)));
    }
    /* The box holds rows: the toolbar, the link row and the text. Its corners stay at most large, as on a text area. */
    .box, :host([size]) .box {
      flex-direction: column; align-items: stretch; gap: 0; padding: 0; overflow: hidden;
      border-radius: var(--bk-field-multiline-radius, min(var(--bk-field-radius, var(--bk-radius-control, var(--bk-radius-md))), var(--bk-radius-lg)));
    }
    /* Focus shows once: a focused button in the toolbar or the link row rings itself, the box stays calm. */
    :host([data-tool-focus]) .box {
      border-color: var(--bk-field-border, var(--bk-line-strong)); box-shadow: var(--bk-field-shadow, var(--bk-shadow-control));
    }
    .toolbar, .link {
      padding: var(--bk-input-rich-toolbar-padding, var(--bk-field-button-inset, var(--bk-space-1)));
      border-block-end: var(--bk-border-width) solid var(--bk-input-rich-divider, var(--bk-line));
      background: var(--bk-input-rich-toolbar-bg, transparent);
    }
    .link { padding-inline-start: var(--_bk-input-rich-pad-inline); }
    .link form { display: flex; align-items: flex-start; gap: var(--bk-space-inline); }
    .link bk-input-text { flex: 1; min-width: 0; }
    .area { position: relative; display: grid; }
    .content, .placeholder {
      grid-area: 1 / 1; padding: var(--bk-input-rich-padding-block, var(--bk-space-2)) var(--_bk-input-rich-pad-inline);
      font-size: max(var(--_bk-input-rich-fs), var(--bk-field-font-min, 0px)); line-height: var(--bk-line-height-body);
    }
    .content {
      min-height: var(--bk-input-rich-min-height, calc(4lh + 2 * var(--bk-input-rich-padding-block, var(--bk-space-2))));
      max-height: var(--bk-input-rich-max-height, none); overflow-y: auto;
      outline: none; white-space: pre-wrap; cursor: text;
    }
    /* Chromium makes a div for a new line: it looks like a paragraph. */
    .content > div { margin: 0 0 var(--_bk-prose-gap); }
    .content a { cursor: text; }
    .placeholder { color: var(--bk-field-placeholder, var(--bk-text-faint)); pointer-events: none; user-select: none; }
    :host([disabled]) .content { cursor: not-allowed; }
    @media (forced-colors: active) { .toolbar, .link { border-color: CanvasText; } }
  `
	];
	get editor() {
		return this.renderRoot?.querySelector(".content") ?? null;
	}
	get control() {
		return this.editor;
	}
	formValue() {
		return this.value;
	}
	resetValue() {
		this.value = this.defaultValue, this.linking = !1;
	}
	restoreValue(e) {
		this.value = e;
	}
	computeValidity() {
		return this.required && !this.value ? {
			flags: { valueMissing: !0 },
			message: this.i18n.t("richTextRequired")
		} : {
			flags: {},
			message: ""
		};
	}
	get editable() {
		return !this.isDisabled && !this.readonly;
	}
	connectedCallback() {
		super.connectedCallback(), this.defaultValue ||= this.getAttribute("value") ?? "", document.addEventListener("selectionchange", this.onSelectionchange);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), document.removeEventListener("selectionchange", this.onSelectionchange);
	}
	focus(e) {
		this.editor?.focus(e);
	}
	blur() {
		this.editor?.blur();
	}
	willUpdate(e) {
		if (super.willUpdate(e), e.has("format") && e.get("format") !== void 0 && (this.shown = void 0), e.has("value") && this.value !== this.shown && this.format !== "markdown") {
			let e = A(this.value ?? "");
			e !== this.value && (this.value = e);
		}
	}
	updated(e) {
		super.updated(e);
		let t = this.editor;
		t && this.value !== this.shown && (t.innerHTML = this.format === "markdown" ? A(H(this.value ?? "")) : this.value, this.shown = this.value), this.syncSlottedToolbar();
	}
	syncSlottedToolbar() {
		for (let e of this.querySelectorAll("[slot='toolbar'][data-command='block'], [slot='toolbar'] [data-command='block']")) e.value !== this.block && (e.value = this.block);
		for (let e of this.querySelectorAll("[slot='toolbar'][data-command], [slot='toolbar'] [data-command]")) {
			let t = e.dataset.command;
			if (!X.has(t)) continue;
			let n = this.active.has(t);
			"pressed" in e ? e.pressed = n : e.setAttribute("aria-pressed", String(n));
		}
	}
	readValue() {
		let e = this.editor;
		if (!e) return;
		let t = A(e.innerHTML), n = this.format === "markdown" ? Y(t) : t;
		this.shown = n, this.value = n;
	}
	currentRange() {
		let e = this.editor;
		if (!e) return null;
		let t = this.shadowRoot, n = null, r = t.getSelection?.();
		if (r && r.rangeCount) n = r.getRangeAt(0);
		else {
			let e = document.getSelection();
			if (e?.getComposedRanges) {
				let [r] = e.getComposedRanges({ shadowRoots: [t] });
				r && (n = document.createRange(), n.setStart(r.startContainer, r.startOffset), n.setEnd(r.endContainer, r.endOffset));
			} else e?.rangeCount && (n = e.getRangeAt(0));
		}
		return n && e.contains(n.commonAncestorContainer) ? n : null;
	}
	restoreSelection() {
		let e = this.editor;
		if (!e) return;
		this.focused && this.shadowRoot.activeElement === e || e.focus({ preventScroll: !0 });
		let t = this.saved;
		t && e.contains(t.commonAncestorContainer) && (this.shadowRoot.getSelection?.() ?? document.getSelection())?.setBaseAndExtent(t.startContainer, t.startOffset, t.endContainer, t.endOffset);
	}
	onSelectionchange = () => {
		if (!this.focused) return;
		let e = this.currentRange();
		e && (this.saved = e.cloneRange(), this.syncActive(e));
	};
	syncActive(e = this.saved) {
		let t = this.editor, n = /* @__PURE__ */ new Set();
		for (let r = e?.startContainer ?? null; r && r !== t; r = r.parentNode) {
			if (r.nodeType !== 1) continue;
			let e = r.localName, t = te[e];
			t && n.add(t), e !== "ul" && e !== "ol" || n.has("ul") || n.has("ol") || n.add(e);
		}
		n.size === this.active.size && [...n].every((e) => this.active.has(e)) || (this.active = n);
	}
	around(e, t = this.saved) {
		let n = this.editor;
		for (let r = t?.startContainer ?? null; r && r !== n; r = r.parentNode) if (r.nodeType === 1 && r.localName === e) return r;
		return null;
	}
	get block() {
		return this.active.has("h2") ? "h2" : this.active.has("h3") ? "h3" : "p";
	}
	queryCommandState(e) {
		return this.active.has(e);
	}
	execCommand(e, t) {
		if (!this.editable || !this.editor) return !1;
		if (e === "link" && t === void 0) return this.openLink(), !0;
		this.restoreSelection();
		let n = this.currentRange(), r = (e, t) => document.execCommand(e, !1, t), i = this.queryCommandState(e);
		switch (e) {
			case "bold":
			case "italic":
				r(e);
				break;
			case "ul":
				r("insertUnorderedList");
				break;
			case "ol":
				r("insertOrderedList");
				break;
			case "p":
				r("formatBlock", "p");
				break;
			case "h2":
			case "h3":
				r("formatBlock", i ? "p" : e);
				break;
			case "quote":
				i ? r("outdent") : r("formatBlock", "blockquote");
				break;
			case "code": {
				let e = this.around("code", n);
				e ? (this.select(e), r("insertText", e.textContent ?? "")) : n && !n.collapsed && r("insertHTML", `<code>${j(n.toString())}</code>`);
				break;
			}
			case "link": {
				let e = t ? b(t) : "", i = this.around("a", n);
				i && n?.collapsed && this.select(i), e ? !i && n?.collapsed ? r("insertHTML", `<a href="${j(e)}">${j(t.trim())}</a>`) : r("createLink", e) : r("unlink");
				break;
			}
		}
		return this.readValue(), this.onSelectionchange(), !0;
	}
	select(e) {
		(this.shadowRoot.getSelection?.() ?? document.getSelection())?.setBaseAndExtent(e, 0, e, e.childNodes.length);
	}
	openLink() {
		if (!this.editable) return;
		let e = this.around("a");
		this.linkHref = e?.getAttribute("href") ?? "", this.linkError = "", this.linking = !0, this.updateComplete.then(() => {
			let e = this.renderRoot.querySelector(".link bk-input-text");
			e?.focus(), e?.select();
		});
	}
	closeLink() {
		this.linking = !1, this.restoreSelection();
	}
	onLinkSubmit(e) {
		e.preventDefault();
		let t = this.renderRoot.querySelector(".link bk-input-text").value.trim(), n = b(t);
		t && !n ? this.linkError = this.i18n.t("richTextLinkInvalid") : (this.linking = !1, this.execCommand("link", n ? t : ""));
	}
	onLinkRemove() {
		this.linking = !1, this.execCommand("link", "");
	}
	onLinkKeydown(e) {
		e.key !== "Escape" || e.defaultPrevented || (e.preventDefault(), e.stopPropagation(), this.closeLink());
	}
	stopEvent(e) {
		e.stopPropagation();
	}
	commandOf(e) {
		for (let t of e.composedPath()) {
			if (t === this) return null;
			if (t instanceof HTMLElement && t.dataset.command && X.has(t.dataset.command)) return t.disabled ? null : t.dataset.command;
		}
		return null;
	}
	blockSelectOf(e) {
		for (let t of e.composedPath()) {
			if (t === this) return null;
			if (t instanceof HTMLElement && t.dataset.command === "block") return t;
		}
		return null;
	}
	onBlockEvent = (e) => {
		let t = this.blockSelectOf(e);
		t && (e.stopImmediatePropagation(), e.type === "change" && Z.has(t.value) && (this.execCommand(t.value), setTimeout(() => this.restoreSelection())));
	};
	onCommandPointerdown = (e) => {
		this.commandOf(e) && e.preventDefault();
	};
	onCommandClick = (e) => {
		let t = this.commandOf(e);
		t && this.execCommand(t);
	};
	onFocusin = (e) => {
		let t = this.editor, n = e.relatedTarget;
		n && (this.contains(n) || this.shadowRoot.contains(n)) || (this.focusValue = this.value);
		let r = e.composedPath()[0] === t;
		this.focused = r, this.toggleAttribute("data-tool-focus", !r), r && t && this.editable && !t.firstChild && (t.innerHTML = "<p><br></p>", (this.shadowRoot.getSelection?.() ?? document.getSelection())?.setBaseAndExtent(t.firstChild, 0, t.firstChild, 0));
	};
	onFocusout = (e) => {
		let t = e.relatedTarget;
		e.composedPath()[0] === this.editor && (this.focused = !1), t && (this.contains(t) || this.shadowRoot.contains(t)) || (this.focused = !1, this.removeAttribute("data-tool-focus"), this.value !== this.focusValue && (this.focusValue = this.value, o(this, "change")));
	};
	onInput(e) {
		e.inputType === "insertText" && (e.data === " " || e.data === "\xA0") && this.inputRule(), e.inputType?.startsWith("insertFrom") && this.tidy(), this.readValue();
	}
	inputRule() {
		let e = this.currentRange(), t = e?.startContainer;
		if (!e?.collapsed || t?.nodeType !== 3) return;
		let n = t.parentNode?.closest?.("p, div, li, h2, h3, blockquote");
		if (!n || n === this.editor || !/^(p|div)$/.test(n.localName) || n.closest("li, blockquote") || n.firstChild !== t) return;
		let r = t.data.slice(0, e.startOffset).replace(/[\s\u00a0]$/, ""), i = ne.find(([e]) => e.test(r));
		i && ((this.shadowRoot.getSelection?.() ?? document.getSelection())?.setBaseAndExtent(t, 0, t, e.startOffset), document.execCommand("delete"), this.saved = this.currentRange()?.cloneRange() ?? null, this.execCommand(i[1]));
	}
	tidy() {
		let e = this.editor;
		if (e) {
			for (let t of e.querySelectorAll("*")) for (let e of [...t.attributes]) (t.localName !== "a" || e.name !== "href") && t.removeAttribute(e.name);
			for (let t of e.querySelectorAll("img, picture, video, audio, iframe, object, embed, script, style, svg, table")) t.remove();
		}
	}
	onPaste(e) {
		if (!this.editable || !e.clipboardData) return;
		e.preventDefault();
		let t = e.clipboardData.getData("text/html"), n = e.clipboardData.getData("text/plain");
		if (!t && !/\n/.test(n)) {
			document.execCommand("insertText", !1, n);
			return;
		}
		let r = t ? A(t) : M(n), i = /^<p>((?:(?!<\/?p>).)*)<\/p>$/s.exec(r)?.[1];
		r && document.execCommand("insertHTML", !1, i ?? r), this.tidy(), this.readValue();
	}
	onKeydown(e) {
		if (!(re ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) || e.altKey || e.isComposing) return;
		let t = e.key.toLowerCase(), n;
		!e.shiftKey && t === "b" ? n = "bold" : !e.shiftKey && t === "i" ? n = "italic" : !e.shiftKey && t === "k" ? n = "link" : e.shiftKey && e.code === "Digit7" ? n = "ol" : e.shiftKey && e.code === "Digit8" && (n = "ul"), n && (e.preventDefault(), this.editable && (this.saved = this.currentRange()?.cloneRange() ?? this.saved, this.execCommand(n)));
	}
	onLabelClick = (e) => {
		e.composedPath()[0].closest?.("label") && this.focus();
	};
	renderToolbar() {
		let t = !this.editable, n = this.size === "lg" ? "md" : "sm";
		return e`<bk-toolbar label=${this.toolbarLabel || this.i18n.t("richTextToolbar")}>
      <bk-select size=${n} aria-label=${this.i18n.t("richTextBlock")} data-command="block" .value=${this.block} ?disabled=${t}>
        <option value="p">${this.i18n.t("richTextParagraph")}</option>
        <option value="h2">${this.i18n.t("richTextHeading2")}</option>
        <option value="h3">${this.i18n.t("richTextHeading3")}</option>
      </bk-select>
      ${Q.map((r) => e`<bk-divider></bk-divider>${r.map((r) => e`<bk-button
        variant="ghost" size=${n} icon=${r.icon} label=${this.i18n.t(r.label)} data-command=${r.command}
        .pressed=${this.active.has(r.command)} ?disabled=${t}></bk-button>`)}`)}
    </bk-toolbar>`;
	}
	renderLink() {
		if (!this.linking) return n;
		let t = this.size === "lg" ? "md" : "sm";
		return e`<div class="link" part="link" @keydown=${this.onLinkKeydown} @input=${this.stopEvent} @change=${this.stopEvent}>
      <form @submit=${this.onLinkSubmit} novalidate>
        <bk-input-text size=${t} aria-label=${this.i18n.t("richTextLinkAddress")} placeholder="https://"
          inputmode="url" value=${this.linkHref} error=${this.linkError} @input=${() => {
			this.linkError = "";
		}}></bk-input-text>
        <bk-button size=${t} type="submit" variant="solid" tone="accent">${this.i18n.t("richTextLinkApply")}</bk-button>
        ${this.linkHref ? e`<bk-button size=${t} variant="ghost" @click=${this.onLinkRemove}>${this.i18n.t("richTextLinkRemove")}</bk-button>` : n}
        <bk-button size=${t} variant="ghost" @click=${this.closeLink}>${this.i18n.t("cancel")}</bk-button>
      </form>
    </div>`;
	}
	render() {
		let t = this.error || this.validationText, i = this.invalid || !!this.error, a = c(this.hint, t), o = this.isDisabled, l = e`<div class=${i ? "box has-error" : "box"} part="box">
      <div class="toolbar" part="toolbar"><slot name="toolbar">${this.renderToolbar()}</slot></div>
      ${this.renderLink()}
      <div class="area">
        ${this.placeholder && !this.value ? e`<div class="placeholder" part="placeholder" aria-hidden="true">${this.placeholder}</div>` : n}
        <div class="content" part="editor" id="control" role="textbox" aria-multiline="true"
          contenteditable=${this.editable ? "true" : "false"} tabindex=${o ? "-1" : "0"}
          aria-labelledby=${r(this.label ? "label" : void 0)} aria-label=${r(this.label ? void 0 : this.forwardedName)}
          aria-describedby=${r(a)} aria-placeholder=${r(this.placeholder || void 0)}
          aria-required=${this.required ? "true" : "false"} aria-invalid=${i ? "true" : "false"}
          aria-readonly=${this.readonly ? "true" : "false"} aria-disabled=${o ? "true" : "false"}
          @input=${this.onInput} @paste=${this.onPaste} @keydown=${this.onKeydown}></div>
      </div>
    </div>`;
		return e`<div @click=${this.onLabelClick}>${s({
			label: this.label,
			hint: this.hint,
			error: t,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: l
		})}</div>`;
	}
};
a("bk-input-rich", $);
export { b as a, y as i, H as n, A as o, Y as r, $ as t };
