import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { base, headingType } from "../internal/styles.js";
import "./bk-code.js";
import "./bk-message-citation.js";
/**
 * Splits Markdown into its blocks: a blank line outside a code fence ends a block. The text of each
 * block keeps its lines as they are.
 */
export function markdownBlocks(md) {
    const blocks = [];
    let lines = [];
    let fence = "";
    const end = () => {
        if (lines.some((l) => l.trim()))
            blocks.push(lines.join("\n"));
        lines = [];
    };
    for (const line of md.replace(/\r\n?/g, "\n").split("\n")) {
        const m = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
        if (m && (!fence || (m[1][0] === fence[0] && m[1].length >= fence.length)))
            fence = fence ? "" : m[1];
        if (!fence && !line.trim())
            end();
        else
            lines.push(line);
    }
    end();
    return blocks;
}
/** A block whose code fence is still open gets its closing fence, so it renders as code while it grows. */
function closeFence(block) {
    let fence = "";
    for (const line of block.split("\n")) {
        const m = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
        if (m && (!fence || (m[1][0] === fence[0] && m[1].length >= fence.length)))
            fence = fence ? "" : m[1];
    }
    return fence ? `${block}\n${fence}` : block;
}
/**
 * Formatted text from Markdown or a CMS: a reply in a chat, a help page, release notes. It takes
 * the HTML (`html`) and shows it in the type registers of the library: paragraphs, headings, lists,
 * links, inline code, tables, quotes, rules and images.
 *
 * ```js
 * prose.html = DOMPurify.sanitize(marked.parse(text));
 * ```
 *
 * The component does not clean `html`: give it sanitized HTML only (DOMPurify, or HTML that the app made).
 *
 * **Text in the markup**: without `html` and `markdown`, the children of the element are the text.
 * The element shows a copy of them in its shadow root and copies them again when they change, so a
 * framework can keep rendering the children.
 *
 * ```html
 * <bk-prose><h2 id="setup">Setup</h2><p>…</p></bk-prose>
 * ```
 *
 * - A heading without an `id` gets one from its text ("Getting started" → `getting-started`),
 *   unique in the text. `bk-nav-toc` lists the headings of a `bk-prose`.
 *
 * - Each code block (`<pre>`) becomes a `<bk-code copyable>` (code that a highlighter marked with
 *   highlight.js class names keeps its colours): the copy button, its announcement
 *   and its label come from `bk-code`. The component keeps a `language-*` class on the `<code>` as
 *   `data-language` on the block; it shows no label.
 * - Prose keeps a readable line length (`--bk-prose-measure`); code blocks and tables take the
 *   full width and scroll sideways.
 * - Links and images stay as they are. `images` lists the images, for a viewer that opens on a
 *   click (`event.composedPath()[0]` is the image that the user clicked). An image with `data-zoom`
 *   shows the zoom cursor: say so in the HTML for the images that open in a viewer.
 *
 * - `<mark>` is text marked as with a highlighter (the place a comment is about). An element with
 *   `data-mention` is a person named in the text ("@Mina Okafor"): a `<span>`, or an `<a>` that
 *   links to the person.
 * - A quote with its source is a `<figure>`: the `<blockquote>`, then a `<figcaption>` with the
 *   source. A `<cite>` in it is the name of the person or the work. A byline (author, role, date
 *   under a title) is a `bk-item` with a `bk-avatar`.
 *
 *   ```html
 *   <figure><blockquote><p>The export runs in the background now.</p></blockquote>
 *   <figcaption><cite>Alex Rivera</cite>, Product lead</figcaption></figure>
 *   ```
 * - A link with `data-citation="1"` is a citation: it becomes a `<bk-message-citation>` marker
 *   with that number, the `href` of the link and its `title` as the name of the source.
 *
 * **Markdown that streams in**: set `parse` to the app's Markdown parser (it returns sanitized
 * HTML), then `markdown` to the text, or call `append(chunk)` for each chunk of a reply. While
 * `streaming` is set, the component parses only the last block (after the last blank line) again on each
 * chunk: the blocks before it keep their DOM nodes, so the text does not jump and a selection
 * stays. A code fence that is still open renders as code. A caret shows at the end (decorative,
 * no blink with reduced motion). When `streaming` ends, the component parses the whole text once more, so
 * structures across blank lines (a loose list) come out right. Screen readers hear the reply once,
 * complete: `<bk-message status="streaming">` marks it busy.
 *
 * ```js
 * prose.parse = (md) => DOMPurify.sanitize(marked.parse(md));
 * prose.streaming = true;
 * for await (const chunk of reply) prose.append(chunk);
 * prose.streaming = false;
 * ```
 *
 * Content, not a container: no background, border or padding of its own.
 *
 * @csspart content - The element that holds the HTML.
 * @csspart caret - The caret at the end of the text while `streaming`.
 * @cssprop --bk-prose-fg - Text colour (default inherited).
 * @cssprop --bk-prose-font-size - Font size of the text (default --bk-type-body).
 * @cssprop --bk-prose-line-height - Line height (default --bk-leading-body).
 * @cssprop --bk-prose-gap - Space after paragraphs, lists, code blocks and tables (default --bk-space-3).
 * @cssprop --bk-prose-measure - Widest a paragraph, list, quote or heading gets (default --bk-measure-prose).
 * @cssprop --bk-prose-muted - Colour of list markers and quotes (default --bk-text-muted).
 * @cssprop --bk-prose-link - Link colour (default --bk-accent-text).
 * @cssprop --bk-prose-code-bg - Background of inline code (default --bk-layer-sunken-bg).
 * @cssprop --bk-prose-quote-bg - Background of a quote (default --bk-layer-sunken-bg).
 * @cssprop --bk-prose-quote-source-gap - Space between a quote and its source (default --bk-space-2).
 * @cssprop --bk-prose-quote-source-fg - Colour of the source of a quote (default --bk-prose-muted).
 * @cssprop --bk-prose-quote-source-size - Size of the source of a quote (default --bk-type-small).
 * @cssprop --bk-prose-quote-cite-fg - Colour of the `<cite>` name in the source (default --bk-prose-fg, else --bk-text).
 * @cssprop --bk-prose-mark-bg - Background of marked text (default --bk-warning-solid at 30 %, so it shows on any surface).
 * @cssprop --bk-prose-mark-fg - Colour of marked text (default --bk-text, also in a quote: the tint needs the strong colour).
 * @cssprop --bk-prose-mention-bg - Background of a mention (default --bk-accent-soft).
 * @cssprop --bk-prose-mention-fg - Colour of a mention (default --bk-accent-text).
 * @cssprop --bk-prose-table-border - Cell borders of a table (default --bk-line-mid).
 * @cssprop --bk-prose-image-max-height - Highest an image gets (default none).
 * @cssprop --bk-prose-scroll-margin - Space above a heading with an id when a link scrolls to it (default the header height plus --bk-space-4).
 * @cssprop --bk-prose-radius - Corner radius of quotes and images (default --bk-radius-md).
 * @cssprop --bk-prose-caret-color - Colour of the caret of `streaming` (default --bk-accent-solid).
 * @cssprop --bk-prose-caret-width - Width of the caret (default --bk-space-1-5).
 *
 * @tag bk-prose
 */
