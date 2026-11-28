import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { LocalizeController } from "../i18n.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";

/** Removes blank lines at the start and end and the indentation all lines share. */
export function dedent(text: string) {
  const lines = text.replace(/\r\n?/g, "\n").replace(/^\s*\n/, "").replace(/\s+$/, "").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => /^[ \t]*/.exec(l)![0].length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n");
}

/**
 * The nodes of highlighted code: the text and the `<span class>` elements of `html`, nothing else. The markup is parsed
 * in a document of its own (nothing in it runs or loads) and built again from text and spans.
 */
function highlighted(html: string): Node[] {
  const parsed = new DOMParser().parseFromString(`<body><div>${html}</div>`, "text/html");
  const out = document.createDocumentFragment();
  const copy = (from: Node, to: Node) => {
    for (const node of from.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) to.appendChild(document.createTextNode(node.nodeValue ?? ""));
      else if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as Element;
        if (el.localName !== "span") {
          copy(el, to);
          continue;
        }
        const span = document.createElement("span");
        const names = (el.getAttribute("class") ?? "").split(/\s+/).filter((name) => /^[\w-]+$/.test(name));
        if (names.length) span.className = names.join(" ");
        copy(el, span);
        to.appendChild(span);
      }
    }
  };
  const root = parsed.body.firstElementChild;
  if (root) copy(root, out);
  return [...out.childNodes];
}

/**
 * A block of code or terminal output, in the monospace font.
 *
 * The text is the content of the element; blank lines at the start and end and the shared
 * indentation are removed, so the code can be indented with the markup around it. `verbatim` shows
 * the text exactly as it is, for output of a program (a command's result, a file) whose indentation
 * and blank lines are part of it.
 *
 * ```html
 * <bk-code language="bash" copyable>npm install lit</bk-code>
 * <bk-code variant="terminal">$ make check
 * ✓ 412 tests passed</bk-code>
 * ```
 *
 * `variant="block"` (default) sits on the sunken layer like a field; `variant="terminal"` is dark
 * in both themes, like a real terminal. `language` only shows a label. The library has no
 * highlighter: an app that has one sets `html` to its result (see below). Long lines scroll sideways (the block is then reachable with Tab to scroll it by
 * keyboard); `wrap` breaks them instead. `label` is a caption in the same place ("Input", "Result")
 * and takes the place of the language name. `tone="danger"` marks output that failed (an error, a
 * failed command) with the danger border and text. `copyable` adds a button that copies the text and
 * announces "Copied" to screen readers.
 *
 * `live` is for output that grows (a log, a running command): with a `--bk-code-max-height` the block
 * keeps its end in view as text arrives. A reader who scrolls up stops it; back at the end it follows
 * again. It is reachable with Tab, also with `wrap`, to scroll it by keyboard. It announces nothing.
 *
 * Highlighting: set the `html` property to the markup a highlighter gives for the code, with the
 * class names of highlight.js (`hljs-keyword`, `hljs-string`, …). It takes the place of the text
 * content. Only `<span class>` and text are kept, so the markup can not bring anything else into
 * the page. The colours are tokens (`--bk-code-token-*`) that follow the theme; the copy button
 * copies the plain text.
 *
 * ```ts
 * import hljs from "highlight.js/lib/common";
 * html`<bk-code language="ts" copyable .html=${hljs.highlight(source, { language: "ts" }).value}></bk-code>`;
 * ```
 *
 * @slot - The code, as text.
 * @csspart base - The block.
 * @csspart header - The row with the label (only with `label` or `language`).
 * @csspart language - The language label.
 * @csspart copy - The copy button.
 * @csspart pre - The `<pre>` that scrolls.
 * @cssprop --bk-code-token-keyword - Keywords, types and literals of highlighted code (default --bk-accent-text).
 * @cssprop --bk-code-token-string - Strings and added lines (default --bk-success-text).
 * @cssprop --bk-code-token-number - Numbers, symbols and attributes (default --bk-warning-text).
 * @cssprop --bk-code-token-title - Names of functions, classes and sections, built-ins (default --bk-info-text).
 * @cssprop --bk-code-token-name - Tag names, selectors and removed lines (default --bk-danger-text).
 * @cssprop --bk-code-token-comment - Comments and meta lines (default the muted colour of the block).
 * @cssprop --bk-code-bg - Background of `block` (default --bk-layer-sunken-bg).
 * @cssprop --bk-code-fg - Text colour of `block` (default --bk-text).
 * @cssprop --bk-code-border - Border colour of `block` (default --bk-line).
 * @cssprop --bk-code-terminal-bg - Background of `terminal` (default --bk-media-backdrop).
 * @cssprop --bk-code-terminal-fg - Text colour of `terminal` (default --bk-on-media).
 * @cssprop --bk-code-terminal-border - Border colour of `terminal` (default --bk-media-line: none on a light page, a line on a dark page).
 * @cssprop --bk-code-terminal-muted - Language label colour of `terminal` (default --bk-on-media-muted).
 * @cssprop --bk-code-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-code-padding-block - Space above and below the code (default --bk-space-3).
 * @cssprop --bk-code-padding-inline - Space before and after the code (default --bk-space-4).
 * @cssprop --bk-code-font-size - Text size (default --bk-text-sm).
 * @cssprop --bk-code-line-height - Line height (default --bk-leading).
 * @cssprop --bk-code-max-height - Highest the block grows before it scrolls (default none).
 * @cssprop --bk-code-danger-fg - Text colour of `tone="danger"` (default --bk-danger-text).
 * @cssprop --bk-code-danger-border - Border colour of `tone="danger"` (default --bk-danger-solid).
 * @cssprop --bk-code-muted - Language label colour of `block` (default --bk-text-muted).
 *
 * @tag bk-code
 */
