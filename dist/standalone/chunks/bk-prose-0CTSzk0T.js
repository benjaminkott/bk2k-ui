import "./tokens-DZe6--6p.js";
import "./directive-CwRgozUW.js";
import "./style-map-BYZZXTL2.js";
import "./shortcuts-DTtDkZce.js";
import "./clipboard-835brO3l.js";
import "./events-CslF_ewR.js";
import "./slots-vm7512S3.js";
import "./if-defined-Jy3ojgpy.js";
import "./link--LWXu_Hm.js";
import "./loading-Dq5VQUWD.js";
import "./anchor-C2IuVVOp.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-Dh8JGv_L.js";
import "./../bk-spinner.js";
import "./resolve-length-HQYLQhYW.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import "./../bk-button.js";
import "./check-CGQetfNS.js";
import "./copy-BSHL7J1P.js";
import "./error-CTe8j4Kh.js";
import "./../bk-message-source.js";
import { a as e, t, u as n } from "./lit-CE6ENMV5.js";
import { t as r } from "./define-Dq2bu-mJ.js";
import { t as i } from "./prose-CXSU0gBN.js";
import { t as a } from "./styles-BzahBZEO.js";
import { t as o } from "./late-C5Ipl6jy.js";
import { c, l, t as s } from "./i18n-CCJgAyDO.js";
import "../bk-code.js";
import "../bk-message-citation.js";
// dist/internal/prose-target.js
var u = /* @__PURE__ */ new Set(), d, f, p, m, h, g = !1, _ = !1, v = () => window.navigation;
function y(e) {
	d = location.href, f = void 0, p = e;
}
function b() {
	d = p = void 0, f = location.href;
}
var x = (e) => e.getClientRects().length > 0;
function S() {
	_ || (_ = !0, requestAnimationFrame(async () => {
		await Promise.all([...u].flatMap((e) => [...e.shadowRoot.querySelectorAll("bk-code")].map((e) => e.updateComplete))), _ = !1;
		let e = function() {
			let e = location.hash.slice(1);
			if (!e) return [];
			try {
				let t = decodeURIComponent(e);
				return t === e ? [e] : [e, t];
			} catch {
				return [e];
			}
		}();
		if (!e.length || f === location.href) return;
		if (p !== void 0 && d === location.href && Math.abs(window.scrollY - p) > 1 || e.map((e) => document.getElementById(e)).find((e) => e && x(e))) return b();
		let t = function(e) {
			let t = [...u].sort((e, t) => e === h ? -1 : t === h ? 1 : e.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
			for (let n of e) for (let e of t) {
				let t = e.targetOf(n);
				if (t && x(t)) return t;
			}
			return null;
		}(e);
		t && (b(), h = void 0, function(e) {
			let t = matchMedia("(prefers-reduced-motion: reduce)").matches;
			e.scrollIntoView({
				block: "start",
				behavior: t ? "instant" : "auto"
			}), e.hasAttribute("tabindex") || (e.tabIndex = -1, e.dataset.proseTarget = "", e.addEventListener("blur", () => {
				e.removeAttribute("tabindex"), delete e.dataset.proseTarget;
			}, { once: !0 })), e.focus({ preventScroll: !0 });
		}(t));
	}));
}
function C() {
	if (m === location.href) return b();
	y(window.scrollY), S();
}
function w(e) {
	m = e.navigationType === "traverse" ? location.href : void 0;
}
function T() {
	location.hash && b();
}
function E(e) {
	if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
	let t = e.composedPath(), n = t.find((e) => e instanceof HTMLAnchorElement);
	!n || !n.hash || n.target && n.target !== "_self" || n.hasAttribute("download") || n.href.split("#")[0] === location.href.split("#")[0] && (h = t.find((e) => u.has(e)), n.hash === location.hash && (y(window.scrollY), S()));
}
var D = [
	"wheel",
	"touchstart",
	"pointerdown",
	"keydown"
];
function O(e) {
	let t = e ? "addEventListener" : "removeEventListener";
	window[t]("hashchange", C), window[t]("click", E);
	for (let e of D) window[t](e, T, {
		capture: !0,
		passive: !0
	});
	v()?.[t]("currententrychange", w);
}
function k(e) {
	f !== location.href && (e || d === location.href) && S();
}
// dist/internal/late/bk-prose.js
var A = {
	"bk-segmented": () => import("../bk-segmented.js"),
	"bk-segmented-item": () => import("../bk-segmented-item.js")
};
// dist/i18n/parts/load/components/bk-prose.js
l("en", "components/bk-prose", {
	content: "Content",
	proseMarkdownPreview: "Preview",
	proseMarkdownSource: "Source",
	proseMarkdownView: "Markdown view"
}), c("components/bk-prose", { de: () => import("./bk-prose-NM7daKsg.js") });
// dist/components/bk-prose.js
function j(e, t) {
	let n = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(t);
	return n ? e ? n[1][0] === e[0] && n[1].length >= e.length && !n[2].trim() ? "" : e : n[1][0] === "`" && n[2].includes("`") ? "" : n[1] : e;
}
function M(e) {
	let t = [], n = [], r = "", i = () => {
		n.some((e) => e.trim()) && t.push(n.join("\n")), n = [];
	};
	for (let t of e.replace(/\r\n?/g, "\n").split("\n")) !(r = j(r, t)) && !t.trim() ? i() : n.push(t);
	return i(), t;
}
function N(e) {
	let t = "";
	for (let n of e.split("\n")) t = j(t, n);
	return t ? `${e}
${t}` : e;
}
var P = /^(markdown|md|mdown)$/i, F = new o(A, "bk-segmented", "bk-segmented-item"), I = class extends t {
	static properties = {
		html: { attribute: !1 },
		markdown: { attribute: !1 },
		parse: { attribute: !1 },
		streaming: {
			type: Boolean,
			reflect: !0
		}
	};
	shown = "";
	closed = 0;
	openNodes = [];
	caret = null;
	views = /* @__PURE__ */ new Map();
	switches = !1;
	i18n = new s(this);
	children$;
	hadText = !1;
	constructor() {
		super(), this.html = "", this.markdown = "", this.streaming = !1;
	}
	get content() {
		return this.renderRoot?.querySelector(".content") ?? null;
	}
	get images() {
		return [...this.content?.querySelectorAll("img") ?? []];
	}
	connectedCallback() {
		super.connectedCallback(), this.children$ ??= new MutationObserver(() => {
			!this.html && !this.markdown && this.content && (this.copyChildren(this.content), this.textChanged(this.content));
		}), this.children$.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0
		}), function(e) {
			if (u.size || O(!0), u.add(e), g) return;
			g = !0;
			let [t] = performance.getEntriesByType("navigation");
			t?.type === "reload" || t?.type === "back_forward" ? f = location.href : y(0);
		}(this), this.hadText && k(!1);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.children$?.disconnect(), function(e) {
			u.delete(e), h === e && (h = void 0), u.size || O(!1);
		}(this);
	}
	targetOf(e) {
		return this.content?.querySelector(`[id="${CSS.escape(e)}"]`) ?? null;
	}
	textChanged(e) {
		e.firstElementChild && (k(!this.hadText), this.hadText = !0);
	}
	copyChildren(e) {
		let t = document.createElement("template");
		for (let e of this.childNodes) t.content.append(e.cloneNode(!0));
		this.enhance(t.content), e.replaceChildren(t.content);
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return this.switches && await F.start(), e;
	}
	append(e) {
		this.markdown = (this.markdown ?? "") + e;
	}
	static styles = [
		a,
		i,
		n`
    :host {
      display: block; min-width: 0; color: var(--bk-prose-fg, inherit);
      font-size: var(--bk-prose-font-size, var(--bk-type-body)); line-height: var(--bk-prose-line-height, var(--bk-line-height-body));
    }
    /* The caret of a reply that is still streaming: a block at the end of the last line. */
    .caret {
      display: inline-block; inline-size: var(--bk-prose-caret-width, var(--bk-space-1-5)); block-size: 1em; margin-inline-start: var(--bk-space-0);
      vertical-align: text-bottom; border-radius: var(--bk-radius-xs); background: var(--bk-prose-caret-color, var(--bk-accent-solid));
      animation: bk-prose-caret 1s steps(2, jump-none) infinite;
    }
    @keyframes bk-prose-caret { 50% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .caret { animation: none; } }
    @media (forced-colors: active) { .caret { background: CanvasText; } }
    /* A Markdown block: the bk-code with the switch in its header, and the preview under it in the same frame. */
    .markdown { margin: 0 0 var(--_bk-prose-gap); min-inline-size: 0; }
    .markdown > bk-code { margin: 0; }
    bk-segmented:not(:defined) { display: none; }
    .markdown.previewing > bk-code::part(pre) { display: none; }
    .markdown.previewing > bk-code::part(header) { padding-block-end: var(--bk-space-1); }
    .markdown.previewing > bk-code::part(base) { border-end-start-radius: 0; border-end-end-radius: 0; }
    .preview {
      min-inline-size: 0; overflow: auto; max-block-size: var(--bk-prose-preview-max-height, none);
      padding: var(--bk-prose-preview-padding-block, var(--bk-code-padding-block, var(--bk-space-3))) var(--bk-prose-preview-padding-inline, var(--bk-code-padding-inline, var(--bk-space-4)));
      background: var(--bk-prose-preview-bg, transparent);
      border: var(--bk-border-width) solid var(--bk-prose-preview-border, var(--bk-code-border, var(--bk-line)));
      border-block-start: 0;
      border-end-start-radius: var(--bk-prose-preview-radius, var(--bk-code-radius, var(--bk-radius-md)));
      border-end-end-radius: var(--bk-prose-preview-radius, var(--bk-code-radius, var(--bk-radius-md)));
    }
    .preview[hidden] { display: none; }
    @media (forced-colors: active) { .preview { border-color: CanvasText; } }
  `
	];
	enhance(e, t, n = {}) {
		if (!n.nested) {
			let n = new Set([...t?.querySelectorAll("[id]") ?? [], ...e.querySelectorAll("[id]")].map((e) => e.id));
			for (let t of e.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
				if (t.id) continue;
				let e = (t.textContent ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section", r = e;
				for (let t = 2; n.has(r); t++) r = `${e}-${t}`;
				n.add(r), t.id = r;
			}
		}
		let r = [...e.querySelectorAll("pre")];
		r.forEach((e, t) => {
			let i = document.createElement("bk-code");
			i.copyable = !0;
			let a = /(?:^|\s)language-([\w+-]+)/.exec(e.querySelector("code")?.className ?? "")?.[1];
			a && (i.dataset.language = a);
			let o = e.querySelector("code"), c = e.textContent ?? "";
			o?.querySelector("span[class]") ? i.html = o.innerHTML : i.textContent = c;
			let l = !n.nested && !!this.parse && !!a && P.test(a);
			e.replaceWith(l ? this.markdownBlock(i, c, !!n.open && t === r.length - 1) : i);
		}), this.markCitations(e);
		for (let t of e.querySelectorAll(":is(th, td) code")) /\s/.test(t.textContent ?? "") || (t.dataset.token = ""), t.previousSibling || (t.dataset.lead = "");
	}
	markdownBlock(e, t, n) {
		this.switches = !0, F.start();
		let r = document.createElement("div");
		r.className = "markdown", r.setAttribute("part", "markdown");
		let i = document.createElement("bk-segmented");
		i.slot = "actions", i.setAttribute("size", "sm"), n && i.setAttribute("disabled", "");
		for (let e of ["source", "preview"]) {
			let t = document.createElement("bk-segmented-item");
			t.setAttribute("value", e), i.append(t);
		}
		this.labelSwitch(i);
		let a = document.createElement("div");
		a.className = "content preview", a.setAttribute("part", "preview");
		let o = (e) => {
			let o = e === "preview" && !n;
			i.setAttribute("value", o ? "preview" : "source"), r.classList.toggle("previewing", o), a.hidden = !o, o && !a.hasChildNodes() && a.append(...this.parsed(t, { nested: !0 }));
		};
		return o(this.views.get(t) ?? "source"), i.addEventListener("change", () => {
			let e = i.value;
			this.views.set(t, e), o(e);
		}), i.addEventListener("input", (e) => e.stopPropagation()), e.append(i), r.append(e, a), r;
	}
	labelSwitch(e) {
		let t = (e, t) => {
			e && e.textContent !== t && (e.textContent = t);
		}, n = this.i18n.t("proseMarkdownView");
		e.getAttribute("aria-label") !== n && e.setAttribute("aria-label", n), t(e.querySelector("[value=source]"), this.i18n.t("proseMarkdownSource")), t(e.querySelector("[value=preview]"), this.i18n.t("proseMarkdownPreview"));
	}
	markCitations(e) {
		for (let t of e.querySelectorAll("a[data-citation]")) {
			let e = document.createElement("bk-message-citation");
			e.index = Number(t.dataset.citation) || 0, e.href = t.getAttribute("href") ?? "", e.heading = t.getAttribute("title") ?? "";
			for (let n of ["target", "rel"]) t.hasAttribute(n) && e.setAttribute(n, t.getAttribute(n));
			t.replaceWith(e);
		}
	}
	parsed(e, t = {}) {
		let n = document.createElement("template");
		if (this.parse) n.innerHTML = this.parse(e);
		else {
			let t = document.createElement("p");
			t.textContent = e, n.content.append(t);
		}
		return this.enhance(n.content, this.content, t), [...n.content.childNodes];
	}
	renderMarkdown(e) {
		let t = this.markdown, n = M(t), r = this.streaming ? Math.max(0, n.length - 1) : n.length;
		(!t.startsWith(this.shown) || r < this.closed || !this.shown) && (e.replaceChildren(), this.closed = 0, this.openNodes = []);
		for (let e of this.openNodes) e.parentNode?.removeChild(e);
		if (this.openNodes = [], !this.streaming) e.replaceChildren(), e.append(...this.parsed(t));
		else {
			for (let t = this.closed; t < r; t++) e.append(...this.parsed(n[t]));
			if (this.streaming && n.length) {
				let t = n[n.length - 1], r = N(t);
				this.openNodes = this.parsed(r, { open: r !== t }), e.append(...this.openNodes);
			}
		}
		this.closed = this.streaming ? r : 0, this.shown = this.streaming ? t : "";
	}
	placeCaret(e) {
		if (!this.streaming) {
			this.caret?.remove();
			return;
		}
		this.caret || (this.caret = document.createElement("span"), this.caret.className = "caret", this.caret.setAttribute("part", "caret"), this.caret.setAttribute("aria-hidden", "true"));
		let t = e;
		for (let n = e.lastElementChild; n && n !== this.caret && /^(p|ul|ol|li|h[1-6]|blockquote)$/.test(n.localName); n = n.lastElementChild) t = n;
		t.append(this.caret);
	}
	updated(e) {
		let t = this.content;
		if ((e.has("html") || e.has("markdown") && !this.markdown.startsWith(e.get("markdown") ?? "")) && this.views.clear(), (e.has("markdown") || e.has("parse") || e.has("streaming") && this.markdown) && (e.has("parse") && (this.shown = ""), this.markdown || this.shown ? this.renderMarkdown(t) : this.html || t.replaceChildren()), (e.has("html") || e.has("markdown")) && !this.markdown && (this.html ? (t.innerHTML = this.html, this.enhance(t)) : this.copyChildren(t)), (e.has("streaming") || e.has("markdown") || e.has("html")) && this.placeCaret(t), (e.has("markdown") || e.has("html") || e.has("parse")) && this.textChanged(t), this.switches) for (let e of t.querySelectorAll(".markdown > bk-code > bk-segmented")) this.labelSwitch(e);
	}
	render() {
		return e`<div class="content" part="content"></div>`;
	}
};
r("bk-prose", I);
export { N as n, M as r, I as t };