export class BkProse extends LitElement {
    static properties = {
        html: { attribute: false },
        markdown: { attribute: false },
        parse: { attribute: false },
        streaming: { type: Boolean, reflect: true },
    };
    /** The Markdown that is in the DOM, and how many of its blocks are final there. */
    shown = "";
    closed = 0;
    /** The nodes of the last block, which the next chunk replaces. */
    openNodes = [];
    caret = null;
    /** Watches the children while they are the text. */
    children$;
    constructor() {
        super();
        this.html = "";
        this.markdown = "";
        this.streaming = false;
    }
    get content() {
        return this.renderRoot?.querySelector(".content") ?? null;
    }
    /** The images in the text, in order. */
    get images() {
        return [...(this.content?.querySelectorAll("img") ?? [])];
    }
    connectedCallback() {
        super.connectedCallback();
        this.children$ ??= new MutationObserver(() => {
            if (!this.html && !this.markdown && this.content)
                this.copyChildren(this.content);
        });
        this.children$.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this.children$?.disconnect();
    }
    /** Shows a copy of the children of the element: they are the text when `html` and `markdown` are empty. */
    copyChildren(content) {
        const tpl = document.createElement("template");
        for (const node of this.childNodes)
            tpl.content.append(node.cloneNode(true));
        this.enhance(tpl.content);
        content.replaceChildren(tpl.content);
    }
    /** Adds a chunk of Markdown at the end of `markdown`. */
    append(chunk) {
        this.markdown = (this.markdown ?? "") + chunk;
    }
    static styles = [base, css `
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
      margin: var(--bk-space-4) 0 var(--bk-space-2); ${headingType}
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
    /** Turns the parsed HTML into the elements of the library: code blocks, citation markers. */
    enhance(root, beside) {
        // `beside`: the text that the component already shows, when `root` is a block that it adds to it.
        const taken = new Set([...(beside?.querySelectorAll("[id]") ?? []), ...root.querySelectorAll("[id]")].map((el) => el.id));
        for (const h of root.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
            if (h.id)
                continue;
            const slug = (h.textContent ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
                .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
            let id = slug;
            for (let n = 2; taken.has(id); n++)
                id = `${slug}-${n}`;
            taken.add(id);
            h.id = id;
        }
        for (const pre of root.querySelectorAll("pre")) {
            const block = document.createElement("bk-code");
            block.copyable = true;
            const lang = /(?:^|\s)language-([\w+-]+)/.exec(pre.querySelector("code")?.className ?? "")?.[1];
            if (lang)
                block.dataset.language = lang;
            // Code that a highlighter marked keeps its spans; bk-code keeps only those and the text.
            const code = pre.querySelector("code");
            if (code?.querySelector("span[class]"))
                block.html = code.innerHTML;
            else
                block.textContent = pre.textContent ?? "";
            pre.replaceWith(block);
        }
        for (const a of root.querySelectorAll("a[data-citation]")) {
            const marker = document.createElement("bk-message-citation");
            marker.index = Number(a.dataset.citation) || 0;
            marker.href = a.getAttribute("href") ?? "";
            marker.heading = a.getAttribute("title") ?? "";
            for (const name of ["target", "rel"])
                if (a.hasAttribute(name))
                    marker.setAttribute(name, a.getAttribute(name));
            a.replaceWith(marker);
        }
    }
    /** The nodes of one block of Markdown, parsed and enhanced. */
    parsed(markdown) {
        const tpl = document.createElement("template");
        if (this.parse)
            tpl.innerHTML = this.parse(markdown);
        else {
            const p = document.createElement("p");
            p.textContent = markdown;
            tpl.content.append(p);
        }
        this.enhance(tpl.content, this.content);
        return [...tpl.content.childNodes];
    }
    /** Shows `markdown`: the blocks that are final stay in place, and the component parses the last one again. */
    renderMarkdown(content) {
        const md = this.markdown;
        const blocks = markdownBlocks(md);
        const closed = this.streaming ? Math.max(0, blocks.length - 1) : blocks.length;
        if (!md.startsWith(this.shown) || closed < this.closed || !this.shown) {
            content.replaceChildren();
            this.closed = 0;
            this.openNodes = [];
        }
        for (const n of this.openNodes)
            n.parentNode?.removeChild(n);
        this.openNodes = [];
        if (!this.streaming) {
            // The component parses a complete text as a whole.
            content.replaceChildren();
            content.append(...this.parsed(md));
        }
        else {
            for (let i = this.closed; i < closed; i++)
                content.append(...this.parsed(blocks[i]));
            if (this.streaming && blocks.length) {
                this.openNodes = this.parsed(closeFence(blocks[blocks.length - 1]));
                content.append(...this.openNodes);
            }
        }
        this.closed = this.streaming ? closed : 0;
        this.shown = this.streaming ? md : "";
    }
    /** The caret goes at the end of the last text block. */
    placeCaret(content) {
        if (!this.streaming) {
            this.caret?.remove();
            return;
        }
        if (!this.caret) {
            this.caret = document.createElement("span");
            this.caret.className = "caret";
            this.caret.setAttribute("part", "caret");
            this.caret.setAttribute("aria-hidden", "true");
        }
        let target = content;
        for (let el = content.lastElementChild; el && el !== this.caret && /^(p|ul|ol|li|h[1-6]|blockquote)$/.test(el.localName); el = el.lastElementChild)
            target = el;
        target.append(this.caret);
    }
    updated(changed) {
        const content = this.content;
        if (changed.has("markdown") || changed.has("parse") || (changed.has("streaming") && this.markdown)) {
            if (changed.has("parse"))
                this.shown = "";
            if (this.markdown || this.shown)
                this.renderMarkdown(content);
            else if (!this.html)
                content.replaceChildren();
        }
        if ((changed.has("html") || changed.has("markdown")) && !this.markdown) {
            if (this.html) {
                content.innerHTML = this.html;
                this.enhance(content);
            }
            else
                this.copyChildren(content);
        }
        if (changed.has("streaming") || changed.has("markdown") || changed.has("html"))
            this.placeCaret(content);
    }
    render() {
        return html `<div class="content" part="content"></div>`;
    }
}
define("bk-prose", BkProse);
//# sourceMappingURL=bk-prose.js.map