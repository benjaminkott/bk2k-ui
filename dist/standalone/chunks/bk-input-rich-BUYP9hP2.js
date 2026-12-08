import "./tokens-oFJsUuMP.js";
import "./directive-CwRgozUW.js";
import "./directive-helpers-BWELZlCh.js";
import "./live-CgLyfc6z.js";
import "./style-map-BMvn17E7.js";
import "./slots-DualW99_.js";
import "./registry-BTiSxoP0.js";
import "./bk-icon-zb0NIjWy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./close-CcDDKPf9.js";
import "./text-field-DoTO2eMl.js";
import "./shortcuts-D7-yA44n.js";
import "./submit-BjBGB8OW.js";
import "./search-Cm9mOqRy.js";
import "./visibility-DFNni3bx.js";
import "./visibility-off-urFZQ4oB.js";
import "./link-B4wBIz9J.js";
import "./loading-B37QBUkv.js";
import "./anchor-CNX3nt2F.js";
import "./../bk-spinner.js";
import "./resolve-length-CoBb_GtV.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./label-cokyRPHN.js";
import "./host-vars-DTKbhBPu.js";
import "./hue-vLbNdAEl.js";
import "./info-DxwIeCXS.js";
import "./warning-BxRrPipZ.js";
import "./../bk-status-dot.js";
import "./check-BkWcIJJJ.js";
import "./image-t401521J.js";
import "./person-DE-elrsL.js";
import "./remove-3A4Fpn3J.js";
import "./schedule-DyvwyPft.js";
import "./../bk-avatar.js";
import "./../bk-skeleton.js";
import "./description-DXoJ8atg.js";
import "./match-LFjjftW5.js";
import "./options-Dv2Sld0U.js";
import "./sheet-BFSt2x3d.js";
import "./scroll-CB6-StUs.js";
import "./virtual-BnA2BXgu.js";
import "./choice-field-CTAfw_RN.js";
import "./typeahead-CTUSPo-a.js";
import "./chevron-down-CpVEjEyi.js";
import { a as e, n as t, u as n } from "./lit-D8x-qXgH.js";
import { t as r } from "./if-defined-z_20pBRr.js";
import { c as i, l as a, t as o } from "./i18n-C25ICsGB.js";
import { t as s } from "./define-CbD8c8_C.js";
import { n as c } from "./bk-input-text-DcGcFdfA.js";
import { t as l } from "./events-CslF_ewR.js";
import { n as u, t as d } from "./field-DkBkSgJI.js";
import { t as f } from "./form-control-BDxAaLxz.js";
import { t as p } from "./prose-iJjcDOZz.js";
import { c as m, i as h, t as ee } from "./styles-R5Ao6OjN.js";
import "../bk-button.js";
import "../bk-divider.js";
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
var g = /* @__PURE__ */ new Set([
	"strong",
	"em",
	"code",
	"a",
	"br"
]), _ = /* @__PURE__ */ new Set([
	"p",
	"h2",
	"h3",
	"ul",
	"ol",
	"li",
	"blockquote"
]), v = {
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
}, y = /* @__PURE__ */ new Set(/* @__PURE__ */ "script.style.template.iframe.object.embed.noscript.svg.math.head.title.meta.link.base.img.picture.video.audio.source.track.canvas.input.button.select.textarea.option.datalist.dialog.map.area.frame.frameset.slot".split(".")), b = /* @__PURE__ */ new Set(["td", "th"]);
function x(e) {
	let t = e.replace(/[\u0000- \u007f]/g, "");
	return t ? /^(?:https?|mailto|tel):/i.test(t) ? !0 : !/^[a-z][a-z0-9+.-]*:/i.test(t) : !1;
}
function S(e) {
	let t = e.trim();
	if (!t) return "";
	let n = t;
	return /^[^\s@/:]+@[^\s@/:]+\.[^\s@/:]+$/.test(t) ? n = `mailto:${t}` : /^(?:www\.)?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)*\.\p{L}{2,}(?::\d+)?(?:[/?#]|$)/u.test(t) && (n = `https://${t}`), x(n) ? n : "";
}
var C = (e) => e?.nodeType === 1, w = (e) => C(e) && _.has(e.localName), T = (e) => e.nodeType === 3 && !e.data.trim();
function E(e, t) {
	for (let n of e.childNodes) {
		if (n.nodeType === 3) {
			t.appendChild(document.createTextNode(n.data.replace(/[\s\u00a0]+/g, " ")));
			continue;
		}
		if (!C(n)) continue;
		let e = n.localName, r = v[e] ?? e;
		if (!y.has(r)) {
			if (g.has(r) || _.has(r)) {
				if (r === "a") {
					let e = n.getAttribute("href")?.trim();
					if (!e || !x(e)) {
						E(n, t);
						continue;
					}
				}
				let e = document.createElement(r);
				r === "a" && e.setAttribute("href", n.getAttribute("href").trim()), E(n, e), t.appendChild(e);
			} else E(n, t), b.has(r) && t.appendChild(document.createTextNode(" "));
		}
	}
}
function D(e) {
	for (let t of [...e.childNodes]) C(t) && D(t);
	if (!C(e)) return;
	let t = e.localName;
	if ((t === "p" || t === "h2" || t === "h3" || g.has(t)) && [...e.children].some(w)) e.replaceWith(...e.childNodes);
	else if (t === "code" && (e.textContent = e.textContent), t === "a") for (let t of e.querySelectorAll("a")) t.replaceWith(...t.childNodes);
}
function O(e, t, n) {
	let r = [], i = (t) => {
		if (r.some((e) => !T(e))) {
			let i = document.createElement(n);
			e.insertBefore(i, t), i.append(...r);
		} else for (let e of r) e.parentNode?.removeChild(e);
		r = [];
	};
	for (let n of [...e.childNodes]) t(n) ? i(n) : r.push(n);
	i(null);
}
function k(e) {
	for (let t of [...e.childNodes]) if (C(t) && (t.localName === "ul" || t.localName === "ol")) {
		let e = t.previousElementSibling;
		if (e?.localName === "li") e.append(t);
		else {
			let e = document.createElement("li");
			t.replaceWith(e), e.append(t);
		}
	}
	O(e, (e) => C(e) && e.localName === "li", "li");
	for (let t of [...e.children]) {
		for (let e of [...t.children]) {
			if (e.localName === "ul" || e.localName === "ol") {
				k(e);
				continue;
			}
			if (!_.has(e.localName)) continue;
			e.localName === "blockquote" && A(e, !0);
			let t = [...e.childNodes];
			e.nextSibling && !(C(e.nextSibling) && /^(ul|ol)$/.test(e.nextSibling.localName)) && t.push(document.createElement("br")), e.replaceWith(...t);
		}
		for (let e of [...t.children]) e.localName === "p" && e.replaceWith(...e.childNodes);
	}
}
function A(e, t) {
	for (let n of [...e.childNodes]) {
		if (!C(n)) continue;
		let e = n.localName;
		if (e === "li") {
			let e = document.createElement("ul");
			n.replaceWith(e), e.append(n), k(e);
		} else e === "ul" || e === "ol" ? k(n) : e === "blockquote" && (A(n, !0), t && n.replaceWith(...n.childNodes));
	}
	O(e, w, "p");
}
function j(e) {
	for (let t of [...e.querySelectorAll("p, h2, h3, li")].reverse()) {
		for (; t.lastChild && (T(t.lastChild) || C(t.lastChild) && t.lastChild.localName === "br");) t.lastChild.remove();
		for (; t.firstChild && C(t.firstChild) && t.firstChild.localName === "br";) t.firstChild.remove();
	}
	for (let t of [...e.querySelectorAll("strong, em, code, a, p, h2, h3, li")].reverse()) !t.textContent?.trim() && !t.querySelector("ul, ol") && t.remove();
	for (let t of [...e.querySelectorAll("ul, ol, blockquote")].reverse()) t.children.length || t.remove();
}
function M(e) {
	if (!e.trim()) return "";
	let t = document.createElement("template");
	t.innerHTML = e;
	let n = document.createElement("div");
	return E(t.content, n), D(n), A(n, !1), j(n), n.innerHTML;
}
function N(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function P(e) {
	return e.replace(/\r\n?/g, "\n").split(/\n\s*\n/).filter((e) => e.trim()).map((e) => `<p>${N(e).replace(/\n/g, "<br>")}</p>`).join("");
}
// dist/internal/markdown.js
var F = /^( *)([-*+]|\d{1,9}[.)])( +|$)(.*)$/, I = /^ {0,3}(#{1,6})(?: +(.*?))?(?: +#+)? *$/, L = /^ {0,3}> ?(.*)$/, R = /^ {0,3}(`{3,}|~{3,})/, te = /^ {0,3}([-*_])(?: *\1){2,} *$/;
function z(e, t = !0) {
	let n = [], r = (e) => `\u0000${n.push(e) - 1}\u0000`, i = e.replace(/\u0000/g, "");
	i = i.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (e, t, n) => {
		let i = /^ .* $/.test(n) && n.trim() ? n.slice(1, -1) : n;
		return r(`<code>${N(i)}</code>`);
	}), i = i.replace(/\\([!-/:-@[-`{-~])/g, (e, t) => r(N(t))), t && (i = i.replace(/\[((?:[^\]\\]|\\.)*)\]\(\s*(<[^>]*>|[^\s()]*(?:\([^\s()]*\)[^\s()]*)*)(?:\s+"[^"]*")?\s*\)/g, (e, t, n) => {
		let i = n.replace(/^<|>$/g, "");
		return r(`<a href="${N(i)}">${z(t, !1)}</a>`);
	}), i = i.replace(/<((?:https?:\/\/|mailto:)[^\s<>]+)>/g, (e, t) => r(`<a href="${N(t)}">${N(t)}</a>`))), i = N(i), i = i.replace(/(\*\*|__)(?=\S)([\s\S]*?\S)\1/g, "<strong>$2</strong>"), i = i.replace(/\*(?=\S)([\s\S]*?\S)\*/g, "<em>$1</em>"), i = i.replace(/(^|[^\p{L}\p{N}_])_(?=\S)([\s\S]*?\S)_(?![\p{L}\p{N}_])/gu, "$1<em>$2</em>"), i = i.replace(/(?:\\| {2,})\n/g, "<br>").replace(/ *\n */g, " ");
	for (let e = 0; e < 3 && i.includes("\0"); e++) i = i.replace(/\u0000(\d+)\u0000/g, (e, t) => n[Number(t)]);
	return i;
}
var B = (e) => /^ */.exec(e)[0].length, V = (e) => !e.trim();
function H(e, t) {
	let n = F.exec(e[t]), r = n[1].length, i = /\d/.test(n[2]), a = [], o = t;
	for (; o < e.length;) {
		let t = F.exec(e[o]);
		if (!t || t[1].length !== r || /\d/.test(t[2]) !== i) break;
		let n = r + t[2].length + Math.max(1, Math.min(t[3].length, 4)), s = [t[4]];
		for (o++; o < e.length;) {
			let t = e[o];
			if (V(t)) {
				let t = e.slice(o + 1).find((e) => !V(e));
				if (t === void 0 || B(t) < n) break;
				s.push(""), o++;
				continue;
			}
			if (B(t) >= n) {
				s.push(t.slice(n)), o++;
				continue;
			}
			let i = F.exec(t);
			if (i && i[1].length > r) s.push(t.slice(Math.min(B(t), n))), o++;
			else if (!i && !I.test(t) && !L.test(t) && !R.test(t) && s[s.length - 1] !== "") s.push(t.trim()), o++;
			else break;
		}
		for (a.push(s); o < e.length && V(e[o]);) {
			let t = e.slice(o).find((e) => !V(e)), n = t ? F.exec(t) : null;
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
function U(e) {
	let t = "", n = [], r = () => {
		n.length && (t += `<p>${z(n.join("\n").trim())}</p>`), n = [];
	}, i = 0;
	for (; i < e.length;) {
		let a = e[i];
		if (V(a)) {
			r(), i++;
			continue;
		}
		let o = R.exec(a);
		if (o) {
			r();
			let n = [];
			for (i++; i < e.length && !e[i].trimStart().startsWith(o[1]); i++) n.push(e[i]);
			i++, n.length && (t += `<p>${n.map((e) => e ? `<code>${N(e)}</code>` : "").join("<br>")}</p>`);
			continue;
		}
		let s = I.exec(a);
		if (s) {
			r();
			let e = s[1].length <= 2 ? 2 : 3;
			t += `<h${e}>${z(s[2] ?? "")}</h${e}>`, i++;
		} else if (te.test(a)) r(), i++;
		else if (L.test(a)) {
			r();
			let n = [];
			for (; i < e.length && (L.test(e[i]) || !V(e[i]) && n.length && !V(n[n.length - 1]) && !F.test(e[i]));) n.push(L.exec(e[i])?.[1] ?? e[i]), i++;
			t += `<blockquote>${U(n)}</blockquote>`;
		} else if (F.test(a) && (!n.length || /^ *(?:[-*+]|1[.)]) +\S/.test(a))) {
			r();
			let n = H(e, i), a = n.ordered ? "ol" : "ul";
			t += `<${a}>${n.items.map((e) => `<li>${U(e)}</li>`).join("")}</${a}>`, i = n.end;
		} else n.push(a), i++;
	}
	return r(), t;
}
function W(e) {
	return U(e.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"));
}
function G(e) {
	return e.replace(/[\\`*_[\]]/g, "\\$&");
}
function K(e) {
	return e.replace(/^(\s*)([#>+-])(?= |$)/gm, "$1\\$2").replace(/^(\s*\d+)([.)])(?= |$)/gm, "$1\\$2");
}
function q(e) {
	let t = "";
	for (let n of e.childNodes) {
		if (n.nodeType === 3) {
			t += G(n.data.replace(/\s+/g, " "));
			continue;
		}
		if (n.nodeType !== 1) continue;
		let e = n;
		switch (e.localName) {
			case "strong":
				t += J(q(e), "**");
				break;
			case "em":
				t += J(q(e), "*");
				break;
			case "code": {
				let n = e.textContent ?? "", r = "`".repeat(Math.max(0, ...[...n.matchAll(/`+/g)].map((e) => e[0].length)) + 1), i = /^`|`$/.test(n) ? " " : "";
				t += `${r}${i}${n}${i}${r}`;
				break;
			}
			case "a": {
				let n = e.getAttribute("href") ?? "";
				t += `[${q(e)}](${/[\s()<>]/.test(n) ? `<${n}>` : n})`;
				break;
			}
			case "br":
				t += "\\\n";
				break;
			default: t += q(e);
		}
	}
	return t;
}
function J(e, t) {
	let n = /^(\s*)([\s\S]*?)(\s*)$/.exec(e);
	return n[2] ? `${n[1]}${t}${n[2]}${t}${n[3]}` : e;
}
function Y(e) {
	let t = [];
	for (let n of e.children) switch (n.localName) {
		case "h2":
			t.push(`## ${q(n)}`);
			break;
		case "h3":
			t.push(`### ${q(n)}`);
			break;
		case "blockquote":
			t.push(Y(n).join("\n\n").split("\n").map((e) => e ? `> ${e}` : ">").join("\n"));
			break;
		case "ul":
		case "ol":
			t.push(X(n));
			break;
		default: t.push(K(q(n)));
	}
	return t;
}
function X(e) {
	let t = 1;
	return [...e.children].map((n) => {
		let r = e.localName === "ol" ? `${t++}.` : "-", i = " ".repeat(r.length + 1), a = [], o = [], s = document.createElement("div");
		for (let e of [...n.childNodes]) e.nodeType === 1 && /^(ul|ol)$/.test(e.localName) ? o.push(X(e)) : s.append(e.cloneNode(!0));
		return a.push(K(q(s))), `${r} ${[...a, ...o].join("\n").split("\n").map((e, t) => t ? e && i + e : e).join("\n")}`;
	}).join("\n");
}
function Z(e) {
	if (!e) return "";
	let t = document.createElement("template");
	t.innerHTML = e;
	let n = document.createElement("div");
	return n.append(t.content), Y(n).join("\n\n");
}
// dist/i18n/parts/load/components/bk-input-rich.js
a("en", "components/bk-input-rich", {
	cancel: "Cancel",
	content: "Content",
	richTextBlock: "Text style",
	richTextBold: "Bold",
	richTextBulletedList: "Bulleted list",
	richTextCode: "Code",
	richTextHeading2: "Heading 2",
	richTextHeading3: "Heading 3",
	richTextItalic: "Italic",
	richTextLink: "Link",
	richTextLinkAddress: "Link address",
	richTextLinkApply: "Apply link",
	richTextLinkInvalid: "Enter a web address, an email address or a path.",
	richTextLinkRemove: "Remove link",
	richTextNumberedList: "Numbered list",
	richTextParagraph: "Paragraph",
	richTextQuote: "Quote",
	richTextRequired: "Enter some text.",
	richTextTooLong: {
		by: "max",
		one: "Enter at most {max} character.",
		other: "Enter at most {max} characters."
	},
	richTextToolbar: "Formatting"
}), i("components/bk-input-rich", { de: () => import("./bk-input-rich-GTrFcpjr.js") });
// dist/components/bk-input-rich.js
var Q = /* @__PURE__ */ new Set([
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
]), ne = /* @__PURE__ */ new Set([
	"p",
	"h2",
	"h3"
]), re = [[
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
]], ie = {
	strong: "bold",
	b: "bold",
	em: "italic",
	i: "italic",
	code: "code",
	a: "link",
	h2: "h2",
	h3: "h3",
	blockquote: "quote"
}, ae = [
	[/^##$/, "h2"],
	[/^###$/, "h3"],
	[/^[-*]$/, "ul"],
	[/^1[.)]$/, "ol"],
	[/^>$/, "quote"]
], oe = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform), $ = class extends f {
	static properties = {
		...f.properties,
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
		size: {
			reflect: !0,
			useDefault: !0
		},
		format: {
			reflect: !0,
			useDefault: !0
		},
		maxlength: { type: Number },
		counter: {
			type: Boolean,
			reflect: !0
		},
		toolbarLabel: { attribute: "toolbar-label" },
		active: { state: !0 },
		linking: { state: !0 },
		linkHref: { state: !0 },
		linkError: { state: !0 }
	};
	defaultValue = "";
	i18n = new o(this);
	shown;
	saved = null;
	focusValue = "";
	focused = !1;
	textLength = 0;
	counterState = new c();
	constructor() {
		super(), this.value = "", this.label = "", this.hint = "", this.error = "", this.optional = !1, this.readonly = !1, this.counter = !1, this.size = "md", this.format = "html", this.active = /* @__PURE__ */ new Set(), this.linking = !1, this.linkHref = "", this.linkError = "", this.addEventListener("focusin", this.onFocusin), this.addEventListener("focusout", this.onFocusout), this.addEventListener("pointerdown", this.onCommandPointerdown), this.addEventListener("click", this.onCommandClick), this.addEventListener("input", this.onBlockEvent);
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return e.addEventListener("change", this.onBlockEvent), e;
	}
	static styles = [
		ee,
		m,
		h,
		p,
		n`
    .foot-end { color: var(--bk-input-rich-counter-color, var(--bk-input-counter-color, var(--bk-field-hint-color, var(--bk-text-muted)))); font-variant-numeric: tabular-nums; }
    .foot-end .warn { color: var(--bk-input-rich-counter-warning-color, var(--bk-input-counter-warning-color, var(--bk-warning-text))); }
    .foot-end .limit { color: var(--bk-input-rich-counter-limit-color, var(--bk-input-counter-limit-color, var(--bk-danger-text))); }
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
		} : this.maxlength !== void 0 && this.maxlength >= 0 && this.length > this.maxlength ? {
			flags: { tooLong: !0 },
			message: this.i18n.t("richTextTooLong", { max: this.maxlength })
		} : {
			flags: {},
			message: ""
		};
	}
	get length() {
		return this.textLength;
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
		if (super.willUpdate(e), (e.has("value") || e.has("format") || !this.hasUpdated) && (this.textLength = this.measure(this.value ?? "")), this.counter && this.counterState.update(this.i18n, this.textLength, this.maxlength, this.hasUpdated), e.has("format") && this.hasUpdated && (this.shown = void 0), (e.has("value") || e.has("format")) && this.value !== this.shown && this.format !== "markdown") {
			let e = M(this.value ?? "");
			e !== this.value && (this.value = e);
		}
	}
	updated(e) {
		super.updated(e);
		let t = this.editor;
		t && this.value !== this.shown && (t.innerHTML = this.format === "markdown" ? M(W(this.value ?? "")) : this.value, this.shown = this.value), this.syncSlottedToolbar();
	}
	syncSlottedToolbar() {
		for (let e of this.querySelectorAll("[slot='toolbar'][data-command='block'], [slot='toolbar'] [data-command='block']")) e.value !== this.block && (e.value = this.block);
		for (let e of this.querySelectorAll("[slot='toolbar'][data-command], [slot='toolbar'] [data-command]")) {
			let t = e.dataset.command;
			if (!Q.has(t)) continue;
			let n = this.active.has(t);
			"pressed" in e ? e.pressed = n : e.setAttribute("aria-pressed", String(n));
		}
	}
	measure(e) {
		let t = this.format === "markdown" ? W(e) : e, n = document.createElement("template");
		return n.innerHTML = M(t), (n.content.textContent ?? "").length;
	}
	readValue() {
		let e = this.editor;
		if (!e) return;
		let t = M(e.innerHTML), n = this.format === "markdown" ? Z(t) : t;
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
			let e = r.localName, t = ie[e];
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
				e ? (this.select(e), r("insertText", e.textContent ?? "")) : n && !n.collapsed && r("insertHTML", `<code>${N(n.toString())}</code>`);
				break;
			}
			case "link": {
				let e = t ? S(t) : "", i = this.around("a", n);
				i && n?.collapsed && this.select(i), e ? !i && n?.collapsed ? r("insertHTML", `<a href="${N(e)}">${N(t.trim())}</a>`) : r("createLink", e) : r("unlink");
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
		let t = this.renderRoot.querySelector(".link bk-input-text").value.trim(), n = S(t);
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
			if (t instanceof HTMLElement && t.dataset.command && Q.has(t.dataset.command)) return t.disabled ? null : t.dataset.command;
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
		t && (e.stopImmediatePropagation(), e.type === "change" && ne.has(t.value) && (this.execCommand(t.value), setTimeout(() => this.restoreSelection())));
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
		e.composedPath()[0] === this.editor && (this.focused = !1), t && (this.contains(t) || this.shadowRoot.contains(t)) || (this.focused = !1, this.removeAttribute("data-tool-focus"), this.value !== this.focusValue && (this.focusValue = this.value, l(this, "change")));
	};
	onInput(e) {
		e.inputType === "insertText" && (e.data === " " || e.data === "\xA0") && this.inputRule(), e.inputType?.startsWith("insertFrom") && this.tidy(), this.readValue();
	}
	inputRule() {
		let e = this.currentRange(), t = e?.startContainer;
		if (!e?.collapsed || t?.nodeType !== 3) return;
		let n = t.parentNode?.closest?.("p, div, li, h2, h3, blockquote");
		if (!n || n === this.editor || !/^(p|div)$/.test(n.localName) || n.closest("li, blockquote") || n.firstChild !== t) return;
		let r = t.data.slice(0, e.startOffset).replace(/[\s\u00a0]$/, ""), i = ae.find(([e]) => e.test(r));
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
		let r = t ? M(t) : P(n), i = /^<p>((?:(?!<\/?p>).)*)<\/p>$/s.exec(r)?.[1];
		r && document.execCommand("insertHTML", !1, i ?? r), this.tidy(), this.readValue();
	}
	onKeydown(e) {
		if (!(oe ? e.metaKey && !e.ctrlKey : e.ctrlKey && !e.metaKey) || e.altKey || e.isComposing) return;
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
      ${re.map((r) => e`<bk-divider></bk-divider>${r.map((r) => e`<bk-button
        variant="ghost" size=${n} icon=${r.icon} label=${this.i18n.t(r.label)} data-command=${r.command}
        .pressed=${this.active.has(r.command)} ?disabled=${t}></bk-button>`)}`)}
    </bk-toolbar>`;
	}
	renderLink() {
		if (!this.linking) return t;
		let n = this.size === "lg" ? "md" : "sm";
		return e`<div class="link" part="link" @keydown=${this.onLinkKeydown} @input=${this.stopEvent} @change=${this.stopEvent}>
      <form @submit=${this.onLinkSubmit} novalidate>
        <bk-input-text size=${n} aria-label=${this.i18n.t("richTextLinkAddress")} placeholder="https://"
          inputmode="url" value=${this.linkHref} error=${this.linkError} @input=${() => {
			this.linkError = "";
		}}></bk-input-text>
        <bk-button size=${n} type="submit" variant="solid" tone="accent">${this.i18n.t("richTextLinkApply")}</bk-button>
        ${this.linkHref ? e`<bk-button size=${n} variant="ghost" @click=${this.onLinkRemove}>${this.i18n.t("richTextLinkRemove")}</bk-button>` : t}
        <bk-button size=${n} variant="ghost" @click=${this.closeLink}>${this.i18n.t("cancel")}</bk-button>
      </form>
    </div>`;
	}
	render() {
		let n = this.error || this.validationText, i = this.invalid || !!this.error, a = this.counter ? this.counterState : void 0, o = [d(this.fieldHint(this.hint), n), a ? "counter" : void 0].filter(Boolean).join(" ") || void 0, s = this.isDisabled, c = e`<div class=${i ? "box has-error" : "box"} part="box">
      <div class="toolbar" part="toolbar"><slot name="toolbar">${this.renderToolbar()}</slot></div>
      ${this.renderLink()}
      <div class="area">
        ${this.placeholder && !this.value ? e`<div class="placeholder" part="placeholder" aria-hidden="true">${this.placeholder}</div>` : t}
        <div class="content" part="editor" id="control" role="textbox" aria-multiline="true"
          contenteditable=${this.editable ? "true" : "false"} tabindex=${s ? "-1" : "0"}
          aria-labelledby=${r(this.label ? "label" : void 0)} aria-label=${r(this.label ? void 0 : this.forwardedName)}
          aria-describedby=${r(o)} aria-placeholder=${r(this.placeholder || void 0)}
          aria-required=${this.required ? "true" : "false"} aria-invalid=${i ? "true" : "false"}
          aria-readonly=${this.readonly ? "true" : "false"} aria-disabled=${s ? "true" : "false"}
          @input=${this.onInput} @paste=${this.onPaste} @keydown=${this.onKeydown}></div>
      </div>
    </div>`;
		return e`<div @click=${this.onLabelClick}>${u({
			label: this.label,
			hint: this.fieldHint(this.hint),
			error: n,
			required: this.required,
			requiredText: this.requiredText,
			optional: this.optional,
			optionalText: this.optionalText,
			labelFor: "control",
			control: c,
			footEnd: a ? e`<span class=${a.level === 2 ? "limit" : a.level === 1 ? "warn" : ""} part="counter" aria-hidden="true">${a.visible}</span>
        <span class="sr-only" id="counter">${a.label}</span><span class="sr-only" aria-live="polite">${a.live}</span>` : void 0
		})}</div>`;
	}
};
s("bk-input-rich", $);
export { S as a, x as i, W as n, M as o, Z as r, $ as t };
