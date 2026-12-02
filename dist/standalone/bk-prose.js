import { o as e, p as t, t as n, u as r } from "./chunks/define-D5nfJz_H.js";
import { p as i, t as a } from "./chunks/styles-D8KtnTo9.js";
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
var c = class extends e {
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
	static styles = [a, t`
    :host {
      display: block; min-width: 0; color: var(--bk-prose-fg, inherit);
      font-size: var(--bk-prose-font-size, var(--bk-type-body)); line-height: var(--bk-prose-line-height, var(--bk-leading-body));
      --_bk-prose-gap: var(--bk-prose-gap, var(--bk-space-3));
      --_bk-prose-muted: var(--bk-prose-muted, var(--bk-text-muted));
      --_bk-prose-radius: var(--bk-prose-radius, var(--bk-radius-md));
    }
    .content { overflow-wrap: break-word; }
    .content > :first-child { margin-block-start: 0; }
    .content > :last-child { margin-block-end: 0; }
    p, ul, ol, dl, table, blockquote, figure, bk-code { margin: 0 0 var(--_bk-prose-gap); }
    .content > :is(p, ul, ol, dl, blockquote, h1, h2, h3, h4, h5, h6) { max-inline-size: var(--bk-prose-measure, var(--bk-measure-prose)); }
    h1, h2, h3, h4, h5, h6 {
      margin: var(--bk-space-4) 0 var(--bk-space-2); ${i}
      font-weight: var(--bk-weight-heading, var(--bk-weight-semibold));
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading); text-wrap-style: var(--bk-heading-wrap);
    }
    /* A heading with an id is a link target: it stops below a sticky header. */
    :is(h1, h2, h3, h4, h5, h6)[id] { scroll-margin-block-start: var(--bk-prose-scroll-margin, calc(var(--bk-height-header) + var(--bk-space-4))); }
    p, li, blockquote { text-wrap-style: var(--bk-body-wrap); }
    h1 { font-size: var(--bk-type-h3); }
    h2, h3 { font-size: var(--bk-type-lead); }
    h4, h5, h6 { font-size: inherit; }
    strong, b { font-weight: var(--bk-weight-semibold); }
    /* A lead-in such as "**Fix:**" followed by a list reads as one block. */
    p:has(+ ul, + ol) { margin-block-end: var(--bk-space-1); }
    ul, ol { padding-inline-start: var(--bk-space-5); }
    li + li { margin-block-start: var(--bk-space-1); }
    li::marker { color: var(--_bk-prose-muted); }
    li > p { margin: 0; }
    li > :is(ul, ol) { margin: var(--bk-space-1) 0 0; }
    hr { margin: var(--bk-space-4) 0; border: 0; border-block-start: var(--bk-border-width) solid var(--bk-line); }
    a { color: var(--bk-prose-link, var(--bk-accent-text)); text-underline-offset: 0.15em; }
    a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); border-radius: var(--bk-radius-sm); }
    /* Marked text and mentions are tinted pieces of the line: they wrap with it and do not make it taller. */
    mark, [data-mention] { padding: 0 var(--bk-space-0); border-radius: var(--bk-radius-xs); box-decoration-break: clone; -webkit-box-decoration-break: clone; }
    mark { background: var(--bk-prose-mark-bg, color-mix(in oklch, var(--bk-warning-solid) 30%, transparent)); color: var(--bk-prose-mark-fg, var(--bk-text)); }
    [data-mention] {
      background: var(--bk-prose-mention-bg, var(--bk-accent-soft)); color: var(--bk-prose-mention-fg, var(--bk-accent-text));
      font-weight: var(--bk-weight-medium); text-decoration: none; white-space: nowrap;
    }
    @media (forced-colors: active) { mark { background: Mark; color: MarkText; } [data-mention] { color: LinkText; } }
    code {
      padding: 0 var(--bk-space-1); border-radius: var(--bk-radius-sm); background: var(--bk-prose-code-bg, var(--bk-layer-sunken-bg));
      font-family: var(--bk-font-mono); font-size: 0.9em; overflow-wrap: anywhere;
    }
    img {
      display: block; max-inline-size: 100%; max-block-size: var(--bk-prose-image-max-height, none);
      object-fit: contain; border-radius: var(--_bk-prose-radius);
    }
    img[data-zoom] { cursor: zoom-in; }
    table { display: block; max-inline-size: 100%; overflow-x: auto; border-collapse: collapse; }
    th, td { padding: var(--bk-space-1) var(--bk-space-3); border: var(--bk-border-width) solid var(--bk-prose-table-border, var(--bk-line-mid)); text-align: start; vertical-align: top; }
    th { background: var(--bk-layer-sunken-bg); font-weight: var(--bk-weight-semibold); }
    /* A quote is a softly filled block, no bar on its edge. */
    blockquote {
      margin-inline: 0; padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--_bk-prose-radius);
      background: var(--bk-prose-quote-bg, var(--bk-layer-sunken-bg)); color: var(--_bk-prose-muted);
    }
    blockquote > :last-child { margin-block-end: 0; }
    /* A quote with its source: the figure is the filled block, the source stands under the words. */
    figure:has(> blockquote) {
      margin-inline: 0; max-inline-size: var(--bk-prose-measure, var(--bk-measure-prose)); padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--_bk-prose-radius);
      background: var(--bk-prose-quote-bg, var(--bk-layer-sunken-bg));
    }
    figure > blockquote { margin: 0; padding: 0; border-radius: 0; background: none; }
    figure > blockquote + figcaption {
      margin-block-start: var(--bk-prose-quote-source-gap, var(--bk-space-2));
      color: var(--bk-prose-quote-source-fg, var(--_bk-prose-muted)); font-size: var(--bk-prose-quote-source-size, var(--bk-type-small));
    }
    figure > blockquote + figcaption cite { font-style: normal; font-weight: var(--bk-weight-medium); color: var(--bk-prose-quote-cite-fg, var(--bk-prose-fg, var(--bk-text))); }
    /* The caret of a reply that is still streaming: a block at the end of the last line. */
    .caret {
      display: inline-block; inline-size: var(--bk-prose-caret-width, var(--bk-space-1-5)); block-size: 1em; margin-inline-start: var(--bk-space-0);
      vertical-align: text-bottom; border-radius: var(--bk-radius-xs); background: var(--bk-prose-caret-color, var(--bk-accent-solid));
      animation: bk-prose-caret 1s steps(2, jump-none) infinite;
    }
    @keyframes bk-prose-caret { 50% { opacity: 0; } }
    @media (prefers-reduced-motion: reduce) { .caret { animation: none; } }
    @media (forced-colors: active) { .caret { background: CanvasText; } }
  `];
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
		return r`<div class="content" part="content"></div>`;
	}
};
n("bk-prose", c);
export { c as BkProse, o as markdownBlocks };
