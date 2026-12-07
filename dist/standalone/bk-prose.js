import "./chunks/tokens-bv_cwaDR.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BMvn17E7.js";
import "./chunks/i18n-D71puL-b.js";
import "./chunks/late-DJv4GdOO.js";
import "./chunks/shortcuts-v5VSF5Se.js";
import "./chunks/clipboard-cpx4AFcG.js";
import "./chunks/events-CslF_ewR.js";
import "./chunks/slots-KrBbC9yh.js";
import "./chunks/if-defined-z_20pBRr.js";
import "./chunks/link-B4wBIz9J.js";
import "./chunks/loading-B37QBUkv.js";
import "./chunks/anchor-CNX3nt2F.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-CzXq7ZGL.js";
import "./bk-spinner.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./bk-button.js";
import "./chunks/check-BkWcIJJJ.js";
import "./chunks/copy-CJUeLP2K.js";
import "./chunks/error-BWRRZUg8.js";
import "./bk-message-source.js";
import { a as e, t, u as n } from "./chunks/lit-D8x-qXgH.js";
import { t as r } from "./chunks/define-BvAAyfAu.js";
import { t as i } from "./chunks/prose-BtTxkK06.js";
import { t as a } from "./chunks/styles-DasXxGNe.js";
import "./bk-code.js";
import "./bk-message-citation.js";
// dist/components/bk-prose.js
function o(e) {
	let t = [], n = [], r = "", i = () => {
		n.some((e) => e.trim()) && t.push(n.join("\n")), n = [];
	};
	for (let t of e.replace(/\r\n?/g, "\n").split("\n")) {
		let e = /^\s{0,3}(`{3,}|~{3,})/.exec(t);
		e && (!r || e[1][0] === r[0] && e[1].length >= r.length) && (r = r ? "" : e[1]), !r && !t.trim() ? i() : n.push(t);
	}
	return i(), t;
}
function s(e) {
	let t = "";
	for (let n of e.split("\n")) {
		let e = /^\s{0,3}(`{3,}|~{3,})/.exec(n);
		e && (!t || e[1][0] === t[0] && e[1].length >= t.length) && (t = t ? "" : e[1]);
	}
	return t ? `${e}\n${t}` : e;
}
var c = class extends t {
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
	children$;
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
			!this.html && !this.markdown && this.content && this.copyChildren(this.content);
		}), this.children$.observe(this, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0
		});
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.children$?.disconnect();
	}
	copyChildren(e) {
		let t = document.createElement("template");
		for (let e of this.childNodes) t.content.append(e.cloneNode(!0));
		this.enhance(t.content), e.replaceChildren(t.content);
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
  `
	];
	enhance(e, t) {
		let n = new Set([...t?.querySelectorAll("[id]") ?? [], ...e.querySelectorAll("[id]")].map((e) => e.id));
		for (let t of e.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
			if (t.id) continue;
			let e = (t.textContent ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section", r = e;
			for (let t = 2; n.has(r); t++) r = `${e}-${t}`;
			n.add(r), t.id = r;
		}
		for (let t of e.querySelectorAll("pre")) {
			let e = document.createElement("bk-code");
			e.copyable = !0;
			let n = /(?:^|\s)language-([\w+-]+)/.exec(t.querySelector("code")?.className ?? "")?.[1];
			n && (e.dataset.language = n);
			let r = t.querySelector("code");
			r?.querySelector("span[class]") ? e.html = r.innerHTML : e.textContent = t.textContent ?? "", t.replaceWith(e);
		}
		for (let t of e.querySelectorAll("a[data-citation]")) {
			let e = document.createElement("bk-message-citation");
			e.index = Number(t.dataset.citation) || 0, e.href = t.getAttribute("href") ?? "", e.heading = t.getAttribute("title") ?? "";
			for (let n of ["target", "rel"]) t.hasAttribute(n) && e.setAttribute(n, t.getAttribute(n));
			t.replaceWith(e);
		}
	}
	parsed(e) {
		let t = document.createElement("template");
		if (this.parse) t.innerHTML = this.parse(e);
		else {
			let n = document.createElement("p");
			n.textContent = e, t.content.append(n);
		}
		return this.enhance(t.content, this.content), [...t.content.childNodes];
	}
	renderMarkdown(e) {
		let t = this.markdown, n = o(t), r = this.streaming ? Math.max(0, n.length - 1) : n.length;
		(!t.startsWith(this.shown) || r < this.closed || !this.shown) && (e.replaceChildren(), this.closed = 0, this.openNodes = []);
		for (let e of this.openNodes) e.parentNode?.removeChild(e);
		if (this.openNodes = [], !this.streaming) e.replaceChildren(), e.append(...this.parsed(t));
		else {
			for (let t = this.closed; t < r; t++) e.append(...this.parsed(n[t]));
			this.streaming && n.length && (this.openNodes = this.parsed(s(n[n.length - 1])), e.append(...this.openNodes));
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
		(e.has("markdown") || e.has("parse") || e.has("streaming") && this.markdown) && (e.has("parse") && (this.shown = ""), this.markdown || this.shown ? this.renderMarkdown(t) : this.html || t.replaceChildren()), (e.has("html") || e.has("markdown")) && !this.markdown && (this.html ? (t.innerHTML = this.html, this.enhance(t)) : this.copyChildren(t)), (e.has("streaming") || e.has("markdown") || e.has("html")) && this.placeCaret(t);
	}
	render() {
		return e`<div class="content" part="content"></div>`;
	}
};
r("bk-prose", c);
export { c as BkProse, o as markdownBlocks };
