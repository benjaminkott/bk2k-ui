import { LitElement, type PropertyValues } from "lit";
import "./bk-code.js";
import "./bk-message-citation.js";
import "#bk/i18n/parts/en/components/bk-prose.js";
import "#bk/i18n/parts/de/components/bk-prose.js";
import "#bk/i18n/parts/load/components/bk-prose.js";
/**
 * Splits Markdown into its blocks: a blank line outside a code fence ends a block. The text of each
 * block has its lines unchanged.
 */
export declare function markdownBlocks(md: string): string[];
/** Adds a closing fence to a block whose code fence is still open, so the block renders as code while it grows. */
export declare function closeFence(block: string): string;
/**
 * Formatted text from Markdown or a CMS: a reply in a chat, a help page, release notes. It shows
 * the HTML (`html`) in the type registers of the library: paragraphs, headings, lists,
 * links, inline code, tables, quotes, rules and images.
 *
 * ```js
 * prose.html = DOMPurify.sanitize(marked.parse(text));
 * ```
 *
 * The component does not clean `html`. Set sanitized HTML only (DOMPurify, or HTML that the app made).
 *
 * **Text in the markup**: without `html` and `markdown`, the children of the element are the text.
 * The element shows a copy of them in its shadow root and copies them again when they change, so a
 * framework can keep rendering the children.
 *
 * ```html
 * <bk-prose><h2 id="setup">Setup</h2><p>…</p></bk-prose>
 * ```
 *
 * - The component sets an `id` from the text on a heading without one ("Getting started" → `getting-started`),
 *   unique in the text. `bk-nav-toc` lists the headings of a `bk-prose`.
 *
 * - The component turns each code block (`<pre>`) into a `<bk-code copyable>`. Code that a highlighter marked with
 *   highlight.js class names keeps its colours. The copy button, its announcement
 *   and its label come from `bk-code`. The component copies a `language-*` class of the `<code>` to
 *   `data-language` on the block. It shows no label.
 * - **Markdown blocks**: with `parse`, a code block in the language `markdown`, `md` or `mdown` gets a
 *   Source/Preview switch (a small `bk-segmented`) in the header of its `bk-code`. Source (default) shows the
 *   code. Preview shows the same text, parsed with `parse`, in a frame under the header. The copy button copies
 *   the Markdown source in both views. A Markdown block in a preview shows only as code, so a preview does not
 *   contain a preview, and the headings of a preview get no id (`bk-nav-toc` does not list them). The component
 *   parses the preview when the user selects it first. While `streaming` is set and the fence of the block is
 *   still open, the switch is disabled. Each block keeps its view while the text streams and when the
 *   component parses the text again.
 * - A definition list (`dl`) stacks: the term (`dt`) in semibold, the definition (`dd`) under it in body text without an indent,
 *   and the space of a paragraph between two entries.
 * - Prose has a readable line length (`--bk-prose-measure`). Code blocks and tables use the
 *   full width and scroll sideways.
 * - Code in a table cell does not break inside a word. Code without a space (a key) stays on one line.
 * - The component does not change links and images. `images` lists the images, for a viewer that opens on a
 *   click (`event.composedPath()[0]` is the image that the user clicked). An image with `data-zoom`
 *   shows the zoom cursor. Set it in the HTML for the images that open in a viewer.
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
 * - A link with `data-citation="1"` is a citation. The component turns it into a `<bk-message-citation>` marker
 *   with that number, the `href` of the link and its `title` as the name of the source.
 *
 * **Markdown that streams in**: set `parse` to the app's Markdown parser (it returns sanitized
 * HTML), then `markdown` to the text, or call `append(chunk)` for each chunk of a reply. While
 * `streaming` is set, the component parses again only the last block (after the last blank line) on each
 * chunk. The blocks before it keep their DOM nodes, so the text does not jump and the selection
 * does not change. A code fence that is still open renders as code. A caret shows at the end (decorative,
 * no blink with reduced motion). When `streaming` ends, the component parses the whole text once more, so
 * structures across blank lines (a loose list) are correct. Screen readers read the reply once,
 * when it is complete. `<bk-message status="streaming">` marks it busy.
 *
 * ```js
 * prose.parse = (md) => DOMPurify.sanitize(marked.parse(md));
 * prose.streaming = true;
 * for await (const chunk of reply) prose.append(chunk);
 * prose.streaming = false;
 * ```
 *
 * **Links to a heading** (`page.html#install`). The text is in a shadow root, so the component does the step of the
 * browser. It goes to the element of the address after its first text, also when the text arrives later. It does the
 * same on `hashchange` and on a click of a link to the current hash. It moves the focus there, so Tab continues from
 * the heading. It does not move a reader who already scrolled, clicked or typed. It does not move on reload, Back or
 * Forward, because the browser restores the position. An element of the document with the same id has priority. With
 * more than one `bk-prose`, the first one with the id gets the link, or the one that contains the clicked link.
 *
 * It is content, not a container, and has no background, border or padding of its own.
 *
 * @csspart content - The element that contains the HTML.
 * @csspart caret - The caret at the end of the text while `streaming`.
 * @csspart markdown - A Markdown code block with its Source/Preview switch: the `bk-code` and the preview.
 * @csspart preview - The preview of a Markdown code block.
 * @cssprop --bk-prose-fg - Text colour (default inherited).
 * @cssprop --bk-prose-font-size - Font size of the text (default --bk-type-body).
 * @cssprop --bk-prose-line-height - Line height (default --bk-line-height-body).
 * @cssprop --bk-prose-gap - Space after paragraphs, lists, code blocks and tables (default --bk-space-3). Between two blocks such as a code block and a table it is 1.5 times this space.
 * @cssprop --bk-prose-h1-size - Size of an `h1` (default --bk-type-h3).
 * @cssprop --bk-prose-h2-size - Size of an `h2` (default --bk-type-lead).
 * @cssprop --bk-prose-h3-size - Size of an `h3` (default --bk-type-lead).
 * @cssprop --bk-prose-heading-space-before - Space above a heading (default --bk-space-4, and more for a heading that is larger than --bk-type-lead).
 * @cssprop --bk-prose-heading-space-after - Space between a heading and its text (default --bk-space-2, and more for a larger heading).
 * @cssprop --bk-prose-h2-space-before - Space above an `h2`, the start of a section of a document (default --bk-prose-heading-space-before, else as for each heading).
 * @cssprop --bk-prose-measure - Maximum width of a paragraph, list, quote or heading (default --bk-measure-prose).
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
 * @cssprop --bk-prose-table-border - Frame of a table and the lines between its rows (default --bk-line-mid).
 * @cssprop --bk-prose-image-max-height - Maximum height of an image (default none).
 * @cssprop --bk-prose-scroll-margin - Space above a heading (or other element) with an id when a link scrolls to it (default the header height plus --bk-space-4).
 * @cssprop --bk-prose-radius - Corner radius of quotes, tables and images (default --bk-radius-md).
 * @cssprop --bk-prose-caret-color - Colour of the caret of `streaming` (default --bk-accent-solid).
 * @cssprop --bk-prose-caret-width - Width of the caret (default --bk-space-1-5).
 * @cssprop --bk-prose-preview-bg - Background of the preview of a Markdown block (default transparent: the surface below).
 * @cssprop --bk-prose-preview-border - Border colour of the preview (default --bk-code-border, else --bk-line, as the code block).
 * @cssprop --bk-prose-preview-radius - Corner radius of the preview (default --bk-code-radius, else --bk-radius-md, as the code block).
 * @cssprop --bk-prose-preview-padding-block - Space above and below the preview text (default --bk-code-padding-block, else --bk-space-3).
 * @cssprop --bk-prose-preview-padding-inline - Space before and after the preview text (default --bk-code-padding-inline, else --bk-space-4).
 * @cssprop --bk-prose-preview-max-height - Maximum height of the preview before it scrolls (default none).
 *
 * @keyboard ←, → - In the switch of a Markdown block: select Source or Preview.
 * @a11y The switch of a Markdown block is a `radiogroup` named "Markdown view". The preview follows the switch in the reading order.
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
    /** The text as Markdown, turned into HTML by `parse`. Replaces `html` when set. */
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
    /** The view of each Markdown block, by its source, so a block keeps it when the component parses the text again. */
    private views;
    /** True when the text has a Markdown block with a switch: `updateComplete` waits for the switch to load. */
    private switches;
    private i18n;
    /** Watches the children while they are the text. */
    private children$?;
    /** True after the first text. */
    private hadText;
    constructor();
    private get content();
    /** The images in the text, in order. */
    get images(): HTMLImageElement[];
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The element of the text with this id: the target of a link to `#id`. @internal */
    targetOf(id: string): HTMLElement | null;
    /** Tells the links of the page that the text changed. */
    private textChanged;
    /** Shows a copy of the children of the element: they are the text when `html` and `markdown` are empty. */
    private copyChildren;
    protected getUpdateComplete(): Promise<boolean>;
    /** Adds a chunk of Markdown at the end of `markdown`. */
    append(chunk: string): void;
    static styles: import("lit").CSSResult[];
    /** Turns the parsed HTML into the elements of the library: code blocks, citation markers. */
    private enhance;
    /**
     * A Markdown code block with a Source/Preview switch in the header of its `bk-code`. `open`: the fence of the block
     * is still open (`streaming`), so the switch is disabled.
     */
    private markdownBlock;
    /** Sets the texts of a switch in the current language. */
    private labelSwitch;
    /** Turns links with `data-citation` into citation markers. */
    private markCitations;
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