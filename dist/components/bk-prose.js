import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { proseStyles } from "../internal/prose.js";
import { base } from "../internal/styles.js";
import "./bk-code.js";
import "./bk-message-citation.js";
function markdownBlocks(md) {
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
    if (m && (!fence || m[1][0] === fence[0] && m[1].length >= fence.length))
      fence = fence ? "" : m[1];
    if (!fence && !line.trim())
      end();
    else
      lines.push(line);
  }
  end();
  return blocks;
}
function closeFence(block) {
  let fence = "";
  for (const line of block.split("\n")) {
    const m = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (m && (!fence || m[1][0] === fence[0] && m[1].length >= fence.length))
      fence = fence ? "" : m[1];
  }
  return fence ? `${block}
${fence}` : block;
}
class BkProse extends LitElement {
  static properties = {
    html: { attribute: false },
    markdown: { attribute: false },
    parse: { attribute: false },
    streaming: { type: Boolean, reflect: true }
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
    return [...this.content?.querySelectorAll("img") ?? []];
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
  `];
  /** Turns the parsed HTML into the elements of the library: code blocks, citation markers. */
  enhance(root, beside) {
    const taken = new Set([...beside?.querySelectorAll("[id]") ?? [], ...root.querySelectorAll("[id]")].map((el) => el.id));
    for (const h of root.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
      if (h.id)
        continue;
      const slug = (h.textContent ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "") || "section";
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
      content.replaceChildren();
      content.append(...this.parsed(md));
    } else {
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
    if (changed.has("markdown") || changed.has("parse") || changed.has("streaming") && this.markdown) {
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
      } else
        this.copyChildren(content);
    }
    if (changed.has("streaming") || changed.has("markdown") || changed.has("html"))
      this.placeCaret(content);
  }
  render() {
    return html`<div class="content" part="content"></div>`;
  }
}
define("bk-prose", BkProse);
export {
  BkProse,
  markdownBlocks
};
//# sourceMappingURL=bk-prose.js.map
