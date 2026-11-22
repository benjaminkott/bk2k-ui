import { a as e, f as t, l as n, t as r } from "./chunks/define-DuHOzgPA.js";
import { t as i } from "./chunks/styles-DGcyDZbc.js";
import "./bk-code.js";
// dist/components/bk-prose.js
var a = class extends e {
	static properties = { html: { attribute: !1 } };
	constructor() {
		super(), this.html = "";
	}
	get content() {
		return this.renderRoot?.querySelector(".content") ?? null;
	}
	get images() {
		return [...this.content?.querySelectorAll("img") ?? []];
	}
	static styles = [i, t`
    :host {
      display: block; min-width: 0; color: var(--bk-prose-fg, inherit);
      font-size: var(--bk-prose-font-size, var(--bk-type-body)); line-height: var(--bk-prose-line-height, var(--bk-leading-body));
      --_gap: var(--bk-prose-gap, var(--bk-space-3));
      --_muted: var(--bk-prose-muted, var(--bk-text-muted));
      --_radius: var(--bk-prose-radius, var(--bk-radius-md));
    }
    .content { overflow-wrap: break-word; }
    .content > :first-child { margin-block-start: 0; }
    .content > :last-child { margin-block-end: 0; }
    p, ul, ol, dl, table, blockquote, figure, bk-code { margin: 0 0 var(--_gap); }
    .content > :is(p, ul, ol, dl, blockquote, h1, h2, h3, h4, h5, h6) { max-inline-size: var(--bk-prose-measure, var(--bk-measure-prose)); }
    h1, h2, h3, h4, h5, h6 {
      margin: var(--bk-space-4) 0 var(--bk-space-2); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold));
      line-height: var(--bk-leading-heading); letter-spacing: var(--bk-tracking-heading);
    }
    h1 { font-size: var(--bk-type-h3); }
    h2, h3 { font-size: var(--bk-type-lead); }
    h4, h5, h6 { font-size: inherit; }
    strong, b { font-weight: var(--bk-weight-semibold); }
    /* A lead-in such as "**Fix:**" followed by a list reads as one block. */
    p:has(+ ul, + ol) { margin-block-end: var(--bk-space-1); }
    ul, ol { padding-inline-start: var(--bk-space-5); }
    li + li { margin-block-start: var(--bk-space-1); }
    li::marker { color: var(--_muted); }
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
      object-fit: contain; border-radius: var(--_radius);
    }
    img[data-zoom] { cursor: zoom-in; }
    table { display: block; max-inline-size: 100%; overflow-x: auto; border-collapse: collapse; }
    th, td { padding: var(--bk-space-1) var(--bk-space-3); border: var(--bk-border-width) solid var(--bk-prose-table-border, var(--bk-line-mid)); text-align: start; vertical-align: top; }
    th { background: var(--bk-layer-sunken-bg); font-weight: var(--bk-weight-semibold); }
    /* A quote is a softly filled block, no bar on its edge. */
    blockquote {
      margin-inline: 0; padding: var(--bk-space-2) var(--bk-space-3); border-radius: var(--_radius);
      background: var(--bk-prose-quote-bg, var(--bk-layer-sunken-bg)); color: var(--_muted);
    }
    blockquote > :last-child { margin-block-end: 0; }
  `];
	updated(e) {
		if (!e.has("html")) return;
		let t = this.content;
		t.innerHTML = this.html;
		for (let e of t.querySelectorAll("pre")) {
			let t = document.createElement("bk-code");
			t.copyable = !0;
			let n = /(?:^|\s)language-([\w+-]+)/.exec(e.querySelector("code")?.className ?? "")?.[1];
			n && (t.dataset.language = n);
			let r = e.querySelector("code");
			r?.querySelector("span[class]") ? t.html = r.innerHTML : t.textContent = e.textContent ?? "", e.replaceWith(t);
		}
	}
	render() {
		return n`<div class="content" part="content"></div>`;
	}
};
r("bk-prose", a);
export { a as BkProse };