export class BkCode extends LitElement {
  static properties = {
    variant: { reflect: true },
    wrap: { type: Boolean, reflect: true },
    language: {},
    label: {},
    tone: { reflect: true },
    copyable: { type: Boolean, reflect: true },
    live: { type: Boolean, reflect: true },
    verbatim: { type: Boolean, reflect: true },
    copyLabel: { attribute: "copy-label" },
    copiedLabel: { attribute: "copied-label" },
    html: { attribute: false },
    text: { state: true },
  };

  /** `block` (default): on the sunken layer. `terminal`: dark in both themes. */
  declare variant: "block" | "terminal";
  /** Breaks long lines instead of scrolling sideways. */
  declare wrap: boolean;
  /** Name of the language, shown as a label above the code (no highlighting). */
  declare language: string;
  /** A caption above the code ("Input", "Result"), shown instead of the language name. */
  declare label: string;
  /** `danger`: output that failed. */
  declare tone: "neutral" | "danger";
  /** Shows a button that copies the code. */
  declare copyable: boolean;
  /** Growing output: keeps the end in view as text arrives, unless the reader scrolled up. */
  declare live: boolean;
  /** Shows the text as it is: no trimming of blank lines, no removal of shared indentation. */
  declare verbatim: boolean;
  /** Name of the copy button (default: i18n `copy`). */
  declare copyLabel: string | undefined;
  /** Text of the button and the announcement after a copy (default: i18n `copied`). */
  declare copiedLabel: string | undefined;
  /**
   * Highlighted code: the markup of a highlighter with the class names of highlight.js. It takes the place of the text
   * content; only `<span class>` and text are kept.
   */
  declare html: string | undefined;
  private declare text: string;
  /** The nodes of `html`, built once for each value. */
  private marked: Node[] | undefined;

  private i18n = new LocalizeController(this);
  private clip = new CopyController(this);
  private observer = new MutationObserver(() => this.readText());

