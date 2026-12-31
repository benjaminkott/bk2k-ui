import { css, html, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { mutationObserver } from "../internal/server.js";
import { define } from "../internal/define.js";
import { proseStyles } from "../internal/prose.js";
import { addProseTarget, proseTextChanged, removeProseTarget } from "../internal/prose-target.js";
import { base } from "../internal/styles.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-prose.js";
import { LocalizeController } from "../i18n.js";
import type { BkSegmented } from "./bk-segmented.js";
import "./bk-code.js";
import "./bk-message-citation.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-prose.js";
import "#bk/i18n/parts/de/components/bk-prose.js";
import "#bk/i18n/parts/load/components/bk-prose.js";
// end of texts

/**
 * The fence that is open after `line`, when `fence` is open before it ("" for none). As in CommonMark, a closing fence
 * has at least the length of the opening fence and no info string, and the info string of a backtick fence has no backtick.
 */
function nextFence(fence: string, line: string) {
  const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
  if (!m) return fence;
  if (!fence) return m[1][0] === "`" && m[2].includes("`") ? "" : m[1];
  return m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim() ? "" : fence;
}

/**
 * Splits Markdown into its blocks: a blank line outside a code fence ends a block. The text of each
 * block has its lines unchanged.
 */
export function markdownBlocks(md: string): string[] {
  const blocks: string[] = [];
  let lines: string[] = [];
  let fence = "";
  const end = () => {
    if (lines.some((l) => l.trim())) blocks.push(lines.join("\n"));
    lines = [];
  };
  for (const line of md.replace(/\r\n?/g, "\n").split("\n")) {
    fence = nextFence(fence, line);
    if (!fence && !line.trim()) end();
    else lines.push(line);
  }
  end();
  return blocks;
}

/** Adds a closing fence to a block whose code fence is still open, so the block renders as code while it grows. */
export function closeFence(block: string) {
  let fence = "";
  for (const line of block.split("\n")) fence = nextFence(fence, line);
  return fence ? `${block}\n${fence}` : block;
}

/** The languages of a code block that `bk-prose` can show as a preview. */
const MARKDOWN = /^(markdown|md|mdown)$/i;

/** The switch of a Markdown block: it loads when a text has such a block. */
const previewParts = new LateLoad(lateParts, "bk-segmented", "bk-segmented-item");

/** How `enhance()` treats the code blocks of a text. */
interface EnhanceOptions {
  /** The text is the preview of a Markdown block: its Markdown blocks show only as code, and its headings get no id. */
  nested?: boolean;
  /** The last code block has a fence that is still open (`streaming`). */
  open?: boolean;
}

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
export class BkProse extends BkElement {
  static properties = {
    html: { attribute: false },
    markdown: { attribute: false },
    parse: { attribute: false },
    streaming: { type: Boolean, reflect: true },
  };

  /** The formatted text as HTML. Not sanitized here. */
  declare html: string;
  /** The text as Markdown, turned into HTML by `parse`. Replaces `html` when set. */
  declare markdown: string;
  /** The app's Markdown parser: Markdown in, sanitized HTML out. Without it, each block shows as a plain paragraph. */
  declare parse: ((markdown: string) => string) | undefined;
  /** The text still grows: the component parses only the last block again, and a caret shows at the end. */
  declare streaming: boolean;

  /** The Markdown that is in the DOM, and how many of its blocks are final there. */
  private shown = "";
  private closed = 0;
  /** The nodes of the last block, which the next chunk replaces. */
  private openNodes: Node[] = [];
  private caret: HTMLElement | null = null;
  /** The view of each Markdown block, by its source, so a block keeps it when the component parses the text again. */
  private views = new Map<string, string>();
  /** True when the text has a Markdown block with a switch: `updateComplete` waits for the switch to load. */
  private switches = false;
  private i18n = new LocalizeController(this);
  /** Watches the children while they are the text. */
  private children$?: MutationObserver;
  /** True after the first text. */
  private hadText = false;

  constructor() {
    super();
    this.html = "";
    this.markdown = "";
    this.streaming = false;
  }

  private get content() {
    return this.renderRoot?.querySelector<HTMLElement>(".content") ?? null;
  }

  /** The images in the text, in order. */
  get images(): HTMLImageElement[] {
    return [...(this.content?.querySelectorAll("img") ?? [])];
  }

  connectedCallback() {
    super.connectedCallback();
    this.children$ ??= mutationObserver(() => {
      if (!this.html && !this.markdown && this.content) {
        this.copyChildren(this.content);
        this.textChanged(this.content);
      }
    });
    this.children$.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
    addProseTarget(this);
    // An element that moves keeps its text.
    if (this.hadText) proseTextChanged(false);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.children$?.disconnect();
    removeProseTarget(this);
  }

  /** The element of the text with this id: the target of a link to `#id`. @internal */
  targetOf(id: string): HTMLElement | null {
    return this.content?.querySelector<HTMLElement>(`[id="${CSS.escape(id)}"]`) ?? null;
  }

  /** Tells the links of the page that the text changed. */
  private textChanged(content: HTMLElement) {
    if (!content.firstElementChild) return;
    proseTextChanged(!this.hadText);
    this.hadText = true;
  }

  /** Shows a copy of the children of the element: they are the text when `html` and `markdown` are empty. */
  private copyChildren(content: HTMLElement) {
    const tpl = document.createElement("template");
    for (const node of this.childNodes) tpl.content.append(node.cloneNode(true));
    this.enhance(tpl.content);
    content.replaceChildren(tpl.content);
  }

  protected override async settling() {
    if (this.switches) await previewParts.start();
  }

  /** Adds a chunk of Markdown at the end of `markdown`. */
  append(chunk: string) {
    this.markdown = (this.markdown ?? "") + chunk;
  }

  static styles = [base, proseStyles, css`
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
  `];

  /** Turns the parsed HTML into the elements of the library: code blocks, citation markers. */
  private enhance(root: ParentNode, beside?: ParentNode | null, options: EnhanceOptions = {}) {
    // `beside`: the text that the component already shows, when `root` is a block that it adds to it.
    if (!options.nested) {
      const taken = new Set([...(beside?.querySelectorAll("[id]") ?? []), ...root.querySelectorAll("[id]")].map((el) => el.id));
      for (const h of root.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6")) {
        if (h.id) continue;
        const slug = (h.textContent ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
          .replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
        let id = slug;
        for (let n = 2; taken.has(id); n++) id = `${slug}-${n}`;
        taken.add(id);
        h.id = id;
      }
    }
    const pres = [...root.querySelectorAll("pre")];
    pres.forEach((pre, i) => {
      const block = document.createElement("bk-code");
      block.copyable = true;
      const lang = /(?:^|\s)language-([\w+-]+)/.exec(pre.querySelector("code")?.className ?? "")?.[1];
      if (lang) block.dataset.language = lang;
      // Code that a highlighter marked keeps its spans; bk-code keeps only those and the text.
      const code = pre.querySelector("code");
      const source = pre.textContent ?? "";
      if (code?.querySelector("span[class]")) block.html = code.innerHTML;
      else block.textContent = source;
      const markdown = !options.nested && !!this.parse && !!lang && MARKDOWN.test(lang);
      pre.replaceWith(markdown ? this.markdownBlock(block, source, !!options.open && i === pres.length - 1) : block);
    });
    this.markCitations(root);
    for (const code of root.querySelectorAll<HTMLElement>(":is(th, td) code")) {
      if (!/\s/.test(code.textContent ?? "")) code.dataset.token = "";
      if (!code.previousSibling) code.dataset.lead = "";
    }
  }

  /**
   * A Markdown code block with a Source/Preview switch in the header of its `bk-code`. `open`: the fence of the block
   * is still open (`streaming`), so the switch is disabled.
   */
  private markdownBlock(block: HTMLElement, source: string, open: boolean) {
    this.switches = true;
    void previewParts.start();
    const wrap = document.createElement("div");
    wrap.className = "markdown";
    wrap.setAttribute("part", "markdown");
    const group = document.createElement("bk-segmented");
    group.slot = "actions";
    group.setAttribute("size", "sm");
    if (open) group.setAttribute("disabled", "");
    for (const value of ["source", "preview"]) {
      const item = document.createElement("bk-segmented-item");
      item.setAttribute("value", value);
      group.append(item);
    }
    this.labelSwitch(group);
    const preview = document.createElement("div");
    preview.className = "content preview";
    preview.setAttribute("part", "preview");
    const show = (view: string) => {
      const previewing = view === "preview" && !open;
      group.setAttribute("value", previewing ? "preview" : "source");
      wrap.classList.toggle("previewing", previewing);
      preview.hidden = !previewing;
      // The component parses the preview when the user selects it first.
      if (previewing && !preview.hasChildNodes()) preview.append(...this.parsed(source, { nested: true }));
    };
    show(this.views.get(source) ?? "source");
    group.addEventListener("change", () => {
      const view = (group as BkSegmented).value;
      this.views.set(source, view);
      show(view);
    });
    // The switch is a part of this element: its `input` does not leave it.
    group.addEventListener("input", (e) => e.stopPropagation());
    block.append(group);
    wrap.append(block, preview);
    return wrap;
  }

  /** Sets the texts of a switch in the current language. */
  private labelSwitch(group: Element) {
    const set = (el: Element | null, text: string) => {
      if (el && el.textContent !== text) el.textContent = text;
    };
    const name = this.i18n.t("proseMarkdownView");
    if (group.getAttribute("aria-label") !== name) group.setAttribute("aria-label", name);
    set(group.querySelector("[value=source]"), this.i18n.t("proseMarkdownSource"));
    set(group.querySelector("[value=preview]"), this.i18n.t("proseMarkdownPreview"));
  }

  /** Turns links with `data-citation` into citation markers. */
  private markCitations(root: ParentNode) {
    for (const a of root.querySelectorAll<HTMLAnchorElement>("a[data-citation]")) {
      const marker = document.createElement("bk-message-citation");
      marker.index = Number(a.dataset.citation) || 0;
      marker.href = a.getAttribute("href") ?? "";
      marker.heading = a.getAttribute("title") ?? "";
      for (const name of ["target", "rel"] as const) if (a.hasAttribute(name)) marker.setAttribute(name, a.getAttribute(name)!);
      a.replaceWith(marker);
    }
  }

  /** The nodes of one block of Markdown, parsed and enhanced. */
  private parsed(markdown: string, options: EnhanceOptions = {}): Node[] {
    const tpl = document.createElement("template");
    if (this.parse) tpl.innerHTML = this.parse(markdown);
    else {
      const p = document.createElement("p");
      p.textContent = markdown;
      tpl.content.append(p);
    }
    this.enhance(tpl.content, this.content, options);
    return [...tpl.content.childNodes];
  }

  /** Shows `markdown`: the blocks that are final stay in place, and the component parses the last one again. */
  private renderMarkdown(content: HTMLElement) {
    const md = this.markdown;
    const blocks = markdownBlocks(md);
    const closed = this.streaming ? Math.max(0, blocks.length - 1) : blocks.length;
    if (!md.startsWith(this.shown) || closed < this.closed || !this.shown) {
      content.replaceChildren();
      this.closed = 0;
      this.openNodes = [];
    }
    for (const n of this.openNodes) n.parentNode?.removeChild(n);
    this.openNodes = [];
    if (!this.streaming) {
      // The component parses a complete text as a whole.
      content.replaceChildren();
      content.append(...this.parsed(md));
    } else {
      for (let i = this.closed; i < closed; i++) content.append(...this.parsed(blocks[i]));
      if (this.streaming && blocks.length) {
        const last = blocks[blocks.length - 1];
        const closedLast = closeFence(last);
        this.openNodes = this.parsed(closedLast, { open: closedLast !== last });
        content.append(...this.openNodes);
      }
    }
    this.closed = this.streaming ? closed : 0;
    this.shown = this.streaming ? md : "";
  }

  /** The caret goes at the end of the last text block. */
  private placeCaret(content: HTMLElement) {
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
    let target: Element = content;
    for (let el = content.lastElementChild; el && el !== this.caret && /^(p|ul|ol|li|h[1-6]|blockquote)$/.test(el.localName); el = el.lastElementChild) target = el;
    target.append(this.caret);
  }

  protected updated(changed: PropertyValues<this>) {
    const content = this.content!;
    // A new text (not the same text with more at its end) forgets the views of the Markdown blocks.
    if (changed.has("html") || (changed.has("markdown") && !this.markdown.startsWith(changed.get("markdown") ?? ""))) this.views.clear();
    if (changed.has("markdown") || changed.has("parse") || (changed.has("streaming") && this.markdown)) {
      if (changed.has("parse")) this.shown = "";
      if (this.markdown || this.shown) this.renderMarkdown(content);
      else if (!this.html) content.replaceChildren();
    }
    if ((changed.has("html") || changed.has("markdown")) && !this.markdown) {
      if (this.html) {
        content.innerHTML = this.html;
        this.enhance(content);
      } else this.copyChildren(content);
    }
    if (changed.has("streaming") || changed.has("markdown") || changed.has("html")) this.placeCaret(content);
    if (changed.has("markdown") || changed.has("html") || changed.has("parse")) this.textChanged(content);
    // The language can change after the switches exist.
    if (this.switches) for (const group of content.querySelectorAll(".markdown > bk-code > bk-segmented")) this.labelSwitch(group);
  }

  render() {
    return html`<div class="content" part="content"></div>`;
  }
}

define("bk-prose", BkProse);

declare global {
  interface HTMLElementTagNameMap { "bk-prose": BkProse; }
}
