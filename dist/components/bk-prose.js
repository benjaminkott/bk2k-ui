import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { proseStyles } from "../internal/prose.js";
import { addProseTarget, proseTextChanged, removeProseTarget } from "../internal/prose-target.js";
import { base } from "../internal/styles.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-prose.js";
import { LocalizeController } from "../i18n.js";
import "./bk-code.js";
import "./bk-message-citation.js";
import "#bk/i18n/parts/en/components/bk-prose.js";
import "#bk/i18n/parts/de/components/bk-prose.js";
import "#bk/i18n/parts/load/components/bk-prose.js";
function nextFence(fence, line) {
  const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
  if (!m)
    return fence;
  if (!fence)
    return m[1][0] === "`" && m[2].includes("`") ? "" : m[1];
  return m[1][0] === fence[0] && m[1].length >= fence.length && !m[2].trim() ? "" : fence;
}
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
    fence = nextFence(fence, line);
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
  for (const line of block.split("\n"))
    fence = nextFence(fence, line);
  return fence ? `${block}
${fence}` : block;
}
const MARKDOWN = /^(markdown|md|mdown)$/i;
const previewParts = new LateLoad(lateParts, "bk-segmented", "bk-segmented-item");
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
  /** The view of each Markdown block, by its source, so a block keeps it when the component parses the text again. */
  views = /* @__PURE__ */ new Map();
  /** True when the text has a Markdown block with a switch: `updateComplete` waits for the switch to load. */
  switches = false;
  i18n = new LocalizeController(this);
  /** Watches the children while they are the text. */
  children$;
  /** True after the first text. */
  hadText = false;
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
      if (!this.html && !this.markdown && this.content) {
        this.copyChildren(this.content);
        this.textChanged(this.content);
      }
    });
    this.children$.observe(this, { childList: true, subtree: true, characterData: true, attributes: true });
    addProseTarget(this);
    if (this.hadText)
      proseTextChanged(false);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.children$?.disconnect();
    removeProseTarget(this);
  }
  /** The element of the text with this id: the target of a link to `#id`. @internal */
  targetOf(id) {
    return this.content?.querySelector(`[id="${CSS.escape(id)}"]`) ?? null;
  }
  /** Tells the links of the page that the text changed. */
  textChanged(content) {
    if (!content.firstElementChild)
      return;
    proseTextChanged(!this.hadText);
    this.hadText = true;
  }
  /** Shows a copy of the children of the element: they are the text when `html` and `markdown` are empty. */
  copyChildren(content) {
    const tpl = document.createElement("template");
    for (const node of this.childNodes)
      tpl.content.append(node.cloneNode(true));
    this.enhance(tpl.content);
    content.replaceChildren(tpl.content);
  }
  async getUpdateComplete() {
    const result = await super.getUpdateComplete();
    if (this.switches)
      await previewParts.start();
    return result;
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
  enhance(root, beside, options = {}) {
    if (!options.nested) {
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
    }
    const pres = [...root.querySelectorAll("pre")];
    pres.forEach((pre, i) => {
      const block = document.createElement("bk-code");
      block.copyable = true;
      const lang = /(?:^|\s)language-([\w+-]+)/.exec(pre.querySelector("code")?.className ?? "")?.[1];
      if (lang)
        block.dataset.language = lang;
      const code = pre.querySelector("code");
      const source = pre.textContent ?? "";
      if (code?.querySelector("span[class]"))
        block.html = code.innerHTML;
      else
        block.textContent = source;
      const markdown = !options.nested && !!this.parse && !!lang && MARKDOWN.test(lang);
      pre.replaceWith(markdown ? this.markdownBlock(block, source, !!options.open && i === pres.length - 1) : block);
    });
    this.markCitations(root);
    for (const code of root.querySelectorAll(":is(th, td) code")) {
      if (!/\s/.test(code.textContent ?? ""))
        code.dataset.token = "";
      if (!code.previousSibling)
        code.dataset.lead = "";
    }
  }
  /**
   * A Markdown code block with a Source/Preview switch in the header of its `bk-code`. `open`: the fence of the block
   * is still open (`streaming`), so the switch is disabled.
   */
  markdownBlock(block, source, open) {
    this.switches = true;
    void previewParts.start();
    const wrap = document.createElement("div");
    wrap.className = "markdown";
    wrap.setAttribute("part", "markdown");
    const group = document.createElement("bk-segmented");
    group.slot = "actions";
    group.setAttribute("size", "sm");
    if (open)
      group.setAttribute("disabled", "");
    for (const value of ["source", "preview"]) {
      const item = document.createElement("bk-segmented-item");
      item.setAttribute("value", value);
      group.append(item);
    }
    this.labelSwitch(group);
    const preview = document.createElement("div");
    preview.className = "content preview";
    preview.setAttribute("part", "preview");
    const show = (view) => {
      const previewing = view === "preview" && !open;
      group.setAttribute("value", previewing ? "preview" : "source");
      wrap.classList.toggle("previewing", previewing);
      preview.hidden = !previewing;
      if (previewing && !preview.hasChildNodes())
        preview.append(...this.parsed(source, { nested: true }));
    };
    show(this.views.get(source) ?? "source");
    group.addEventListener("change", () => {
      const view = group.value;
      this.views.set(source, view);
      show(view);
    });
    group.addEventListener("input", (e) => e.stopPropagation());
    block.append(group);
    wrap.append(block, preview);
    return wrap;
  }
  /** Sets the texts of a switch in the current language. */
  labelSwitch(group) {
    const set = (el, text) => {
      if (el && el.textContent !== text)
        el.textContent = text;
    };
    const name = this.i18n.t("proseMarkdownView");
    if (group.getAttribute("aria-label") !== name)
      group.setAttribute("aria-label", name);
    set(group.querySelector("[value=source]"), this.i18n.t("proseMarkdownSource"));
    set(group.querySelector("[value=preview]"), this.i18n.t("proseMarkdownPreview"));
  }
  /** Turns links with `data-citation` into citation markers. */
  markCitations(root) {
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
  parsed(markdown, options = {}) {
    const tpl = document.createElement("template");
    if (this.parse)
      tpl.innerHTML = this.parse(markdown);
    else {
      const p = document.createElement("p");
      p.textContent = markdown;
      tpl.content.append(p);
    }
    this.enhance(tpl.content, this.content, options);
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
    if (changed.has("html") || changed.has("markdown") && !this.markdown.startsWith(changed.get("markdown") ?? ""))
      this.views.clear();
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
    if (changed.has("markdown") || changed.has("html") || changed.has("parse"))
      this.textChanged(content);
    if (this.switches)
      for (const group of content.querySelectorAll(".markdown > bk-code > bk-segmented"))
        this.labelSwitch(group);
  }
  render() {
    return html`<div class="content" part="content"></div>`;
  }
}
define("bk-prose", BkProse);
export {
  BkProse,
  closeFence,
  markdownBlocks
};
//# sourceMappingURL=bk-prose.js.map
