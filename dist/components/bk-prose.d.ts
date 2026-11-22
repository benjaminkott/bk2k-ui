import { LitElement, type PropertyValues } from "lit";
import "./bk-code.js";
/**
 * Formatted text from Markdown or a CMS: a reply in a chat, a help page, release notes. It takes
 * the HTML (`html`) and shows it in the type registers of the library: paragraphs, headings, lists,
 * links, inline code, tables, quotes, rules and images.
 *
 * ```js
 * prose.html = DOMPurify.sanitize(marked.parse(text));
 * ```
 *
 * `html` is not cleaned here: give it sanitized HTML only (DOMPurify, or HTML that the app made).
 *
 * - Each code block (`<pre>`) becomes a `<bk-code copyable>` (code that a highlighter marked with
 *   highlight.js class names keeps its colours): the copy button, its announcement
 *   and its label come from `bk-code`. A `language-*` class on the `<code>` is kept as
 *   `data-language` on the block; it shows no label.
 * - Prose keeps a readable line length (`--bk-prose-measure`); code blocks and tables take the
 *   full width and scroll sideways.
 * - Links and images stay as they are. `images` lists the images, for a viewer that opens on a
 *   click (`event.composedPath()[0]` is the image that was clicked). An image with `data-zoom`
 *   shows the zoom cursor: say so in the HTML for the images that open in a viewer.
 *
 * - `<mark>` is text marked as with a highlighter (the place a comment is about). An element with
 *   `data-mention` is a person named in the text ("@Mina Okafor"): a `<span>`, or an `<a>` that
 *   links to the person.
 *
 * Content, not a container: no background, border or padding of its own.
 *
 * @csspart content - The element that holds the HTML.
 * @cssprop --bk-prose-fg - Text colour (default inherited).
 * @cssprop --bk-prose-font-size - Font size of the text (default --bk-type-body).
 * @cssprop --bk-prose-line-height - Line height (default --bk-leading-body).
 * @cssprop --bk-prose-gap - Space after paragraphs, lists, code blocks and tables (default --bk-space-3).
 * @cssprop --bk-prose-measure - Widest a paragraph, list, quote or heading gets (default --bk-measure-prose).
 * @cssprop --bk-prose-muted - Colour of list markers and quotes (default --bk-text-muted).
 * @cssprop --bk-prose-link - Link colour (default --bk-accent-text).
 * @cssprop --bk-prose-code-bg - Background of inline code (default --bk-layer-sunken-bg).
 * @cssprop --bk-prose-quote-bg - Background of a quote (default --bk-layer-sunken-bg).
 * @cssprop --bk-prose-mark-bg - Background of marked text (default --bk-warning-solid at 30 %, so it shows on any surface).
 * @cssprop --bk-prose-mark-fg - Colour of marked text (default --bk-text, also in a quote: the tint needs the strong colour).
 * @cssprop --bk-prose-mention-bg - Background of a mention (default --bk-accent-soft).
 * @cssprop --bk-prose-mention-fg - Colour of a mention (default --bk-accent-text).
 * @cssprop --bk-prose-table-border - Cell borders of a table (default --bk-line-mid).
 * @cssprop --bk-prose-image-max-height - Highest an image gets (default none).
 * @cssprop --bk-prose-radius - Corner radius of quotes and images (default --bk-radius-md).
 *
 * @tag bk-prose
 */
export declare class BkProse extends LitElement {
    static properties: {
        html: {
            attribute: boolean;
        };
    };
    /** The formatted text as HTML. Not sanitized here. */
    html: string;
    constructor();
    private get content();
    /** The images in the text, in order. */
    get images(): HTMLImageElement[];
    static styles: import("lit").CSSResult[];
    protected updated(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-prose": BkProse;
    }
}
//# sourceMappingURL=bk-prose.d.ts.map