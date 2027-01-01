import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { LayoutController } from "../internal/layout.js";
import { styleMap } from "../internal/style-map.js";
import { LocalizeController } from "../i18n.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-code.js";
import "#bk/i18n/parts/de/components/bk-code.js";
import "./bk-button.js";
import { mutationObserver } from "../internal/server.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
function dedent(text) {
  const lines = text.replace(/\r\n?/g, "\n").replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)[0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n");
}
function toLines(segments) {
  const lines = [[]];
  for (const seg of segments) {
    seg.text.split("\n").forEach((part, i) => {
      if (i)
        lines.push([]);
      if (part)
        lines[lines.length - 1].push({ cls: seg.cls, text: part });
    });
  }
  return lines;
}
function highlighted(html2) {
  const parsed = new DOMParser().parseFromString(`<body><div>${html2}</div>`, "text/html");
  const out = [];
  const walk = (from, cls) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE)
        out.push({ cls, text: node.nodeValue ?? "" });
      else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node;
        const names = el.localName === "span" ? (el.getAttribute("class") ?? "").split(/\s+/).filter((name) => /^[\w-]+$/.test(name)) : [];
        walk(el, names.length ? [...cls, names.join(" ")] : cls);
      }
    }
  };
  const root = parsed.body.firstElementChild;
  if (root)
    walk(root, []);
  return out;
}
const ANSI_COLOURS = ["black", "red", "green", "yellow", "blue", "magenta", "cyan", "white"];
function ansiSegments(raw) {
  const out = [];
  let fg = "", bg = "", bold = false, dim = false, italic = false, underline = false;
  const re = /\x1b\[([\d;?]*)([A-Za-z])|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[@-Z\\-_]/g;
  let last = 0;
  const push = (text) => {
    if (!text)
      return;
    const cls = [fg && `ansi-fg-${fg}`, bg && `ansi-bg-${bg}`, bold && "ansi-bold", dim && "ansi-dim", italic && "ansi-italic", underline && "ansi-underline"].filter(Boolean).join(" ");
    out.push({ cls: cls ? [cls] : [], text });
  };
  for (const m of raw.matchAll(re)) {
    push(raw.slice(last, m.index));
    last = m.index + m[0].length;
    if (m[2] !== "m")
      continue;
    const codes = (m[1] || "0").split(";").map((c) => Number(c || 0));
    for (let i = 0; i < codes.length; i++) {
      const c = codes[i];
      if (c === 0) {
        fg = bg = "";
        bold = dim = italic = underline = false;
      } else if (c === 1)
        bold = true;
      else if (c === 2)
        dim = true;
      else if (c === 3)
        italic = true;
      else if (c === 4)
        underline = true;
      else if (c === 22)
        bold = dim = false;
      else if (c === 23)
        italic = false;
      else if (c === 24)
        underline = false;
      else if (c >= 30 && c <= 37)
        fg = ANSI_COLOURS[c - 30];
      else if (c >= 90 && c <= 97)
        fg = ANSI_COLOURS[c - 90];
      else if (c === 39)
        fg = "";
      else if (c >= 40 && c <= 47)
        bg = ANSI_COLOURS[c - 40];
      else if (c >= 100 && c <= 107)
        bg = ANSI_COLOURS[c - 100];
      else if (c === 49)
        bg = "";
      else if (c === 38 || c === 48)
        i += codes[i + 1] === 5 ? 2 : codes[i + 1] === 2 ? 4 : 0;
    }
  }
  push(raw.slice(last));
  return out;
}
function lineSet(spec) {
  const set = /* @__PURE__ */ new Set();
  for (const part of (spec ?? "").split(/[\s,]+/)) {
    const m = /^(\d+)(?:[-–](\d+))?$/.exec(part);
    if (!m)
      continue;
    const a = Number(m[1]), b = Number(m[2] ?? m[1]);
    for (let n = Math.min(a, b); n <= Math.max(a, b) && set.size < 1e5; n++)
      set.add(n);
  }
  return set;
}
function ranges(set) {
  const out = [];
  for (const n of [...set].sort((a, b) => a - b)) {
    const prev = out[out.length - 1];
    if (prev && n === prev[1] + 1)
      prev[1] = n;
    else
      out.push([n, n]);
  }
  return out;
}
class BkCode extends BkElement {
  static properties = {
    variant: { reflect: true, useDefault: true },
    wrap: { type: Boolean, reflect: true },
    language: {},
    heading: {},
    level: { type: Number },
    tone: { reflect: true, useDefault: true },
    copyable: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
    verbatim: { type: Boolean, reflect: true },
    lineNumbers: { type: Boolean, attribute: "line-numbers", reflect: true },
    startLine: { type: Number, attribute: "start-line" },
    highlight: {},
    ansi: { type: Boolean, reflect: true },
    copyLabel: { attribute: "copy-label" },
    copiedLabel: { attribute: "copied-label" },
    failedLabel: { attribute: "failed-label" },
    html: { attribute: false },
    text: { state: true }
  };
  /** The segments of `html` or of the ANSI text, built once for each value. */
  marked;
  /** The lines of the code, when the block shows lines (line numbers, marks, ANSI). */
  lines;
  marks = /* @__PURE__ */ new Set();
  i18n = new LocalizeController(this);
  clip = new CopyController(this, void 0, (error, text) => emitDetail(this, "copyfailed", { error, text }, true));
  slots = new SlotController(this);
  observer = mutationObserver(() => this.readText());
  constructor() {
    super();
    this.variant = "block";
    this.wrap = false;
    this.language = "";
    this.heading = "";
    this.tone = "neutral";
    this.copyable = false;
    this.live = false;
    this.verbatim = false;
    this.lineNumbers = false;
    this.startLine = 1;
    this.ansi = false;
    this.text = "";
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, characterData: true, subtree: true });
    this.readText();
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  /** The code as shown: the text content without the outer blank lines and shared indentation (unchanged with `verbatim`), without ANSI codes. */
  get code() {
    return this.text;
  }
  /** The text of the content, without the elements of named slots (actions). */
  rawText() {
    let raw = "";
    for (const n of this.childNodes) {
      if (n.nodeType === Node.TEXT_NODE || n instanceof Element && !n.slot)
        raw += n.textContent ?? "";
    }
    return raw;
  }
  readText() {
    if (this.html !== void 0)
      return;
    const raw = this.verbatim ? this.rawText() : dedent(this.rawText());
    this.marked = this.ansi ? ansiSegments(raw) : void 0;
    const text = this.marked ? this.marked.map((s) => s.text).join("") : raw;
    if (text !== this.text)
      this.text = text;
    else
      this.requestUpdate();
  }
  /** Whether the reader is at the end of a live block. Only a scroll changes it: new text moves the end, not the reader. */
  atEnd = true;
  onScroll = () => {
    const pre = this.renderRoot.querySelector("pre");
    this.atEnd = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 2;
  };
  willUpdate(changed) {
    if (changed.has("html")) {
      this.marked = this.html === void 0 ? void 0 : highlighted(this.html);
      if (this.marked)
        this.text = this.marked.map((n) => n.text).join("");
      else if (this.isConnected)
        this.readText();
    }
    if ((changed.has("verbatim") || changed.has("ansi")) && this.isConnected && this.html === void 0)
      this.readText();
    if (changed.has("highlight"))
      this.marks = lineSet(this.highlight);
    this.lines = this.lineNumbers || this.marks.size || this.ansi ? toLines(this.marked ?? [{ cls: [], text: this.text }]) : void 0;
  }
  toEnd = new LayoutController(this, () => {
    const pre = this.renderRoot.querySelector("pre"), end = pre?.scrollHeight ?? 0;
    return () => {
      if (pre)
        pre.scrollTop = end;
    };
  });
  updated(changed) {
    if (!this.live || !(changed.has("text") || changed.has("live")) || !this.atEnd)
      return;
    this.toEnd.request();
  }
  /** Copies the code to the clipboard and announces it. A failed copy fires `copyfailed`, then opens the copy by hand (see `copyfailed`). */
  async copy() {
    await this.clip.copy(this.text);
  }
  static styles = [base, srOnly, css`
    :host {
      display: block; min-width: 0;
      --_bk-code-bg: var(--bk-code-bg, var(--bk-layer-sunken-bg));
      --_bk-code-fg: var(--bk-code-fg, var(--bk-text));
      --_bk-code-border: var(--bk-code-border, var(--bk-line));
      --_bk-code-muted: var(--bk-code-muted, var(--bk-text-muted));
      --_bk-code-pad-b: var(--bk-code-padding-block, var(--bk-space-3));
      --_bk-code-pad-i: var(--bk-code-padding-inline, var(--bk-space-4));
      --_bk-code-mark: var(--bk-code-highlight-bg, var(--bk-selected));
    }
    :host([variant="terminal"]) {
      --_bk-code-bg: var(--bk-code-terminal-bg, var(--bk-media-backdrop));
      --_bk-code-fg: var(--bk-code-terminal-fg, var(--bk-on-media));
      --_bk-code-border: var(--bk-code-terminal-border, var(--bk-media-line));
      --_bk-code-muted: var(--bk-code-terminal-muted, var(--bk-on-media-muted));
      --_bk-code-mark: var(--bk-code-highlight-bg, color-mix(in oklch, var(--bk-on-media) 15%, transparent));
      /* The copy button sits on the dark backdrop in both themes. */
      --bk-button-neutral-text: var(--_bk-code-fg);
      color-scheme: dark;
    }
    :host([variant="plain"]) {
      --_bk-code-bg: transparent; --_bk-code-border: transparent;
      --_bk-code-pad-i: var(--bk-code-padding-inline, 0px); --_bk-code-pad-b: var(--bk-code-padding-block, 0px);
    }
    :host([tone="danger"]) {
      --_bk-code-fg: var(--bk-code-danger-fg, var(--bk-danger-text));
      --_bk-code-border: var(--bk-code-danger-border, var(--bk-danger-solid));
    }
    :host([variant="plain"][tone="danger"]) { --_bk-code-border: transparent; }
    .base {
      position: relative; display: flex; flex-direction: column; min-width: 0;
      background: var(--_bk-code-bg); color: var(--_bk-code-fg);
      border: var(--bk-border-width) solid var(--_bk-code-border);
      border-radius: var(--bk-code-radius, var(--bk-radius-md));
      font-family: var(--bk-font-mono); font-size: var(--bk-code-font-size, var(--bk-text-sm));
    }
    /* Highlighted code (html): the class names of highlight.js, in the text colours of the tones. */
    .hljs-keyword, .hljs-selector-tag, .hljs-literal, .hljs-type { color: var(--bk-code-token-keyword, var(--bk-accent-text)); }
    .hljs-string, .hljs-regexp, .hljs-addition { color: var(--bk-code-token-string, var(--bk-success-text)); }
    .hljs-number, .hljs-symbol, .hljs-bullet, .hljs-attr, .hljs-attribute, .hljs-property { color: var(--bk-code-token-number, var(--bk-warning-text)); }
    .hljs-title, .hljs-section, .hljs-built_in, .hljs-variable, .hljs-template-variable { color: var(--bk-code-token-title, var(--bk-info-text)); }
    .hljs-name, .hljs-selector-id, .hljs-selector-class, .hljs-deletion { color: var(--bk-code-token-name, var(--bk-danger-text)); }
    .hljs-comment, .hljs-quote, .hljs-meta, .hljs-doctag { color: var(--bk-code-token-comment, var(--_bk-code-muted)); }
    .hljs-emphasis { font-style: italic; }
    .hljs-strong { font-weight: var(--bk-weight-semibold); }
    /* ANSI: the colours of a terminal in the text colours of the tones, so they keep their contrast. */
    .ansi-fg-black { color: var(--bk-code-ansi-black, var(--_bk-code-muted)); }
    .ansi-fg-red { color: var(--bk-code-ansi-red, var(--bk-danger-text)); }
    .ansi-fg-green { color: var(--bk-code-ansi-green, var(--bk-success-text)); }
    .ansi-fg-yellow { color: var(--bk-code-ansi-yellow, var(--bk-warning-text)); }
    .ansi-fg-blue { color: var(--bk-code-ansi-blue, var(--bk-info-text)); }
    .ansi-fg-magenta { color: var(--bk-code-ansi-magenta, var(--bk-accent-2-text)); }
    .ansi-fg-cyan { color: var(--bk-code-ansi-cyan, var(--bk-accent-text)); }
    .ansi-fg-white { color: var(--bk-code-ansi-white, var(--_bk-code-fg)); }
    [class*="ansi-bg-"] { background: color-mix(in oklch, var(--_bk-code-ansi-bg) var(--bk-code-ansi-bg-mix, 25%), transparent); }
    .ansi-bg-black { --_bk-code-ansi-bg: var(--bk-code-ansi-black, var(--_bk-code-muted)); }
    .ansi-bg-red { --_bk-code-ansi-bg: var(--bk-code-ansi-red, var(--bk-danger-text)); }
    .ansi-bg-green { --_bk-code-ansi-bg: var(--bk-code-ansi-green, var(--bk-success-text)); }
    .ansi-bg-yellow { --_bk-code-ansi-bg: var(--bk-code-ansi-yellow, var(--bk-warning-text)); }
    .ansi-bg-blue { --_bk-code-ansi-bg: var(--bk-code-ansi-blue, var(--bk-info-text)); }
    .ansi-bg-magenta { --_bk-code-ansi-bg: var(--bk-code-ansi-magenta, var(--bk-accent-2-text)); }
    .ansi-bg-cyan { --_bk-code-ansi-bg: var(--bk-code-ansi-cyan, var(--bk-accent-text)); }
    .ansi-bg-white { --_bk-code-ansi-bg: var(--bk-code-ansi-white, var(--_bk-code-fg)); }
    .ansi-bold { font-weight: var(--bk-weight-semibold); }
    .ansi-dim { color: var(--_bk-code-muted); }
    .ansi-italic { font-style: italic; }
    .ansi-underline { text-decoration: underline; }
    .header {
      display: flex; align-items: center; gap: var(--bk-space-2); min-width: 0;
      padding: var(--_bk-code-pad-b) var(--_bk-code-pad-i) 0;
    }
    /* With a button the row is as high as the button, which sits near the corner. */
    .header.buttons {
      padding: var(--bk-space-1) var(--bk-space-1) 0 var(--_bk-code-pad-i);
      min-block-size: calc(var(--bk-control-sm) + var(--bk-space-1));
    }
    /* A file header: a row of its own, parted from the code by a line. */
    .header.file { padding-block-end: var(--bk-space-1); border-block-end: var(--bk-border-width) solid var(--bk-code-header-border, var(--_bk-code-border)); }
    .header.file:not(.buttons) { padding-block: var(--bk-space-2); }
    .language { flex: 1; min-width: 0; color: var(--_bk-code-muted); font-size: var(--bk-text-xs); }
    .header.file .language { flex: none; }
    .heading {
      flex: 1; min-width: 0; margin: 0; overflow-wrap: anywhere;
      font: inherit; font-size: var(--bk-text-xs); font-weight: var(--bk-weight-medium); color: var(--bk-code-heading-fg, var(--_bk-code-fg));
    }
    .actions { display: flex; align-items: center; gap: var(--bk-space-0); flex: none; }
    pre {
      margin: 0; padding: var(--_bk-code-pad-b) var(--_bk-code-pad-i); overflow: auto; max-block-size: var(--bk-code-max-height, none);
      font: inherit; line-height: var(--bk-code-line-height, var(--bk-line-height-body)); tab-size: 2; white-space: pre;
      border-radius: inherit;
    }
    .header:not([hidden]) + pre { padding-block-start: var(--bk-space-1); }
    .header.file:not([hidden]) + pre { padding-block-start: var(--_bk-code-pad-b); }
    :host([wrap]) pre { white-space: pre-wrap; overflow-wrap: anywhere; }
    pre:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Without a header the copy button floats in the top end corner; the text keeps clear of it. */
    .float { position: absolute; inset-block-start: max(var(--bk-space-1), calc(var(--_bk-code-pad-b) + round(calc((var(--bk-code-line-height, var(--bk-line-height-body)) - var(--bk-control-sm)) / 2), 1px))); inset-inline-end: var(--bk-space-1); }
    .float ~ pre { --_bk-code-float: calc(var(--bk-control-sm) + var(--bk-space-2)); min-block-size: calc(var(--bk-control-sm) + 2 * var(--bk-space-1)); }
    /* A block that scrolls ends before the button, so a long line scrolls beside it and not under it. A block that wraps keeps the
       space as padding: the text breaks before the button. */
    :host(:not([wrap])) .float ~ pre { margin-inline-end: var(--_bk-code-float); }
    :host([wrap]) .float ~ pre { padding-inline-end: var(--_bk-code-float); }
    code { font: inherit; }
    /* Lines: each line is a block as wide as the longest line, so a mark reaches the end of a line that scrolls. The
       pre gives its inline padding to the lines, so a mark fills the block from edge to edge. */
    pre.lines { padding-inline: 0; }
    code.lines { display: grid; min-inline-size: 100%; inline-size: max-content; counter-reset: bk-code-line var(--_bk-code-first); }
    :host([wrap]) code.lines { inline-size: auto; }
    .line { display: block; min-block-size: 1lh; padding-inline: var(--_bk-code-pad-i); }
    :host([wrap]) .float ~ pre .line { padding-inline-end: var(--_bk-code-float); }
    .line.mark { background: var(--_bk-code-mark); }
    /* The numbers are generated content: no part of a selection, of the copied text or of what screen readers read. */
    code.numbered .line { counter-increment: bk-code-line; padding-inline-start: calc(var(--_bk-code-pad-i) + var(--_bk-code-digits) * 1ch + var(--bk-code-line-number-gap, var(--bk-space-3))); text-indent: 0; position: relative; }
    code.numbered .line::before {
      content: counter(bk-code-line) / ""; position: absolute; inset-inline-start: var(--_bk-code-pad-i); inline-size: calc(var(--_bk-code-digits) * 1ch);
      text-align: end; color: var(--bk-code-line-number-fg, var(--_bk-code-muted)); user-select: none; font-variant-numeric: tabular-nums;
    }
    @media (forced-colors: active) {
      .base { border-color: CanvasText; }
      .line.mark { background: Mark; color: MarkText; forced-color-adjust: none; }
    }
  `];
  renderCopy(cls) {
    const failed = this.clip.failed;
    const label = failed ? this.failedLabel || this.i18n.t("copyFailed") : this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : this.copyLabel || this.i18n.t("copy");
    return html`<bk-button variant="ghost" tone=${failed ? "danger" : "neutral"} class=${cls} part="copy" size="sm" icon=${failed ? "error" : this.clip.copied ? "check" : "copy"} label=${label}
      @click=${() => this.copy()}></bk-button>`;
  }
  renderSegment(seg) {
    return seg.cls.reduceRight((inner, cls) => html`<span class=${cls}>${inner}</span>`, seg.text);
  }
  renderHeading() {
    const text = html`<bdi>${this.heading}</bdi>`;
    return this.level ? html`<div class="heading" part="heading" role="heading" aria-level=${this.level} title=${this.heading}>${text}</div>` : html`<span class="heading" part="heading" title=${this.heading}>${text}</span>`;
  }
  /** "Marked lines: 12 to 13, 20" for screen readers, or "". */
  marksText() {
    if (!this.marks.size)
      return "";
    const list = ranges(this.marks).map(([a, b]) => a === b ? String(a) : this.i18n.t("codeLineRange", { from: a, to: b }));
    return this.i18n.t("codeMarkedLines", { lines: new Intl.ListFormat(this.i18n.locale, { type: "unit" }).format(list) });
  }
  render() {
    const caption = this.language;
    const hasActions = this.slots.has("actions");
    const header = !!caption || !!this.heading || hasActions;
    const buttons = this.copyable || hasActions;
    const first = this.startLine || 1;
    const lines = this.lines;
    const last = lines ? first + lines.length - 1 : 0;
    const marks = this.marksText();
    const body = lines ? lines.map((line, i) => html`<span class="line ${this.marks.has(first + i) ? "mark" : ""}" part="line">${line.map((s) => this.renderSegment(s))}</span>`) : this.marked ? this.marked.map((s) => this.renderSegment(s)) : this.text;
    return html`<div class="base" part="base">
      <div class="header ${buttons ? "buttons" : ""} ${this.heading ? "file" : ""}" part="header" ?hidden=${!header}>
        ${this.heading ? this.renderHeading() : nothing}
        ${caption || !this.heading ? html`<span class="language" part="language">${caption}</span>` : nothing}
        <span class="actions" ?hidden=${!hasActions}><slot name="actions"></slot></span>
        ${this.copyable && header ? this.renderCopy("") : nothing}
      </div>
      ${this.copyable && !header ? this.renderCopy("float") : nothing}
      <pre part="pre" class=${lines ? "lines" : ""} @scroll=${this.live ? this.onScroll : nothing} translate="no" tabindex=${this.wrap && !this.live ? nothing : "0"}
        aria-describedby=${marks ? "marks" : nothing}><code class="${lines ? "lines" : ""} ${lines && this.lineNumbers ? "numbered" : ""}"
        style=${styleMap(lines ? { "--_bk-code-first": String(first - 1), "--_bk-code-digits": String(String(Math.max(last, 1)).length) } : {})}>${body}</code></pre>
      <slot hidden></slot>
      <span class="sr-only" id="marks">${marks}</span>
      <span class="sr-only" aria-live="polite">${this.clip.failed ? this.failedLabel || this.i18n.t("copyFailed") : this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : ""}</span>
    </div>`;
  }
}
define("bk-code", BkCode);
export {
  BkCode,
  ansiSegments,
  dedent,
  lineSet
};
//# sourceMappingURL=bk-code.js.map