  constructor() {
    super();
    this.variant = "block";
    this.wrap = false;
    this.language = "";
    this.label = "";
    this.tone = "neutral";
    this.copyable = false;
    this.live = false;
    this.verbatim = false;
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

  /** The code as shown: the text content without the outer blank lines and shared indentation (as it is with `verbatim`). */
  get code() {
    return this.text;
  }

  private readText() {
    if (this.html !== undefined) return;
    const raw = this.textContent ?? "";
    const text = this.verbatim ? raw : dedent(raw);
    if (text !== this.text) this.text = text;
  }

  /** Whether the reader is at the end of a live block (read before new text renders). */
  private atEnd = true;

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("html")) {
      this.marked = this.html === undefined ? undefined : highlighted(this.html);
      if (this.marked) this.text = this.marked.map((n) => n.textContent ?? "").join("");
      else if (this.isConnected) this.readText();
    }
    if (changed.has("verbatim") && this.isConnected) this.readText();
    if (!this.live || !changed.has("text" as keyof BkCode)) return;
    const pre = this.renderRoot?.querySelector("pre");
    if (pre) this.atEnd = pre.scrollHeight - pre.scrollTop - pre.clientHeight < 2;
  }

  protected updated(changed: PropertyValues<this>) {
    if (!this.live || !(changed.has("text" as keyof BkCode) || changed.has("live")) || !this.atEnd) return;
    const pre = this.renderRoot.querySelector("pre");
    if (pre) pre.scrollTop = pre.scrollHeight;
  }

  /** Copies the code to the clipboard and announces it. */
  async copy() {
    await this.clip.copy(this.text);
  }

  static styles = [base, srOnly, css`
    :host {
      display: block; min-width: 0;
      --_bg: var(--bk-code-bg, var(--bk-layer-sunken-bg));
      --_fg: var(--bk-code-fg, var(--bk-text));
      --_border: var(--bk-code-border, var(--bk-line));
      --_muted: var(--bk-code-muted, var(--bk-text-muted));
      --_pad-b: var(--bk-code-padding-block, var(--bk-space-3));
      --_pad-i: var(--bk-code-padding-inline, var(--bk-space-4));
    }
    :host([variant="terminal"]) {
      --_bg: var(--bk-code-terminal-bg, var(--bk-media-backdrop));
      --_fg: var(--bk-code-terminal-fg, var(--bk-on-media));
      --_border: var(--bk-code-terminal-border, var(--bk-media-line));
      --_muted: var(--bk-code-terminal-muted, var(--bk-on-media-muted));
      /* The copy button sits on the dark backdrop in both themes. */
      --bk-button-neutral-text: var(--_fg);
      color-scheme: dark;
    }
    :host([tone="danger"]) {
      --_fg: var(--bk-code-danger-fg, var(--bk-danger-text));
      --_border: var(--bk-code-danger-border, var(--bk-danger-solid));
    }
    .base {
      position: relative; display: flex; flex-direction: column; min-width: 0;
      background: var(--_bg); color: var(--_fg);
      border: var(--bk-border-width) solid var(--_border);
      border-radius: var(--bk-code-radius, var(--bk-radius-md));
      font-family: var(--bk-font-mono); font-size: var(--bk-code-font-size, var(--bk-text-sm));
    }
    /* Highlighted code (html): the class names of highlight.js, in the text colours of the tones. */
    .hljs-keyword, .hljs-selector-tag, .hljs-literal, .hljs-type { color: var(--bk-code-token-keyword, var(--bk-accent-text)); }
    .hljs-string, .hljs-regexp, .hljs-addition { color: var(--bk-code-token-string, var(--bk-success-text)); }
    .hljs-number, .hljs-symbol, .hljs-bullet, .hljs-attr, .hljs-attribute, .hljs-property { color: var(--bk-code-token-number, var(--bk-warning-text)); }
    .hljs-title, .hljs-section, .hljs-built_in, .hljs-variable, .hljs-template-variable { color: var(--bk-code-token-title, var(--bk-info-text)); }
    .hljs-name, .hljs-selector-id, .hljs-selector-class, .hljs-deletion { color: var(--bk-code-token-name, var(--bk-danger-text)); }
    .hljs-comment, .hljs-quote, .hljs-meta, .hljs-doctag { color: var(--bk-code-token-comment, var(--_muted)); }
    .hljs-emphasis { font-style: italic; }
    .hljs-strong { font-weight: var(--bk-weight-semibold); }
    .header {
      display: flex; align-items: center; gap: var(--bk-space-2);
      padding: var(--_pad-b) var(--_pad-i) 0;
    }
    /* With the copy button the row is as high as the button, which sits near the corner. */
    :host([copyable]) .header {
      padding: var(--bk-space-1) var(--bk-space-1) 0 var(--_pad-i);
      min-block-size: calc(var(--bk-control-sm) + var(--bk-space-1));
    }
    .language { flex: 1; min-width: 0; color: var(--_muted); font-size: var(--bk-text-xs); }
    pre {
      margin: 0; padding: var(--_pad-b) var(--_pad-i); overflow: auto; max-block-size: var(--bk-code-max-height, none);
      font: inherit; line-height: var(--bk-code-line-height, var(--bk-leading)); tab-size: 2; white-space: pre;
      border-radius: inherit;
    }
    .header + pre { padding-block-start: var(--bk-space-1); }
    :host([wrap]) pre { white-space: pre-wrap; overflow-wrap: anywhere; }
    pre:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* Without a header the copy button floats in the top end corner; the text keeps clear of it. */
    .float { position: absolute; inset-block-start: var(--bk-space-1); inset-inline-end: var(--bk-space-1); }
    .float ~ pre { padding-inline-end: calc(var(--bk-control-sm) + var(--bk-space-2)); min-block-size: calc(var(--bk-control-sm) + 2 * var(--bk-space-1)); }
    code { font: inherit; }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `];

  private renderCopy(cls: string) {
    const label = this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : this.copyLabel || this.i18n.t("copy");
    return html`<bk-button variant="ghost" class=${cls} part="copy" size="sm" icon=${this.clip.copied ? "check" : "copy"} label=${label}
      @click=${() => this.copy()}></bk-button>`;
  }

  render() {
    const caption = this.label || this.language;
    const header = !!caption;
    return html`<div class="base" part="base">
      ${header ? html`<div class="header" part="header">
        <span class="language" part="language">${caption}</span>
        ${this.copyable ? this.renderCopy("") : nothing}
      </div>` : this.copyable ? this.renderCopy("float") : nothing}
      <pre part="pre" translate="no" tabindex=${this.wrap && !this.live ? nothing : "0"}><code>${this.marked ?? this.text}</code></pre>
      <slot hidden></slot>
      <span class="sr-only" aria-live="polite">${this.clip.copied ? this.copiedLabel || this.i18n.t("copied") : ""}</span>
    </div>`;
  }
}

define("bk-code", BkCode);

declare global {
  interface HTMLElementTagNameMap { "bk-code": BkCode; }
}
