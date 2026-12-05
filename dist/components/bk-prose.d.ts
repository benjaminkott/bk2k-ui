import { LitElement, type PropertyValues } from "lit";
import "./bk-code.js";
import "./bk-message-citation.js";
/**
 * Splits Markdown into its blocks: a blank line outside a code fence ends a block. The text of each
 * block keeps its lines as they are.
 */
export declare function markdownBlocks(md: string): string[];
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
 * - A definition list (`dl`) stacks: the term (`dt`) in semibold, the definition (`dd`) under it in body text without an indent,
 *   and the space of a paragraph between two entries.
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
 * @cssprop --bk-prose-line-height - Line height (default --bk-line-height-body).
 * @cssprop --bk-prose-gap - Space after paragraphs, lists, code blocks and tables (default --bk-space-3).
 * @cssprop --bk-prose-measure - Widest a paragraph, list, quote or heading gets (default --bk-measure-prose).
 * @cssprop --bk-prose-term-fg - Colour of the term of a definition list (`dt`; default --bk-prose-fg, else --bk-text).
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
export declare class BkProse extends LitElement {
    static properties: {
        html: {
            attribute: boolean;
        };
        markdown: {
            attribute: boolean;
        };
        parse: {
            attribute: boolean;
        };
        streaming: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The formatted text as HTML. Not sanitized here. */
    html: string;
    /** The text as Markdown, turned into HTML by `parse`. Takes the place of `html` when set. */
    markdown: string;
    /** The app's Markdown parser: Markdown in, sanitized HTML out. Without it, each block shows as a plain paragraph. */
    parse: ((markdown: string) => string) | undefined;
    /** The text still grows: the component parses only the last block again, and a caret shows at the end. */
    streaming: boolean;
    /** The Markdown that is in the DOM, and how many of its blocks are final there. */
    private shown;
    private closed;
    /** The nodes of the last block, which the next chunk replaces. */
    private openNodes;
    private caret;
    /** Watches the children while they are the text. */
    private children$?;
    constructor();
    private get content();
    /** The images in the text, in order. */
    get images(): HTMLImageElement[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** Shows a copy of the children of the element: they are the text when `html` and `markdown` are empty. */
    private copyChildren;
    /** Adds a chunk of Markdown at the end of `markdown`. */
    append(chunk: string): void;
    static styles: import("lit").CSSResult[];
    /** Turns the parsed HTML into the elements of the library: code blocks, citation markers. */
    private enhance;
    /** The nodes of one block of Markdown, parsed and enhanced. */
    private parsed;
    /** Shows `markdown`: the blocks that are final stay in place, and the component parses the last one again. */
    private renderMarkdown;
    /** The caret goes at the end of the last text block. */
    private placeCaret;
    protected updated(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-prose": BkProse;
    }
}
//# sourceMappingURL=bk-prose.d.ts.map